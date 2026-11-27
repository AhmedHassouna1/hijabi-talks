<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
    <meta charset="utf-8">
    <title>تأكيد تذاكر الفعالية</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px; line-height: 1.6; }
        .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05); border: 1px solid #f1f5f9; }
        .header { background: linear-gradient(135deg, #881337 0%, #4c0519 100%); color: #ffffff; padding: 32px 24px; text-align: center; }
        .header h1 { margin: 0 0 8px; font-size: 22px; }
        .header p { margin: 0; font-size: 13px; color: #fecdd3; }
        .body { padding: 24px; }
        .booking-badge { background: #fdf2f8; border: 1px solid #fbcfe8; padding: 12px 16px; border-radius: 12px; margin-bottom: 20px; text-align: center; }
        .booking-badge strong { font-family: monospace; font-size: 16px; color: #9f1239; }
        .event-info { margin-bottom: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; }
        .ticket-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; margin-bottom: 10px; display: flex; justify-content: space-between; }
        .ticket-code { font-family: monospace; font-weight: bold; color: #9f1239; }
        .footer { padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            @if($booking->is_complimentary)
                <h1>دعوة خاصة: تم منحك تذاكر مجانية!</h1>
            @else
                <h1>تم تأكيد حجزك وإصدار التذاكر الإلكترونية!</h1>
            @endif
            <p>منصة Hijabi Talks الرسمية لإدارة الفعاليات</p>
        </div>
        <div class="body">
            <p>مرحباً <strong>{{ $booking->customer_name }}</strong>،</p>
            @if($booking->is_complimentary)
                <p>يسعدنا إبلاغك بأنه تم منحك تذاكر مجانية (دعوة خاصة) لحضور الفعالية. فيما يلي تفاصيل الدعوة والتذاكر الصادرة:</p>
            @else
                <p>يسعدنا إبلاغك بأنه تم تأكيد حجزك واستلام الدفع بنجاح. فيما يلي تفاصيل الحجز والتذاكر الصادرة:</p>
            @endif

            <div class="booking-badge">
                رقم الحجز: <strong>{{ $booking->booking_number }}</strong>
            </div>

            <div class="event-info">
                <h3>{{ $booking->event?->title_ar }}</h3>
                <p><strong>المكان:</strong> {{ $booking->event?->location_name_ar }}</p>
                <p><strong>الموعد:</strong> {{ $booking->event?->start_date?->format('Y-m-d H:i') }}</p>
                @if($booking->is_complimentary)
                    <p><strong>نوع التذكرة:</strong> دعوة مجانية (Complimentary)</p>
                @else
                    <p><strong>إجمالي المبلغ المدفوع:</strong> ${{ number_format($booking->total_amount, 2) }}</p>
                @endif
            </div>

            <h3>التذاكر الإلكترونية الصادرة ({{ $booking->tickets->count() }} تذاكر):</h3>
            @foreach($booking->tickets as $ticket)
                <div class="ticket-item">
                    <div>
                        <strong>{{ $ticket->attendee_name }}</strong>
                        <div style="font-size: 11px; color: #64748b;">{{ $ticket->ticketTier?->name_ar }}</div>
                    </div>
                    <div class="ticket-code">{{ $ticket->ticket_code }}</div>
                </div>
            @endforeach

            <p style="margin-top: 24px; font-size: 13px; color: #64748b;">
                يرجى إبراز رمز التذكرة عند بوابة الدخول يوم الفعالية لإتمام عملية التحقق والـ Check-in.
            </p>
        </div>
        <div class="footer">
            جميع الحقوق محفوظة © Hijabi Talks
        </div>
    </div>
</body>
</html>
