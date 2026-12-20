# فنتازيا ستور — Fantasia Store

متجر إلكتروني B2C للعطور ومستحضرات التجميل والعناية بالبشرة وأطقم الهدايا.  
مشروع جامعي في **التفاعل بين الإنسان والحاسوب (HCI)** و**التجارة الإلكترونية (E-Commerce)**.

> **ملاحظة مهمّة:** تعمل المراحل 1–4 على **بيانات تجريبية (DEMO)** داخل المتصفح فقط (أسماء علامات، منتجات، أسعار ومخزون افتراضي). يتم استبدال طبقة البيانات بـ Laravel 12 REST API + MySQL 8 في المرحلة 5.

## التقنيات المستخدمة

- **الواجهة الأمامية (`frontend/`)**: React + Vite + React Router (SPA) + Zustand + TanStack Query + i18next (العربية RTL افتراضياً، الإنجليزية LTR) + CSS Modules + Design Tokens.
- **الاختبارات والتحقق**: Vitest + Testing Library + ESLint.
- **الواجهة الخلفية (`backend/` — المرحلة 5)**: Laravel 12 + Sanctum + MySQL 8.

## المتطلبات المثبتة والمتحقَّق منها

- Node.js `v26.13.1` / npm `11.20.0`
- PHP `8.5.12` / Composer `2.11.3` (للمرحلة 5)
- MySQL 8.0 (للمرحلة 5)

## التثبيت والتشغيل (الواجهة الأمامية)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

يفتح التطبيق على `http://localhost:5173`.

## أوامر الاختبار والبناء

```bash
cd frontend
npm run lint     # فحص ESLint
npm test         # اختبارات Vitest + Testing Library
npm run build    # بناء نسخة الإنتاج في frontend/dist
npm run preview  # معاينة نسخة الإنتاج محلياً
```

## التبديل بين البيانات التجريبية والـ API الحقيقي (المرحلة 5)

تتعامل جميع الصفحات مع وحدة واحدة فقط: `frontend/src/api/client.js`.  
في `.env.local`:
- `VITE_API_MODE=demo` — البيانات التجريبية (الافتراضي في المراحل 1–4).
- `VITE_API_MODE=http` — الاتصال بـ Laravel API عبر `VITE_API_BASE_URL`.

## وثائق المشروع و HCI

- [ARCHITECTURE.md](./ARCHITECTURE.md) — البنية المعمارية وتدفق البيانات.
- [CHANGELOG.md](./CHANGELOG.md) — سجل التغييرات حسب المراحل.
- [docs/hci/01-personas.md](./docs/hci/01-personas.md) — الشخصيات واحتياجات المستخدمين.
- [docs/hci/02-journeys-task-flows.md](./docs/hci/02-journeys-task-flows.md) — خرائط الرحلات وتدفقات المهام.
- [docs/hci/03-information-architecture.md](./docs/hci/03-information-architecture.md) — معمارية المعلومات والتنقل والبحث والفلاتر.
- [docs/hci/04-wireframes.md](./docs/hci/04-wireframes.md) — النماذج الأولية منخفضة الدقة (Mobile-First RTL).
- [docs/hci/05-heuristic-evaluation.md](./docs/hci/05-heuristic-evaluation.md) — التقييم الاستدلالي (مبادئ نيلسن الـ 10 والإصلاحات).
- [docs/hci/06-usability-test-plan.md](./docs/hci/06-usability-test-plan.md) — حزمة اختبار قابلية الاستخدام (المهام، استبيان SUS، قالب النتائج).
- [docs/hci/07-accessibility-wcag22.md](./docs/hci/07-accessibility-wcag22.md) — قائمة تدقيق الوصولية WCAG 2.2 AA.
- [docs/hci/08-design-system.md](./docs/hci/08-design-system.md) — نظام التصميم (الألوان، الخطوط، المكونات، الحالات).
- [docs/hci/09-error-prevention-feedback.md](./docs/hci/09-error-prevention-feedback.md) — قواعد منع الأخطاء والتغذية الراجعة.

## استكشاف الأخطاء الشائعة

- **لا تظهر الخطوط العربية (IBM Plex Sans Arabic / Amiri)**: يحتاج تحميلها من Google Fonts اتصالاً بالإنترنت؛ في حال عدم الاتصال يسقط المتصفح تلقائياً إلى خطوط النظام.
- **مشكلة في التبعيات**: تأكد من التشغيل داخل مجلد `frontend/` وعدم تعديل الإصدارات المثبّتة في `package.json`.
