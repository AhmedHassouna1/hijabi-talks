# Hijabi Talks - Backend API

واجهة برمجة التطبيقات (RESTful API) لمنصة Hijabi Talks، مبنية باستخدام Laravel 12 وPHP 8.2+.

## المتطلبات والتشغيل
```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

## الاختبارات
```bash
php artisan test
```
