<?php

namespace App\Http\Controllers\v1\Developer\Settings;

use App\Http\Controllers\v1\Controller;
use App\Http\Responses\InertiaPageResponse;
use App\Models\LeaveCategory;
use App\Models\PartnerSchools;
use App\Models\PaymentMethod;
use App\Models\User;
use App\Support\Statuses;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class SettingController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            // FOR AUTHENTICATED USERS AND RATE LIMIT
            new Middleware(['auth', 'throttle:60,1']),
            // FOR ACCESSING THE PAGE
            new Middleware('permission:' . Permissions::MANAGE_SETTINGS, only: ['index']),
        ];
        // Enforce the specific permission using your constant

    }
    /**
     * LOAD CSR PAGE
     */
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->can(Permissions::MANAGE_USERS)) {
            return redirect()->route('settings.users.index'); // or '/settings/users'
        }
        if ($user->can(Permissions::MANAGE_SETTINGS_PARTNER_SCHOOLS)) {
            return redirect('/settings/partner-schools');
        }
        if ($user->can(Permissions::MANAGE_SETTINGS_ACADEMIC)) {
            return redirect('/settings/academic');
        }
        // Default catch-all if they have absolutely no business being here
        abort(404);
        // Use CSR for authenticated dashboard
        return InertiaPageResponse::csr('settings/index');
    }

    /**
     * Total / active record counts for the Settings tab badges and section
     * stat lines. A section is only counted when the user holds its permission.
     */
    public function counts(Request $request): JsonResponse
    {
        $user = $request->user();
        $sections = [
            'users' => [Permissions::MANAGE_USERS, User::class],
            'partner_schools' => [Permissions::MANAGE_SETTINGS_PARTNER_SCHOOLS, PartnerSchools::class],
            'leave_categories' => [Permissions::MANAGE_SETTINGS, LeaveCategory::class],
            'payment_methods' => [Permissions::MANAGE_SETTINGS_PAYMENT_METHODS, PaymentMethod::class],
        ];
        $data = [];

        foreach ($sections as $key => [$permission, $model]) {
            if (! $user->can($permission)) {
                continue;
            }
            $data[$key] = [
                'total' => $model::query()->count(),
                'active' => $model::query()->whereRaw('LOWER(status) = ?', [Statuses::ACTIVE])->count(),
            ];
        }

        return response()->json(['success' => true, 'message' => '', 'data' => $data]);
    }
}
