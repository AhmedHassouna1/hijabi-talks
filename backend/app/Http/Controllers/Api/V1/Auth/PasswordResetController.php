<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Mail\PasswordResetMail;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class PasswordResetController extends BaseApiController
{

    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $email = strtolower(trim($request->validated()['email']));
        $token = Str::random(32);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $email],
            [
                'token' => Hash::make($token),
                'created_at' => now(),
            ]
        );

        if (User::where('email', $email)->exists()) {
            try {
                Mail::to($email)->send(new PasswordResetMail($email, $token, 60));
            } catch (\Throwable $e) {
                Log::warning('Could not send password reset email: ' . $e->getMessage(), [
                    'email' => $email,
                ]);
            }
        }

        $isDebug = config('app.debug') && in_array(config('app.env'), ['local', 'testing'], true);

        return $this->successResponse([
            'email' => $email,
            'reset_token' => $isDebug ? $token : null,
            'expires_in_minutes' => 60,
        ], 'Password reset instructions generated successfully');
    }

    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $email = strtolower(trim($validated['email']));
        $rawToken = $validated['token'];

        $record = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (! $record) {
            return $this->errorResponse(
                'رمز الاستعادة غير صالح أو منتهي الصلاحية / Invalid reset token',
                400
            );
        }

        if (now()->diffInMinutes($record->created_at) > 60) {
            DB::table('password_reset_tokens')->where('email', $email)->delete();

            return $this->errorResponse(
                'انتهت صلاحية الرمز، يرجى طلب رمز جديد / Reset token has expired',
                400
            );
        }

        if (! Hash::check($rawToken, $record->token)) {
            return $this->errorResponse(
                'رمز الاستعادة غير صحيح / Invalid reset token',
                400
            );
        }

        $user = User::where('email', $email)->first();
        if (! $user) {
            return $this->errorResponse('المستخدم غير موجود / User not found', 404);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        $user->tokens()->delete();

        DB::table('password_reset_tokens')->where('email', $email)->delete();

        return $this->successResponse(
            null,
            'Password has been reset successfully. You can now login.'
        );
    }
}
