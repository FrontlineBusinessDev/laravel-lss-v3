<?php

namespace App\Http\Responses;

use App\Auth\Intended;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;

class LssLoginResponse implements LoginResponseContract
{
    public function toResponse($request)
    {
        if ($request->wantsJson()) {
            return response()->json(['two_factor' => false]);
        }

        $user = $request->user();
        $target = match (true) {
            $user->hasAnyRole(['admin', 'developer']) => route('dashboard'),
            $user->hasRole('trainer') => route('trainer.dashboard'),
            $user->hasRole('trainee') => route('trainee.dashboard'),
            default => route('dashboard'),
        };

        Intended::forgetIfDenied($request); // a page left by someone else's signed-out tab, if this role cannot open it

        return redirect()->intended($target);
    }
}
