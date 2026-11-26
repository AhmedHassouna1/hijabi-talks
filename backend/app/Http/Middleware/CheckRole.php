<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{

    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            throw new AuthorizationException('Unauthenticated user.');
        }

        if (! $user->isActive()) {
            throw new AuthorizationException('Your account has been suspended. Please contact administration.');
        }

        if (empty($roles)) {
            return $next($request);
        }

        if (! $user->hasRole($roles)) {
            throw new AuthorizationException('Access denied. You do not have permission to access this resource.');
        }

        return $next($request);
    }
}
