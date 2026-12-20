# دليل النشر والإنتاج — فنتازيا ستور (DEPLOYMENT)

## 1. قائمة التحقق قبل النشر (Pre-Deployment Checklist)
- [ ] عدم وجود أي أسرار أو كلمات مرور حقيقية في المستودع (استخدام `.env` على الخادم فقط).
- [ ] تفعيل HTTPS (شهادة TLS) للواجهة الأمامية والخلفية.
- [ ] ضبط `APP_ENV=production` و`APP_DEBUG=false` في `backend/.env`.
- [ ] استبدال `https://example.com` في `frontend/public/sitemap.xml` بالنطاق الحقيقي.
- [ ] تفعيل إضافة PHP `intl` في `php.ini` لتنسيق العملات على الخادم.

## 2. نشر الواجهة الخلفية (Laravel 12 + MySQL 8)
```bash
cd backend
cp .env.example .env
# عدّل إعدادات MySQL 8 و FRONTEND_URL و SANCTUM_STATEFUL_DOMAINS في .env
composer install --no-dev --optimize-autoloader
php artisan key:generate
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
```
- **المصادقة والأمان**:
  - مسارات `/api/auth/login` و`/api/auth/register` محمية بـ `throttle:auth` (6 محاولات/دقيقة).
  - `SecurityHeadersMiddleware` يضيف ترويسات `X-Content-Type-Options: nosniff`، `X-Frame-Options: DENY`، `Referrer-Policy`، و`Cache-Control: no-store, private` لجميع المسارات الخاصة (`auth`, `account`, `orders`, `admin`) لمنع التخزين المؤقت العام لبيانات العملاء.
  - `config/cors.php` يقصر الوصول على `FRONTEND_URL` فقط.

## 3. نشر الواجهة الأمامية (React + Vite SPA)
```bash
cd frontend
cp .env.example .env.local
# اضبط VITE_API_MODE=http و VITE_API_BASE_URL=https://api.yourdomain.com/api
npm ci
npm run build
```
انشر محتويات `frontend/dist/` عبر Nginx أو Cloudflare Pages / Netlify مع إعادة توجيه SPA:

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
location /assets/ {
  add_header Cache-Control "public, max-age=31536000, immutable";
}
```

## 4. النسخ الاحتياطي والمراقبة
- جدول نسخة احتياطية يومية لقاعدة MySQL 8 (`mysqldump --single-transaction`).
- راقب نقطة الفحص `/up` في Laravel 12.
- لا تُفعل الدفع الإلكتروني إلا عبر مزوّد مستضاف (Hosted Payment Gateway) دون لمس أو تخزين بيانات البطاقات في خوادم المتجر.
