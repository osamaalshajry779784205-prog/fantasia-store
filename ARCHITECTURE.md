# البنية المعمارية — فنتازيا ستور (ARCHITECTURE)

## 1. نظرة عامة

يتبع المشروع معمارية **SPA مفصولة عن الخادم (Decoupled SPA + REST API)**:

- **المراحل 1–4**: تعمل الواجهة الأمامية (`frontend/`) بالكامل عبر محوّل بيانات تجريبي (`src/api/demo/adapter.js`) يحاكي زمن الاستجابة ويدعم الفلترة، الترتيب، الترقيم، البحث بتطبيع العربية، والتحقق من الكوبونات.
- **المرحلة 5**: يُضاف `backend/` بـ Laravel 12 + Sanctum + MySQL 8، ويُفعَّل `src/api/http/adapter.js` بتغيير متغير البيئة `VITE_API_MODE=http` فقط دون تعديل الصفحات.

```
[React Pages & Features]
          │
          ▼
  src/api/client.js   ◄── VITE_API_MODE (demo | http)
     ├── demo/adapter.js  (Phases 1-4, labeled DEMO)
     └── http/adapter.js  (Phase 5, Laravel 12 API)
```

## 2. هيكل المجلدات (`frontend/src`)

- `app/`: موجّه المسارات `router.jsx` (مع `lazy` لكل صفحة و `Suspense` + `PageSkeleton`)، `ProtectedRoute.jsx`، و`App.jsx`.
- `api/`: واجهة الاتصال الموحدة (`client.js`) ومحوّلا `demo/` و`http/`.
- `components/ui/`: مكونات نظام التصميم (`Button`, `Input`, `Badge`, `Skeleton`, `StateBox`, `ToastContainer`).
- `components/layout/`: الهيكل العام (`AppLayout`, `DemoBanner`, `Header`, `Footer`, `MobileBottomNav`).
- `features/`: الوحدات الوظيفية (`home`, وبقية الوحدات في المراحل 2–4: `catalog`, `product`, `quiz`, `cart`, `wishlist`, `checkout`, `account`, `admin`).
- `i18n/`: إعداد `i18next` وملفات الترجمة `ar.json` و`en.json` مع مزامنة `document.documentElement.dir` و`lang`.
- `store/`: مخازن Zustand (`preferencesStore`, `cartStore`, `authStore`, `toastStore`) مع حفظ محلي (`localStorage`).
- `config/`: إعدادات المتجر واللغات والعملات (`SAR`, `AED`, `USD`, `JOD`, `EGP`).
- `lib/`: أدوات مساعدة نقية ومختبرة (`money.js` للوحدات الصغرى، `text.js` لتطبيع العربية).
- `styles/`: `tokens.css` (Design Tokens) و`global.css` (CSS منطقي متوافق مع RTL/LTR و`prefers-reduced-motion`).

## 3. قرارات أساسية

1. **الأسعار بالوحدات الصغرى (Minor Units)**: تُخزَّن الأسعار كأعداد صحيحة بالهللة (للريال السعودي) لتجنب أخطاء الفاصلة العائمة. في المرحلة 5 يكون الخادم هو المصدر الوحيد للأسعار والمخزون.
2. **قابلية تعدد البائعين لاحقاً**: كل منتج يحمل `vendorId` من اليوم الأول (بائع افتراضي `v1`) لتسهيل التوسع لاحقاً دون كسر النموذج.
3. **دعم RTL/LTR الأصيل**: استخدام خصائص CSS المنطقية (`margin-inline`, `padding-inline`, `inset-inline`, `border-inline-start`) بدل `left`/`right`.
4. **الوصولية (WCAG 2.2 AA)**: رابط تخطي للمحتوى (`skip-link`)، مؤشرات تركيز واضحة (`:focus-visible`)، أهداف لمس لا تقل عن `44px`، واحترام `prefers-reduced-motion`.
