<?php

namespace App\Auth;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Routing\Router;
use Throwable;

/**
 * The page Laravel saved for after sign-in (`url.intended`) is the one a signed-out tab was on, whoever used it last.
 * Someone else signing in on that browser (an employee after an admin timed out) would land on a page their role
 * cannot open (403). Before any sign-in redirect, a saved page whose role middleware this person fails is dropped,
 * so they land on their own home instead. Same fix as FBS People's App\Auth\Intended.
 * ponytail: checks only the route's `can:` (no argument or a class argument), `permission:`, `role:` and
 * `role_or_permission:` middleware; a check inside the controller, or `can:` on a route model, still lets the page
 * through, where it answers 403 as before.
 */
final class Intended
{
    public static function forgetIfDenied(Request $request): void
    {
        $user = $request->user();
        $url = $request->hasSession() ? $request->session()->get('url.intended') : null;
        if ($user !== null && is_string($url) && ! self::allows($user, $url)) {
            $request->session()->forget('url.intended');
        }
    }

    private static function allows(User $user, string $url): bool
    {
        $router = app(Router::class);
        try {
            $route = $router->getRoutes()->match(Request::create($url));
        } catch (Throwable) {
            return false; // no such page any more
        }

        foreach ($router->gatherRouteMiddleware($route) as $middleware) {
            if (! is_string($middleware) || ! preg_match('/^(?:.*\\\\)?(Authorize|can|PermissionMiddleware|permission|RoleMiddleware|role|RoleOrPermissionMiddleware|role_or_permission):(.+)$/', $middleware, $m)) {
                continue;
            }
            [$kind, $args] = [$m[1], $m[2]];
            if ($kind === 'Authorize' || $kind === 'can') {
                [$ability, $model] = array_pad(explode(',', $args, 2), 2, null);
                if ($model !== null && ! class_exists($model)) {
                    continue; // a route model: known only when the page loads
                }
                $ok = $user->can($ability, $model === null ? [] : [$model]);
            } else {
                $names = explode('|', explode(',', $args, 2)[0]); // drop the guard argument
                $ok = match ($kind) {
                    'PermissionMiddleware', 'permission' => $user->canAny($names),
                    'RoleMiddleware', 'role' => $user->hasAnyRole($names),
                    default => $user->hasAnyRole($names) || $user->canAny($names),
                };
            }
            if (! $ok) {
                return false;
            }
        }

        return true;
    }
}
