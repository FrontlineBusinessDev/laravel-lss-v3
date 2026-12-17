<?php

namespace App\Http\Controllers\v1\Developer\Trainees;

use App\Http\Controllers\v1\BaseController;
use App\Mail\TraineeActivatedMail;
use App\Mail\UserInviteMail;
use App\Models\AcademicLearningOutcomes;
use App\Http\Responses\InertiaPageResponse;
use App\Models\Trainees;
use App\Rules\UniqueEmailAcrossIdentities;
use App\Support\PasswordSetupUrl;
use App\Support\RequiredDocumentTypes;
use App\Support\Statuses;
use App\Support\TraineeAccountLinker;
use App\Support\TraineeCascadeDeleter;
use App\Support\TraineeEnrollmentLinker;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class TraineesController extends BaseController
{
    protected string $model = Trainees::class;
    protected string $view = 'developer/trainees/index';

    public function index(Request $request): mixed
    {
        return InertiaPageResponse::csr($this->view, [
            'user' => auth()->user(),
            'counts' => [
                'total' => Trainees::count(),
                'active' => Trainees::where('status', Statuses::ACTIVE)->count(),
                'archived' => Trainees::where('status', Statuses::INACTIVE)->count(),
            ],
        ]);
    }
    protected array $searchable = ['first_name', 'last_name', 'email', 'mobile_number'];
    protected array $filterable = [
        'status',
        'first_name',
        'last_name',
        'email',
        'batch_id',
        'gender',
        'school_id',
        'academic_industry_id',
        'academic_level_id',
        'academic_program_id',
        'academic_program_type_id',
    ];
    protected array $sortable = [
        'status',
        'id',
        'first_name',
        'last_name',
        'email',
        'date_completed',
        'required_hours'
    ];
    // Sort by the related name instead of the raw FK id — see
    // BaseController::$relationSortable.
    protected array $relationSortable = [
        'batch_id' => ['app_batches', 'batch_code'],
        'school_id' => ['app_settings_partner_schools', 'school_name'],
        'academic_program_id' => ['app_settings_academic_program', 'name'],
    ];
    // batch_id/school_id/academic_program_id/academic_level_id are FK ids on
    // this table — must match exactly, not LIKE (a LIKE '%3%' would also
    // match ids 13, 23, 30-39, etc.). academic_industry_id/academic_program_type_id
    // live on the batch, not on trainees — see $relationFilters below.
    protected array $exactFilters = [
        'status',
        'batch_id',
        'school_id',
        'academic_program_id',
        'academic_level_id',
    ];
    // academic_industry_id/academic_program_type_id are both independent
    // columns on app_batches. Neither exists on app_trainees itself, so
    // they're filtered through the batch relation via whereHas rather than a
    // flat where().
    protected array $relationFilters = [
        'academic_industry_id' => 'batch.academic_industry_id',
        'academic_program_type_id' => 'batch.academic_program_type_id',
    ];
    protected array $activeColumns = ['id', 'first_name', 'last_name', 'email'];
    protected string $sortBy = 'last_name';
    // Informational only: surfaced by inUse() so the frontend can warn before
    // the type-to-confirm delete modal, since destroy() below cascades rather
    // than hard-blocking on these relations.
    protected array $inUseRelations = ['documents', 'tasks', 'leaveRequests', 'taskRatings'];

    /**
     * Eager-load the industry/program relations so the list serializes their
     * names (as `academic_industry` / `academic_program`) instead of the
     * frontend having to display raw foreign-key ids.
     *
     * @return Builder<Model>
     */
    protected function newQuery(): Builder
    {
        $query = parent::newQuery()->withCompletedHours()->with([
            'school:id,school_name',
            'academicProgram:id,name',
            'academicLevel:id,name',
            'batch:id,batch_code,setup,academic_industry_id,academic_program_type_id',
            'batch.academicIndustry:id,name',
            'batch.academicProgramType:id,name',
        ]);

        // Opt-in exclusion for the task-assignment trainee picker: pass
        // ?exclude_on_leave_date=YYYY-MM-DD to drop trainees with an approved
        // leave covering that date. Not a `filterable` column, so it's read
        // directly off the request rather than the generic filters[] loop.
        $excludeOnLeaveDate = request()->string('exclude_on_leave_date')->toString();
        if ($excludeOnLeaveDate !== '') {
            $query->whereDoesntHave('leaveRequests', function (Builder $leaveQuery) use ($excludeOnLeaveDate) {
                $leaveQuery->where('status', 'approved')
                    ->whereDate('leave_date', '<=', $excludeOnLeaveDate)
                    ->whereDate('return_date', '>=', $excludeOnLeaveDate);
            });
        }

        return $query;
    }

    protected function storeRules(): array
    {
        return [
            'batch_id' => ['required', 'exists:app_batches,id'],
            'school_id' => ['required', 'exists:app_settings_partner_schools,id'],
            'public_url_id' => ['required', 'string', 'unique:app_trainees,public_url_id'],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', UniqueEmailAcrossIdentities::forTrainee()],
            'birthday' => ['required', 'date'],
            'birth_place' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'string', 'in:male,female'],
            'mobile_number' => ['required', 'string', 'max:50'],
            'landline_number' => ['nullable', 'string', 'max:50'],
            'emergency_contact_name' => ['required', 'string', 'max:255'],
            'emergency_contact_number' => ['required', 'string', 'max:50'],
            'required_hours' => ['required', 'numeric', 'min:0', 'max:999.99'],
            'date_completed' => ['nullable', 'date'],
            'termination_remarks' => ['nullable', 'string'],
            'address' => ['required', 'string'],
        ];
    }

    protected function updateRules(Model $model): array
    {
        return [
            'batch_id' => ['required', 'exists:app_batches,id'],
            'school_id' => ['required', 'exists:app_settings_partner_schools,id'],
            'academic_program_id' => ['required', 'integer', 'exists:app_settings_academic_program,id'],
            'academic_level_id' => ['required', 'integer', 'exists:app_settings_academic_level,id'],
            'public_url_id' => ['required', 'string', Rule::unique('app_trainees')->ignore($model->id)],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', UniqueEmailAcrossIdentities::forTrainee($model instanceof Trainees ? $model : null)],
            'birthday' => ['required', 'date'],
            'birth_place' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'string', 'in:male,female'],
            'mobile_number' => ['required', 'string', 'max:50'],
            'landline_number' => ['nullable', 'string', 'max:50'],
            'emergency_contact_name' => ['required', 'string', 'max:255'],
            'emergency_contact_number' => ['required', 'string', 'max:50'],
            'required_hours' => ['required', 'numeric', 'min:0', 'max:999.99'],
            'date_completed' => ['nullable', 'date'],
            'termination_remarks' => ['nullable', 'string'],
            'address' => ['required', 'string'],
        ];
    }

    /**
     * Cascading hard-delete: documents/tasks/leave-requests/ratings are all
     * restrictOnDelete FKs, so the DB would reject deleting a trainee that
     * still has any of them. Per product decision this is destructive by
     * design — TraineeCascadeDeleter removes everything under the trainee
     * (payments/certificate/learning-outcomes cascade via DB FKs already).
     */
    public function destroy(int|string $id): JsonResponse
    {
        return DB::transaction(function () use ($id) {
            $trainee = $this->newQuery()->lockForUpdate()->findOrFail($id);
            $this->authorize('delete', $trainee);

            abort_if($trainee->status === self::STATUS_ACTIVE, 422, 'Set to inactive before deleting.');

            TraineeCascadeDeleter::delete($trainee);

            return response()->json(null, 204);
        });
    }

    /**
     * Enable login for the trainee: creates a User account the first time
     * (mirrors self-registration) and emails an invite, or simply reactivates
     * a previously unlinked account on subsequent calls.
     */
    public function linkAccount(int|string $id): JsonResponse
    {
        $trainee = $this->resolveModel($id);
        $this->authorize('linkAccount', $trainee);

        $head = TraineeEnrollmentLinker::resolveHead($trainee->enrollmentChain());
        abort_if(
            ! $head->is($trainee),
            422,
            'Only the current enrollment (batch #' . $head->batch_id . ') can be linked to a login account.',
        );

        [$user, $isNewAccount] = TraineeAccountLinker::link($trainee);

        if ($isNewAccount) {
            $resetUrl = PasswordSetupUrl::generate($user);
            Mail::to($user->email)->queue(new UserInviteMail($user, $resetUrl));
        }

        return $this->sendResponse($trainee->fresh('user'), 'Account linked successfully.');
    }

    /** Disable login for the trainee without severing the account link. */
    public function unlinkAccount(int|string $id): JsonResponse
    {
        $trainee = $this->resolveModel($id);
        $this->authorize('unlinkAccount', $trainee);

        TraineeAccountLinker::unlink($trainee);

        return $this->sendResponse($trainee->fresh('user'), 'Account unlinked successfully.');
    }

    /**
     * Admit a PENDING trainee to a batch, activate the record, provision
     * their login account, and email them a password-setup link. The batch
     * chosen at registration is the frontend's default but can be reassigned
     * here before confirming.
     */
    public function approve(Request $request, int|string $id): JsonResponse
    {
        $trainee = $this->resolveModel($id);
        $this->authorize('approve', $trainee);

        abort_if($trainee->status !== Statuses::PENDING, 422, 'Trainee is not pending approval.');

        $validated = $request->validate([
            'batch_id' => ['required', 'exists:app_batches,id'],
        ]);

        $newUser = null;
        DB::transaction(function () use ($trainee, $validated, &$newUser) {
            $trainee->update([
                'batch_id' => $validated['batch_id'],
                'status' => Statuses::ACTIVE,
                'approved_by_id' => auth()->id(),
                'approved_at' => now(),
            ]);
            $newUser = TraineeAccountLinker::createAndLink($trainee);
        });

        if ($newUser) {
            $resetUrl = PasswordSetupUrl::generate($newUser);
            Mail::to($newUser->email)->queue(new TraineeActivatedMail($newUser, $resetUrl));
        }

        return $this->sendResponse($trainee->fresh(['user', 'batch']), 'Trainee approved successfully.');
    }

    /**
     * Mark an active trainee as terminated. Distinct from archive()/restore()
     * (the generic active/inactive toggle): terminated is a separate,
     * one-way lifecycle stage that still shows in trainee lists (sorted to
     * the bottom of the batch view) rather than being hidden like inactive.
     */
    public function terminate(Request $request, int|string $id): JsonResponse
    {
        $trainee = $this->resolveModel($id);
        $this->authorize('terminate', $trainee);

        abort_if($trainee->status === Statuses::TERMINATED, 422, 'Trainee is already terminated.');

        $validated = $request->validate([
            'termination_remarks' => ['nullable', 'string', 'max:1000'],
        ]);

        $trainee->update([
            'status' => Statuses::TERMINATED,
            'termination_remarks' => $validated['termination_remarks'] ?? $trainee->termination_remarks,
        ]);

        return $this->sendResponse($trainee->fresh(), 'Trainee terminated successfully.');
    }

    /** Move a trainee to a different batch (e.g. re-assigning a trainee mid-program). */
    public function transfer(Request $request, int|string $id): JsonResponse
    {
        $trainee = $this->resolveModel($id);
        $this->authorize('transfer', $trainee);

        $validated = $request->validate([
            'batch_id' => ['required', 'exists:app_batches,id', Rule::notIn([$trainee->batch_id])],
        ]);

        $trainee->update(['batch_id' => $validated['batch_id']]);

        return $this->sendResponse($trainee->fresh('batch'), 'Trainee transferred successfully.');
    }

    /** Decline a PENDING trainee's application. No account is created. */
    public function decline(Request $request, int|string $id): JsonResponse
    {
        $trainee = $this->resolveModel($id);
        $this->authorize('decline', $trainee);

        abort_if($trainee->status !== Statuses::PENDING, 422, 'Trainee is not pending approval.');

        $validated = $request->validate([
            'remarks' => ['nullable', 'string', 'max:1000'],
        ]);

        $trainee->update([
            'status' => Statuses::INACTIVE,
            'decline_remarks' => $validated['remarks'] ?? null,
        ]);

        return $this->sendResponse($trainee->fresh(), 'Trainee application declined.');
    }

    /**
     * Upload/replace the trainee's cropped profile picture. Kept separate
     * from update() so the personal-info save (all fields required) doesn't
     * force a full form resubmit every time the avatar changes.
     */
    public function updateAvatar(Request $request, int|string $id): JsonResponse
    {
        $model = $this->resolveModel($id);
        $this->authorize('update', $model);
        $request->validate([
            'avatar_path' => ['required', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
        ]);

        $disk = config('filesystems.default');
        $folder = env('AWS_S3_STORAGE', 'laravel-ls-system') . '/trainee-avatars';
        $path = Storage::disk($disk)->putFile($folder, $request->file('avatar_path'), 'private');

        if ($model->avatar_path) {
            $this->deleteStoredFile($model->avatar_path, $disk);
        }

        $model->update(['avatar_path' => $path]);

        return $this->sendResponse($model, 'Profile picture updated successfully.');
    }

    /** Remove the trainee's profile picture: deletes the stored file and clears avatar_path. */
    public function destroyAvatar(int|string $id): JsonResponse
    {
        $model = $this->resolveModel($id);
        $this->authorize('update', $model);

        if ($model->avatar_path) {
            $this->deleteStoredFile($model->avatar_path, config('filesystems.default'));
        }

        $model->update(['avatar_path' => null]);

        return $this->sendResponse($model, 'Profile picture removed successfully.');
    }

    /**
     * Set or clear a single billing override field. Kept separate from
     * update() so the Payment Details override toggles (one field at a
     * time) don't force a full personal-info form resubmit.
     */
    public function updateBillingOverrides(Request $request, int|string $id): JsonResponse
    {
        $model = $this->resolveModel($id);
        $this->authorize('update', $model);
        $validated = $request->validate([
            'override_rate_per_hour' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'override_hours_discount_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'override_group_discount_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
        ]);

        $model->update($validated);

        return $this->sendResponse($model, 'Billing override updated successfully.');
    }

    /**
     * Active trainees whose document set is incomplete against
     * RequiredDocumentTypes::TYPES — candidates for the Evaluation module's
     * admin bypass toggle (see AccessOverridePanel.tsx).
     */
    public function evaluationOverrideCandidates(Request $request): JsonResponse
    {
        $this->authorize('view', Trainees::class);

        $search = $request->string('search')->toString();

        $candidates = Trainees::query()
            ->where('status', self::STATUS_ACTIVE)
            ->with(['batch:id,batch_code', 'documents:id,trainee_id,status,document_type'])
            ->when($search !== '', fn(Builder $q) => $q->where(function (Builder $q) use ($search) {
                $q->whereLike('first_name', "%{$search}%")
                    ->orWhereLike('last_name', "%{$search}%");
            }))
            ->orderBy('last_name')
            ->limit(100)
            ->get()
            ->filter(function (Trainees $trainee) {
                $uploaded = $trainee->documents
                    ->where('status', self::STATUS_ACTIVE)
                    ->pluck('document_type')
                    ->all();
                $missing = array_diff(RequiredDocumentTypes::TYPES, $uploaded);
                return count($missing) > 0;
            })
            ->map(function (Trainees $trainee) {
                $uploaded = $trainee->documents->where('status', self::STATUS_ACTIVE)->pluck('document_type')->all();
                $missing = array_values(array_diff(RequiredDocumentTypes::TYPES, $uploaded));
                return [
                    'id' => $trainee->id,
                    'name' => "{$trainee->first_name} {$trainee->last_name}",
                    'batch_code' => $trainee->batch?->batch_code,
                    'missing_documents' => $missing,
                    'evaluation_access_override' => (bool) $trainee->evaluation_access_override,
                ];
            })
            ->values();

        return $this->sendResponse($candidates);
    }

    /** Toggle the admin bypass flag that lets a trainee reach the trainer-evaluation gateway despite incomplete documents. */
    public function toggleEvaluationOverride(Request $request, int|string $id): JsonResponse
    {
        $trainee = $this->resolveModel($id);
        $this->authorize('update', $trainee);

        $validated = $request->validate([
            'override' => ['required', 'boolean'],
        ]);

        $trainee->update(['evaluation_access_override' => $validated['override']]);

        return $this->sendResponse($trainee, 'Evaluation access override updated successfully.');
    }

    /**
     * Toggle a single learning outcome's achieved status for this trainee.
     * The outcome must belong to the trainee's batch industry.
     */
    public function updateLearningOutcomeStatus(Request $request, int|string $id, int|string $outcomeId): JsonResponse
    {
        $model = $this->resolveModel($id);
        $this->authorize('update', $model);
        $validated = $request->validate([
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        $outcome = AcademicLearningOutcomes::findOrFail($outcomeId);
        abort_if(
            $outcome->academic_industry_id !== $model->batch?->academic_industry_id,
            403,
            'This learning outcome does not belong to the trainee\'s industry.',
        );

        $model->learningOutcomes()->syncWithoutDetaching([
            $outcome->id => ['status' => $validated['status']],
        ]);

        return $this->sendResponse(['status' => $validated['status']], 'Learning outcome updated successfully.');
    }

    /**
     * Apply a set of already-achieved learning outcomes (from the source
     * trainee) to a target group of other trainees. Each target trainee only
     * receives outcomes that belong to their own batch's industry — the same
     * scoping rule updateLearningOutcomeStatus() enforces per-trainee.
     */
    public function applyLearningOutcomesTo(Request $request, int|string $id): JsonResponse
    {
        $source = $this->resolveModel($id);
        $this->authorize('update', $source);

        $validated = $request->validate([
            'outcome_ids' => ['required', 'array', 'min:1'],
            'outcome_ids.*' => ['integer', 'exists:app_settings_academic_learning_outcomes,id'],
            'target_type' => ['required', Rule::in(['batch', 'school', 'industry', 'specific'])],
            'trainee_ids' => ['required_if:target_type,specific', 'array'],
            'trainee_ids.*' => ['integer', 'exists:app_trainees,id'],
        ]);

        $targets = match ($validated['target_type']) {
            'batch' => Trainees::query()->where('batch_id', $source->batch_id),
            'school' => Trainees::query()->where('school_id', $source->school_id),
            'industry' => Trainees::query()->whereHas(
                'batch',
                fn(Builder $q) => $q->where('academic_industry_id', $source->batch?->academic_industry_id),
            ),
            'specific' => Trainees::query()->whereIn('id', $validated['trainee_ids'] ?? []),
        };

        $outcomes = AcademicLearningOutcomes::query()
            ->whereIn('id', $validated['outcome_ids'])
            ->get()
            ->keyBy('id');

        [$applied, $skipped] = DB::transaction(function () use ($targets, $outcomes, $source) {
            $applied = 0;
            $skipped = 0;

            $targets->where('id', '!=', $source->id)->with('batch:id,academic_industry_id')
                ->chunkById(100, function ($trainees) use ($outcomes, &$applied, &$skipped) {
                    foreach ($trainees as $trainee) {
                        $eligible = $outcomes->filter(
                            fn(AcademicLearningOutcomes $o) => $o->academic_industry_id === $trainee->batch?->academic_industry_id,
                        );

                        if ($eligible->isEmpty()) {
                            $skipped++;
                            continue;
                        }

                        $trainee->learningOutcomes()->syncWithoutDetaching(
                            $eligible->mapWithKeys(fn(AcademicLearningOutcomes $o) => [$o->id => ['status' => 'active']])->all(),
                        );
                        $applied++;
                    }
                });

            return [$applied, $skipped];
        });

        return $this->sendResponse(['applied' => $applied, 'skipped' => $skipped], 'Learning outcomes applied successfully.');
    }
}
