<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
    <meta charset="utf-8">
    <title>رسالة تواصل جديدة</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px; line-height: 1.6; }
        .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05); border: 1px solid #f1f5f9; }
        .header { background: linear-gradient(135deg, #881337 0%, #4c0519 100%); color: #ffffff; padding: 24px; text-align: center; }
        .header h1 { margin: 0; font-size: 20px; }
        .body { padding: 24px; }
        .meta { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; margin-bottom: 18px; font-size: 14px; }
        .meta p { margin: 4px 0; }
        .message-box { background: #fdf2f8; border: 1px solid #fbcfe8; border-radius: 12px; padding: 16px; white-space: pre-wrap; font-size: 14px; }
        .footer { padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            <h1>رسالة جديدة من نموذج "تواصل معنا"</h1>
        </div>
        <div class="body">
            <div class="meta">
                <p><strong>المرسل:</strong> {{ $contactMessage->name }}</p>
                <p><strong>البريد الإلكتروني:</strong> {{ $contactMessage->email }}</p>
                @if($contactMessage->phone)
                    <p><strong>الهاتف:</strong> {{ $contactMessage->phone }}</p>
                @endif
                <p><strong>الموضوع:</strong> {{ $contactMessage->subject }}</p>
            </div>

            <div class="message-box">{{ $contactMessage->message }}</div>

            <p style="margin-top: 16px; font-size: 12px; color: #64748b;">
                يمكنك الرد مباشرة على هذا البريد للتواصل مع المرسل، أو متابعة الرسالة من لوحة تحكم الأدمن.
            </p>
        </div>
        <div class="footer">
            منصة Hijabi Talks
        </div>
    </div>
</body>
</html>
