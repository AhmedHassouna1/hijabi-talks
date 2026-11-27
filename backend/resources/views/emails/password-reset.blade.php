<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
    <meta charset="utf-8">
    <title>إعادة تعيين كلمة المرور</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px; line-height: 1.6; }
        .card { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05); border: 1px solid #f1f5f9; }
        .header { background: linear-gradient(135deg, #881337 0%, #4c0519 100%); color: #ffffff; padding: 28px 24px; text-align: center; }
        .header h1 { margin: 0 0 6px; font-size: 20px; }
        .header p { margin: 0; font-size: 13px; color: #fecdd3; }
        .body { padding: 24px; }
        .btn { display: inline-block; background: #9f1239; color: #ffffff !important; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-weight: bold; margin: 16px 0; }
        .token-box { background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 10px; padding: 12px; font-family: monospace; font-size: 14px; text-align: center; color: #0f172a; word-break: break-all; }
        .footer { padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            <h1>إعادة تعيين كلمة المرور</h1>
            <p>Hijabi Talks</p>
        </div>
        <div class="body">
            <p>مرحباً،</p>
            <p>لقد تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك (<strong>{{ $email }}</strong>). اضغطي على الزر أدناه لإكمال العملية:</p>

            <div style="text-align: center;">
                <a href="{{ $resetUrl }}" class="btn">إعادة تعيين كلمة المرور</a>
            </div>

            <p style="font-size: 13px; color: #64748b;">أو يمكنك استخدام رمز الاستعادة التالي مباشرة:</p>
            <div class="token-box">{{ $token }}</div>

            <p style="margin-top: 20px; font-size: 12px; color: #64748b;">
                صلاحية هذا الرابط والرمز تنتهي خلال {{ $expiresInMinutes }} دقيقة. إذا لم تطلبي إعادة تعيين كلمة المرور، يمكنك تجاهل هذه الرسالة بأمان.
            </p>
        </div>
        <div class="footer">
            جميع الحقوق محفوظة © Hijabi Talks
        </div>
    </div>
</body>
</html>
