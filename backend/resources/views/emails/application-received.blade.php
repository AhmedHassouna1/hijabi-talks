<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
    <meta charset="utf-8">
    <title>تأكيد استلام طلب الانضمام - Hijabi Talks</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px; line-height: 1.7; }
        .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05); border: 1px solid #f1f5f9; }
        .header { background: linear-gradient(135deg, #158491 0%, #4c0519 100%); color: #ffffff; padding: 32px 24px; text-align: center; }
        .header h1 { margin: 0 0 8px; font-size: 22px; }
        .header p { margin: 0; font-size: 13px; color: #b6e5ea; }
        .body { padding: 28px 24px; }
        .ref-badge { background: #f0fafa; border: 1px solid #fbcfe8; padding: 14px 16px; border-radius: 12px; margin: 18px 0; text-align: center; }
        .ref-badge strong { font-family: monospace; font-size: 16px; color: #158491; }
        .footer { padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            <h1>شكراً لتقديمك للانضمام إلى فريقنا!</h1>
            <p>مؤسسة Hijabi Talks</p>
        </div>
        <div class="body">
            <p>مرحباً <strong>{{ $application->applicant_name }}</strong>،</p>
            <p>تم استلام طلب انضمامك بنجاح، وسيقوم فريقنا بمراجعته والتواصل معك في أقرب وقت ممكن.</p>

            <div class="ref-badge">
                رقم مرجع الطلب: <strong>{{ $application->application_number }}</strong>
            </div>

            <p style="font-size: 13px; color: #64748b;">
                Thank you for applying to join Hijabi Talks! We have received your application (Reference: <strong>{{ $application->application_number }}</strong>) and our team will review it shortly.
            </p>
        </div>
        <div class="footer">
            © {{ date('Y') }} Hijabi Talks. جميع الحقوق محفوظة.
        </div>
    </div>
</body>
</html>
