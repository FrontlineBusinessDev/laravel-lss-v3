<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\Storage;

class Trainees extends Model
{
    use HasFactory;
    protected $guarded = [];
    protected $table = 'app_trainees';

    protected $appends = ['avatar_url', 'initials', 'total_paid', 'outstanding_balance', 'payment_status'];

    protected $fillable = [
        'status',
        'user_id',
        'batch_id',
        'school_id',
        'academic_program_id',
        'academic_level_id',
        'avatar_path',
        'public_url_id',
        'first_name',
        'last_name',
        'email',
        'birthday',
        'birth_place',
        'gender',
        'mobile_number',
        'landline_number',
        'emergency_contact_name',
        'emergency_contact_number',
        'required_hours',
        'date_completed',
        'termination_remarks',
        'decline_remarks',
        'approved_by_id',
        'approved_at',
        'address',
        'override_rate_per_hour',
        'override_hours_discount_percent',
        'override_group_discount_percent',
        'applied_rate_per_hour',
        'hours_discount_percent',
        'group_discount_percent',
        'gross_amount',
        'total_discount_amount',
        'net_amount_required',
        'evaluation_access_override',
        'hour_threshold_notified_at',
    ];

    protected $casts = [
        'birthday' => 'date',
        'date_completed' => 'date',
        'evaluation_access_override' => 'boolean',
        'hour_threshold_notified_at' => 'datetime',
        'required_hours' => 'decimal:2',
        'override_rate_per_hour' => 'decimal:2',
        'override_hours_discount_percent' => 'decimal:2',
        'override_group_discount_percent' => 'decimal:2',
        'applied_rate_per_hour' => 'decimal:2',
        'hours_discount_percent' => 'decimal:2',
        'group_discount_percent' => 'decimal:2',
        'gross_amount' => 'decimal:2',
        'total_discount_amount' => 'decimal:2',
        'net_amount_required' => 'decimal:2',
    ];

    public function batch(): BelongsTo
    {
        return $this->belongsTo(Batches::class, 'batch_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /** The prior enrollment (older batch) this row was created after, for the same person's email. */
    public function previousTrainee(): BelongsTo
    {
        return $this->belongsTo(self::class, 'previous_trainee_id');
    }

    /** The later enrollment (newer batch) chained onto this row, if any. */
    public function nextTrainee(): HasOne
    {
        return $this->hasOne(self::class, 'previous_trainee_id');
    }

    /**
     * Every app_trainees row sharing this trainee's email (including itself),
     * oldest first — the authoritative re-enrollment history/order. Queried by
     * email rather than walked via previous_trainee_id, so it's correct even
     * before TraineeEnrollmentLinker has (re)computed those pointers.
     *
     * @return Collection<int, self>
     */
    public function enrollmentChain(): Collection
    {
        return static::query()
            ->whereRaw('LOWER(email) = ?', [mb_strtolower(trim($this->email))])
            ->orderBy('created_at')
            ->orderBy('id')
            ->get();
    }
    public function payments()
    {
        return $this->hasMany(TraineesPayments::class, 'trainee_id');
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(PartnerSchools::class, 'school_id');
    }

    public function academicProgram(): BelongsTo
    {
        return $this->belongsTo(AcademicProgram::class, 'academic_program_id');
    }

    public function academicLevel(): BelongsTo
    {
        return $this->belongsTo(AcademicLevel::class, 'academic_level_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(TraineeDocument::class, 'trainee_id');
    }

    public function certificate()
    {
        return $this->hasOne(TraineeCertificate::class, 'trainee_id');
    }

    public function learningOutcomes(): BelongsToMany
    {
        return $this->belongsToMany(
            AcademicLearningOutcomes::class,
            'app_trainees_learning_outcomes',
            'trainee_id',
            'learning_outcome_id',
        )
            ->withPivot('status')
            ->using(TraineeLearningOutcome::class)
            ->withTimestamps();
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class, 'trainee_id');
    }

    public function completedTasks(): HasMany
    {
        return $this->tasks()->where('status', 'completed');
    }

    /** Adds a `completed_hours` aggregate column: sum of completed tasks' time_spent. */
    public function scopeWithCompletedHours(Builder $query): Builder
    {
        return $query->withSum('completedTasks as completed_hours', 'time_spent');
    }

    /**
     * Raw correlated-subquery SQL for whereRaw()/orWhereRaw() use, shared by
     * TraineeCertificateController and EvaluationViewController::
     * pendingReminderTrainees(). A withSum()/scope can't be used at those call
     * sites because paginate()'s wrapped count query rejects a bare HAVING on
     * sqlite/strict-mode mysql — see TraineeCertificateController's comment.
     */
    public static function completedHoursSql(): string
    {
        return '(select coalesce(sum(time_spent), 0) from app_tasks'
            . ' where app_tasks.trainee_id = app_trainees.id and app_tasks.status = \'completed\')';
    }

    /** Count of the trainee's assigned-batch trainers who don't yet have a submitted evaluation from this trainee. */
    public static function pendingTrainerEvalSql(): string
    {
        return '(select count(*) from app_batch_trainer'
            . ' where app_batch_trainer.batch_id = app_trainees.batch_id'
            . ' and app_batch_trainer.trainer_id not in ('
            . 'select trainer_id from app_trainer_evaluations'
            . ' where app_trainer_evaluations.trainee_id = app_trainees.id'
            . ' and app_trainer_evaluations.submitted_at is not null'
            . '))';
    }

    public function leaveRequests(): HasMany
    {
        return $this->hasMany(LeaveRequest::class, 'trainee_id');
    }

    public function taskRatings(): HasMany
    {
        return $this->hasMany(TaskRating::class, 'trainee_id');
    }

    public function behavioralEvaluations(): HasMany
    {
        return $this->hasMany(BehavioralEvaluation::class, 'trainee_id');
    }

    public function trainerEvaluations(): HasMany
    {
        return $this->hasMany(TrainerEvaluation::class, 'trainee_id');
    }
    /** Presigned (or public) URL for the stored avatar, null when none is set. */
    protected function avatarUrl(): Attribute
    {
        return Attribute::make(
            get: function (): ?string {
                if (! $this->avatar_path) {
                    return null;
                }
                try {
                    return Storage::temporaryUrl($this->avatar_path, now()->addMinutes(60));
                } catch (\RuntimeException $e) {
                    return Storage::url($this->avatar_path);
                }
            },
        );
    }
    /** Two-letter initials derived from first/last name, e.g. "John Doe" -> "JD". */
    protected function initials(): Attribute
    {
        return Attribute::make(
            get: fn(): string => strtoupper(mb_substr($this->first_name ?? '', 0, 1))
                . strtoupper(mb_substr($this->last_name ?? '', 0, 1)),
        );
    }
    /** Calculations & Accessors */
    public function getTotalPaidAttribute()
    {
        return $this->payments()->sum('amount_paid');
    }
    public function getOutstandingBalanceAttribute()
    {
        return max(0, $this->net_amount_required - $this->total_paid);
    }
    /**
     * unpaid | partially_paid | fully_paid | overpaid, derived from total_paid
     * vs net_amount_required. Compared in integer cents to avoid float
     * equality pitfalls on the "fully paid" boundary.
     */
    public function getPaymentStatusAttribute(): string
    {
        $paidCents = (int) round(((float) $this->total_paid) * 100);
        $dueCents = (int) round(((float) $this->net_amount_required) * 100);

        if ($paidCents <= 0) {
            return 'unpaid';
        }
        if ($paidCents < $dueCents) {
            return 'partially_paid';
        }
        if ($paidCents === $dueCents) {
            return 'fully_paid';
        }
        return 'overpaid';
    }
}
