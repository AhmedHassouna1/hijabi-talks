# Hijabi Talks

منصة متكاملة لإدارة وتنظيم الفعاليات، حجز التذاكر الإلكترونية، جمع التبرعات، وإدارة طلبات الانضمام للفريق.

## هيكلية المشروع

```text
hijabi-talks/
├── backend/       # Laravel REST API (PHP 8.2+)
├── frontend/      # React + TypeScript (Vite)
└── docs/          # المواصفات والمعايير الهندسية
```

## التشغيل المحلي

### 1. الخلفية (Backend - Laravel)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```
يعمل الخادم افتراضياً على `http://127.0.0.1:8000`، ونقطة فحص الحالة على `/api/v1/health`.

### 2. الواجهة الأمامية (Frontend - React)
```bash
cd frontend
npm install
npm run dev
```
يعمل التطبيق افتراضياً على `http://localhost:5173`.

## المكونات التقنية الرئيسية
- **Backend:** Laravel 12، PHP 8.2+، Laravel Sanctum للمصادقة، وواجهات RESTful API بإصدار `/api/v1`.
- **Frontend:** React 19، TypeScript، Vite، Tailwind CSS، Framer Motion، ودعم ثنائي اللغة (العربية RTL / الإنجليزية LTR).
- **Payments & Ticketing:** تكامل Stripe Checkout وWebhooks، وحجز التذاكر مع قفل المعاملات وإصدار رموز QR.
