<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
    <meta charset="utf-8">
    <title>إيصال تبرع رسمي - Hijabi Talks</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px; line-height: 1.7; }
        .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05); border: 1px solid #f1f5f9; }
        .header { background: linear-gradient(135deg, #158491 0%, #4c0519 100%); color: #ffffff; padding: 32px 24px; text-align: center; }
        .header h1 { margin: 0 0 8px; font-size: 22px; }
        .header p { margin: 0; font-size: 13px; color: #b6e5ea; }
        .body { padding: 28px 24px; }
        .ref-badge { background: #f0fafa; border: 1px solid #fbcfe8; padding: 14px 16px; border-radius: 12px; margin: 18px 0; text-align: center; }
        .ref-badge strong { font-family: monospace; font-size: 16px; color: #158491; }
        .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px; }
        .summary-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #e2e8f0; font-size: 14px; }
        .summary-row:last-child { border-bottom: none; }
        .footer { padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            <h1>شكراً لعطائك ودعمك الكريم!</h1>
            <p>مؤسسة Hijabi Talks — إيصال تبرع إلكتروني رسمي</p>
        </div>
        <div class="body">
            <p>مرحباً <strong>{{ $donation->donor_name }}</strong>،</p>
            <p>نشكرك من القلب على مساهمتك الكريمة في دعم أنشطة وبرامج مؤسسة Hijabi Talks. تم استلام تبرعك وتوثيقه بنجاح.</p>

            <div class="ref-badge">
                رقم مرجع التبرع: <strong>{{ $donation->donation_number }}</strong>
            </div>

            <div class="summary-box">
                <div class="summary-row">
                    <span>قيمة التبرع:</span>
                    <strong>${{ number_format((float) $donation->amount, 2) }} {{ $donation->currency }}</strong>
                </div>
                <div class="summary-row">
                    <span>وسيلة الدفع:</span>
                    <span>Stripe ({{ strtoupper($donation->payment_method) }})</span>
                </div>
                <div class="summary-row">
                    <span>تاريخ التوثيق:</span>
                    <span>{{ ($donation->completed_at ?? $donation->created_at)?->format('Y-m-d H:i') }}</span>
                </div>
                @if($donation->is_anonymous)
                <div class="summary-row">
                    <span>الخصوصية:</span>
                    <span>تبرع مجهول الهوية (Anonymous)</span>
                </div>
                @endif
            </div>

            @if($donation->message)
                <p style="font-size: 13px; color: #475569; background: #fff1f2; padding: 12px; border-radius: 8px;">
                    <strong>رسالتك:</strong> «{{ $donation->message }}»
                </p>
            @endif

            <p style="font-size: 13px; color: #64748b;">
                Thank you for your generous donation of <strong>${{ number_format((float) $donation->amount, 2) }} {{ $donation->currency }}</strong> to Hijabi Talks. Reference: <strong>{{ $donation->donation_number }}</strong>.
            </p>
        </div>
        <div class="footer">
            © {{ date('Y') }} Hijabi Talks. جميع الحقوق محفوظة.
        </div>
    </div>
</body>
</html>
