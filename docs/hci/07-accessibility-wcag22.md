# 07 — قائمة تدقيق إتاحة الوصول (WCAG 2.2 Level AA) — فنتازيا ستور

> **الغرض:** توثيق امتثال متجر «فنتازيا ستور» (Fantasia Store) لمعايير إتاحة الوصول للويب **WCAG 2.2 المستوى AA** وفق المبادئ الأربعة (**POUR**: قابل للإدراك، قابل للتشغيل، قابل للفهم، متين)، مع ربط كل معيار بملفه الفعلي في `frontend/src` وتحديد حالته بدقة.

---

## دليل حالات التدقيق
- **متحقق:** تم التحقق منه مباشرة في الشيفرة المصدرية والرموز التصميمية.
- **تم الإصلاح في المرحلة 4:** تم استكماله أو تحسينه ضمن إصلاحات المرحلة الرابعة (Phase 4).
- **يتطلب فحصاً يدوياً بقارئ شاشة:** البنية الدلالية موجودة، ويُوصى بتأكيد النطق الفعلي عبر NVDA / VoiceOver.

---

## 1. قابل للإدراك (Perceivable)

| المعيار (WCAG 2.2) | البند والتفاصيل الفنية في فنتازيا ستور | الحالة | المرجع في الشيفرة |
|---|---|---|---|
| **1.4.3** تباين الألوان (الحد الأدنى) | النص الأساسي `--color-text` (`#1f1a20`) على الخلفية البيضاء (`#ffffff`) والعاجية (`#faf7f2`) يحقق تبايناً ≈ **14.5:1** (أعلى بكثير من 4.5:1). | متحقق | [tokens.css](file:///D:/fantasia-store/frontend/src/styles/tokens.css#L15-L24) |
| **1.4.3** تباين النص الثانوي | النص الثانوي `--color-text-muted` (`#5b525c`) على الأبيض يحقق تبايناً ≈ **7.1:1** (يتجاوز حد AA البالغ 4.5:1). | متحقق | [tokens.css](file:///D:/fantasia-store/frontend/src/styles/tokens.css#L23) |
| **1.4.3** تباين الألوان الأساسية والتمييز | اللون الأساسي `--color-primary` (`#3d2b3d`) مع النص الأبيض (`#ffffff`) يحقق > **11:1**، واللون الذهبي المغمّق `--color-accent` (`#8f6b2e`) مضبوط لتحقيق تباين AA للنصوص الكبيرة وعناصر الواجهة (≥ 3:1). | متحقق | [tokens.css](file:///D:/fantasia-store/frontend/src/styles/tokens.css#L8-L12) |
| **1.1.1** بدائل نصية (Non-text Content) | جميع صور المنتجات والبانرات تحمل وصفاً بديلاً `alt` ثنائي اللغة (`cover.alt[lang]`, `mainImg.alt[lang]`)، بينما الأيقونات الزخرفية والصور المصغّرة المكررة تستخدم `aria-hidden="true"` أو `alt=""`. | متحقق | [ProductCard.jsx](file:///D:/fantasia-store/frontend/src/components/common/ProductCard.jsx#L41-L48)، [ProductPage.jsx](file:///D:/fantasia-store/frontend/src/features/product/ProductPage.jsx#L132-L150) |
| **1.4.1** عدم الاعتماد على اللون وحده (Use of Color) | عينات الدرجات اللونية (Shade Swatches) في صفحة المنتج مقترنة دائماً باسم الدرجة النصي (`v.label[lang]`)، وشارات المخزون تستخدم نصاً صريحاً (`متوفر` / `متبقي X` / `نفد المخزون`) وليس اللون فقط. | تم الإصلاح في المرحلة 4 | [ProductPage.jsx](file:///D:/fantasia-store/frontend/src/features/product/ProductPage.jsx#L165-L217) |
| **1.4.10 / CLS** ثبات التخطيط وأبعاد الصور | تمرير `width` و`height` صريحين لجميع صور المنتجات في البطاقات وصفحة المنتج والسلة، مما يمنع قفز المحتوى (Layout Shift) أثناء التحميل الكسول (`loading="lazy"`). | متحقق | [ProductCard.jsx](file:///D:/fantasia-store/frontend/src/components/common/ProductCard.jsx#L41-L48)، [CartPage.jsx](file:///D:/fantasia-store/frontend/src/features/cart/CartPage.jsx#L112-L118) |
| **1.4.4** تغيير حجم النص (Resize Text) | استخدام وحدات نسبية `rem` (`html { font-size: 16px }`) وتدرج طباعي من `0.75rem` حتى `2rem` مع `line-height: 1.65` لتمكين التكبير حتى 200% دون تداخل. | متحقق | [tokens.css](file:///D:/fantasia-store/frontend/src/styles/tokens.css#L40-L46)، [global.css](file:///D:/fantasia-store/frontend/src/styles/global.css#L7-L16) |

---

## 2. قابل للتشغيل (Operable)

| المعيار (WCAG 2.2) | البند والتفاصيل الفنية في فنتازيا ستور | الحالة | المرجع في الشيفرة |
|---|---|---|---|
| **2.1.1** إتاحة لوحة المفاتيح (Keyboard) | جميع العناصر التفاعلية (أزرار، روابط، قوائم منسدلة، خيارات المتغيرات، فلاتر) مبنية بعناصر HTML أصلية (`<button>`, `<a>`, `<select>`, `<input>`) قابلة للتنقل عبر `Tab` و`Enter` و`Space`. | متحقق | [Header.jsx](file:///D:/fantasia-store/frontend/src/components/layout/Header.jsx#L41-L111)، [ProductPage.jsx](file:///D:/fantasia-store/frontend/src/features/product/ProductPage.jsx#L195-L235) |
| **2.4.1** تخطي الكتل (Bypass Blocks) | رابط «تخطي إلى المحتوى الرئيسي» (`.skip-link`) في أعلى `AppLayout` ينتقل مباشرة إلى `<main id="main-content" tabIndex={-1}>` ويظهر بوضوح عند التركيز. | متحقق | [AppLayout.jsx](file:///D:/fantasia-store/frontend/src/components/layout/AppLayout.jsx#L15-L20)، [global.css](file:///D:/fantasia-store/frontend/src/styles/global.css#L69-L83) |
| **2.4.7 / 2.4.11** مؤشر تركيز مرئي (Focus Visible) | حلقة تركيز عالية الوضوح عبر `:focus-visible` (`outline: 2px solid var(--color-accent)` + `outline-offset: 2px` + `box-shadow: var(--focus-ring)`). | متحقق | [global.css](file:///D:/fantasia-store/frontend/src/styles/global.css#L51-L55)، [tokens.css](file:///D:/fantasia-store/frontend/src/styles/tokens.css#L76) |
| **2.1.2** عدم وجود فخ لوحة مفاتيح (No Keyboard Trap) | دعم مفتاح `Escape` لإغلاق درج التنقل على الجوال (`Header`) ولوحة الفلاتر المنبثقة (`CatalogPage`) وحوارات التأكيد في الإدارة، مع إمكانية متابعة التنقل بحرية. | تم الإصلاح في المرحلة 4 | [Header.jsx](file:///D:/fantasia-store/frontend/src/components/layout/Header.jsx)، [CatalogPage.jsx](file:///D:/fantasia-store/frontend/src/features/catalog/CatalogPage.jsx) |
| **2.5.8** حجم الهدف اللمسي (Target Size Minimum) | الأزرار الرئيسية وأزرار الرأس والشريط السفلي للجوال (`MobileBottomNav`) مصممة بحد أدنى **44×44px** (يتجاوز الحد الأدنى في WCAG 2.2 البالغ 24×24px ويلبي توصيات اللمس المريح). | متحقق | [Button.module.css](file:///D:/fantasia-store/frontend/src/components/ui/Button.module.css)، [MobileBottomNav.module.css](file:///D:/fantasia-store/frontend/src/components/layout/MobileBottomNav.module.css) |
| **2.3.3** تقليل الحركة (Animation from Interactions) | قاعدة `@media (prefers-reduced-motion: reduce)` تعطل جميع التحولات والانتقالات (`0.01ms`) والتمرير السلس لمن يعانون من حساسية الحركة. | متحقق | [global.css](file:///D:/fantasia-store/frontend/src/styles/global.css#L92-L101) |
| **2.4.2** عنوان الصفحة (Page Titled) | تحديث `document.title` ديناميكياً في صفحات المنتجات وغيرها لعكس اسم المنتج واسم المتجر باللغة النشطة. | يتطلب فحصاً يدوياً بقارئ شاشة | [ProductPage.jsx](file:///D:/fantasia-store/frontend/src/features/product/ProductPage.jsx#L49) |

---

## 3. قابل للفهم (Understandable)

| المعيار (WCAG 2.2) | البند والتفاصيل الفنية في فنتازيا ستور | الحالة | المرجع في الشيفرة |
|---|---|---|---|
| **3.1.1** لغة الصفحة واتجاهها (Language of Page) | دالة `applyDocumentDirection` تزامن `document.documentElement.lang` (`ar`/`en`) و`dir` (`rtl`/`ltr`) فور التحميل وعند كل تبديل لغة (`languageChanged`). | متحقق | [i18n/index.js](file:///D:/fantasia-store/frontend/src/i18n/index.js#L21-L50) |
| **1.3.2 / RTL-LTR** خصائص CSS المنطقية | استخدام `margin-inline`, `padding-inline`, `margin-block`, `inset-inline-start` لضمان انعكاس بصري ومنطقي سليم دون تشويه ترتيب القراءة بين RTL وLTR. | متحقق | [global.css](file:///D:/fantasia-store/frontend/src/styles/global.css#L25-L90) |
| **3.3.2** التسميات الدائمة (Labels or Instructions) | جميع الحقول في `CheckoutPage` و`LoginPage` و`RegisterPage` و`OrderTrackPage` تستخدم `<label htmlFor={id}>` دائماً ولا تعتمد على `placeholder` وحده؛ وتستخدم `.sr-only` فقط للعناصر المدمجة مثل محدد العملة وكوبون السلة. | متحقق | [Input.jsx](file:///D:/fantasia-store/frontend/src/components/ui/Input.jsx#L13-L17)، [Header.jsx](file:///D:/fantasia-store/frontend/src/components/layout/Header.jsx#L61-L63) |
| **3.3.1 / 3.3.3** تحديد الأخطاء واقتراح التصحيح | عند فشل التحقق عبر Zod، يُضبط `aria-invalid="true"` ويرتبط الحقل برسالة الخطأ عبر `aria-describedby` مع `role="alert"` بلغة واضحة تقترح الصيغة الصحيحة (مثل طول الاسم أو رقم الجوال). | تم الإصلاح في المرحلة 4 | [Input.jsx](file:///D:/fantasia-store/frontend/src/components/ui/Input.jsx#L18-L34)، [CheckoutPage.jsx](file:///D:/fantasia-store/frontend/src/features/checkout/CheckoutPage.jsx#L26-L34) |
| **3.2.2** توقع تغير السياق (On Input) | اختيار المتغيرات أو الفلاتر لا ينقل المستخدم فجأة إلى صفحة أخرى؛ وإرسال النماذج يتم فقط عبر زر إرسال صريح. | متحقق | [CatalogPage.jsx](file:///D:/fantasia-store/frontend/src/features/catalog/CatalogPage.jsx#L67-L76) |

---

## 4. متين (Robust)

| المعيار (WCAG 2.2) | البند والتفاصيل الفنية في فنتازيا ستور | الحالة | المرجع في الشيفرة |
|---|---|---|---|
| **1.3.1 / 4.1.2** المعالم الدلالية (Semantic Landmarks) | هيكل صفحة سليم يضم `<header>`، `<nav aria-label="...">` (للتنقل الرئيسي وBreadcrumb)، `<main id="main-content">`, `<aside>` لملخص السلة، و`<footer>`. | متحقق | [AppLayout.jsx](file:///D:/fantasia-store/frontend/src/components/layout/AppLayout.jsx#L15-L27)، [Header.jsx](file:///D:/fantasia-store/frontend/src/components/layout/Header.jsx#L39-L114) |
| **4.1.3** رسائل الحالة (Status Messages) | إشعارات `ToastContainer` مغلّفة داخل `role="region" aria-live="polite"` مع `role="status"` لكل إشعار، وهياكل التحميل `PageSkeleton` تحمل `role="status" aria-live="polite"`. | متحقق | [ToastContainer.jsx](file:///D:/fantasia-store/frontend/src/components/ui/ToastContainer.jsx#L13-L16)، [Skeleton.jsx](file:///D:/fantasia-store/frontend/src/components/ui/Skeleton.jsx#L15) |
| **4.1.2** الاسم والدور والقيمة لمحدد المتغيرات | محدد الأحجام والدرجات في صفحة المنتج يستخدم `role="radiogroup"` مع `aria-label` وأزرار `role="radio"` مع `aria-checked={isSelected}`، وأزرار المفضلة تستخدم `aria-pressed={isWished}`. | متحقق | [ProductPage.jsx](file:///D:/fantasia-store/frontend/src/features/product/ProductPage.jsx#L195-L235) |
| **4.1.2** قراءة قارئ الشاشة للعربية والإنجليزية | التحقق من قراءة `aria-live` للكوبون وتحديثات الكمية في السلة وتغييرات `radiogroup` باستخدام NVDA (Windows) وVoiceOver (macOS/iOS) في كلا الاتجاهين RTL/LTR. | يتطلب فحصاً يدوياً بقارئ شاشة | [CartPage.jsx](file:///D:/fantasia-store/frontend/src/features/cart/CartPage.jsx#L132-L214)، [ToastContainer.jsx](file:///D:/fantasia-store/frontend/src/components/ui/ToastContainer.jsx) |

---

## 5. خطة التحقق اليدوي الموصى بها قبل التسليم النهائي

1. **اختبار لوحة المفاتيح فقط (Keyboard-Only Sweep):** إتمام المسار من `/` ← تخطي للمحتوى ← فتح منتج ← اختيار متغير ← إضافة للسلة ← إتمام الدفع دون لمس الفأرة.
2. **اختبار قارئ الشاشة (NVDA / VoiceOver):** التأكد من نطق رسائل `role="alert"` عند ترك حقول العنوان فارغة، ونطق `role="status"` عند إضافة منتج للسلة.
3. **اختبار التكبير 200% و`prefers-reduced-motion`:** التأكد من عدم ظهور تمرير أفقي على عرض 375px أو عند تكبير النص في المتصفح.
