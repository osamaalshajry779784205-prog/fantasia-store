# 09 — منع الأخطاء والتغذية الراجعة (Error Prevention & Feedback) — فنتازيا ستور

> **الغرض:** توثيق القواعد الهندسية وتجربة المستخدم المطبّقة في «فنتازيا ستور» (Fantasia Store) لمنع أخطاء الإدخال والعمليات التجارية والإجراءات التدميرية، وتحديد خريطة موحّدة للتغذية الراجعة البصرية والدلالية (ARIA) ومسارات التعافي (Recovery Paths).

---

## 1. قواعد التحقق من المدخلات (Input Validation Rules)

تعتمد جميع النماذج الحساسة على **React Hook Form + Zod** للتحقق الفوري والمضمّن (Inline Validation) مع عرض الأخطاء عبر مكوّن [Input.jsx](file:///D:/fantasia-store/frontend/src/components/ui/Input.jsx) بخصائص `aria-invalid` و`aria-describedby` و`role="alert"`:

| النموذج / الموضع | الحقل | قاعدة التحقق (Zod / HTML) | رسالة الخطأ والتوجيه | المرجع |
|---|---|---|---|---|
| **Checkout — العنوان** | الاسم الكامل (`fullName`) | نص مقلّم (`trim`) لا يقل عن **3 أحرف** | «الحد الأدنى 3 أحرف» مع إبقاء القيمة المدخلة للتعديل | [CheckoutPage.jsx](file:///D:/fantasia-store/frontend/src/features/checkout/CheckoutPage.jsx#L26-L34) |
| **Checkout — العنوان** | رقم الجوال (`phone`) | نمط `/^[0-9+\-\s]{9,14}$/` (9–14 خانة رقمية مع `+`/`-`/مسافات) | «يرجى إدخال رقم جوال صحيح» | [CheckoutPage.jsx](file:///D:/fantasia-store/frontend/src/features/checkout/CheckoutPage.jsx#L29) |
| **Checkout — العنوان** | المدينة والحي (`city`, `district`) | نص مقلّم لا يقل عن **حرفين** | «هذا الحقل مطلوب» | [CheckoutPage.jsx](file:///D:/fantasia-store/frontend/src/features/checkout/CheckoutPage.jsx#L30-L31) |
| **Checkout — العنوان** | الشارع (`street`) | نص مقلّم لا يقل عن **4 أحرف** | «الحد الأدنى 4 أحرف» | [CheckoutPage.jsx](file:///D:/fantasia-store/frontend/src/features/checkout/CheckoutPage.jsx#L32) |
| **الحساب (Login / Register)** | البريد الإلكتروني وكلمة المرور | صيغة بريد صالحة (`z.string().email()`) وكلمة مرور بطول أدنى محدد | رسالة مضمّنة أسفل الحقل دون مسح البريد المدخل | [LoginPage.jsx](file:///D:/fantasia-store/frontend/src/features/account/LoginPage.jsx)، [RegisterPage.jsx](file:///D:/fantasia-store/frontend/src/features/account/RegisterPage.jsx) |
| **السلة — خيارات الهدية** | رسالة الهدية (`giftMessage`) | حد أقصى صلب **`maxLength={200}`** حرفاً لمنع قص الرسالة عند الطباعة | منع تجاوز 200 حرف تلقائياً مع الحفاظ على النص | [CartPage.jsx](file:///D:/fantasia-store/frontend/src/features/cart/CartPage.jsx#L180-L186) |
| **السلة — الكوبون** | رمز الكوبون (`codeInput`) | تحقق غير متزامن عبر `apiClient.validateCoupon(code, subtotalMinor)` | التمييز بين «كود غير صالح» و«الحد الأدنى للطلب غير محقق» (`MIN_ORDER_NOT_MET`) | [CartPage.jsx](file:///D:/fantasia-store/frontend/src/features/cart/CartPage.jsx#L82-L101) |

---

## 2. منع أخطاء المخزون والمعاملات (Transactional & Stock Error Prevention)

لمنع طلب كميات غير متوفرة أو إنشاء طلبات مكررة أو تلاعب بالأسعار، تطبق السلسلة التالية:

```mermaid
flowchart LR
  A["صفحة المنتج: فحص stock > 0"] --> B["السلة: سقف زر + عند variant.stock"]
  B --> C["Checkout: مفتاح Idempotency فريد"]
  C --> D["Phase 5 (Laravel 12): تحقق خادمي ذري للسعر والمخزون"]
```

1. **تعطيل الإضافة عند نفاد المخزون (Out-of-Stock Guard):** في [ProductPage.jsx](file:///D:/fantasia-store/frontend/src/features/product/ProductPage.jsx#L224-L231)، يُعطّل زر «أضف للسلة» (`disabled={variant.stock <= 0}`) ويتغير نصه إلى «نفد المخزون»، كما يمنع `handleAddToCart` الإضافة برمجياً.
2. **سقف الكمية حسب مخزون المتغير (Stock Cap on `+`):** في [CartPage.jsx](file:///D:/fantasia-store/frontend/src/features/cart/CartPage.jsx#L145-L153)، يُعطّل زر الزيادة `+` فور وصول الكمية إلى مخزون المتغير (`disabled={item.quantity >= variant.stock}`)، كما يقيّد `cartStore` الكمية عند الإضافة.
3. **مفتاح منع التكرار (Idempotency Key):** يولّد [CheckoutPage.jsx](file:///D:/fantasia-store/frontend/src/features/checkout/CheckoutPage.jsx#L22-L52) مفتاحاً فريداً (`idempotencyKeyRef`) لكل محاولة إتمام طلب لمنع إنشاء طلبين مكررين عند النقر المزدوج أو بطء الشبكة.
4. **سلطة الخادم في المرحلة الخامسة (Server-Side Authority — Phase 5):** في المراحل 1–4 تُحسب الإجماليات محلياً للعرض التجريبي؛ أما في Phase 5 (Laravel 12) فيُعاد احتساب الأسعار والخصم والشحن والتحقق من المخزون وخصمه داخل معاملة قاعدة بيانات ذرية (`DB::transaction` + `lockForUpdate`)، ويُعامل أي إجمالي قادم من الواجهة كقيمة للعرض فقط.

---

## 3. تأكيد الإجراءات التدميرية (Destructive Action Confirmations)

تُطبّق قاعدة **«تأكيد قبل الإجراء غير القابل للتراجع»** في المواضع التالية:

| الإجراء | الموضع | مستوى الخطورة | آلية الحماية المطبّقة |
|---|---|---|---|
| **إلغاء طلب عميل** | لوحة الإدارة (`Admin`) | عالٍ | حوار تأكيد صريح يعرض رقم الطلب قبل تغيير حالته إلى `cancelled` + تسجيل العملية في `auditLog` (`adminStore.js`). |
| **تعطيل كوبون خصم نشط** | لوحة الإدارة (`Admin`) | متوسط–عالٍ | حوار تأكيد قبل تنفيذ `toggleCoupon` لتفادي تعطيل حملة نشطة بالخطأ + تسجيل في `auditLog`. |
| **حذف عنوان شحن محفوظ** | حساب المستخدم (`AccountPage`) | متوسط | تأكيد قبل إزالة العنوان من قائمة العناوين المحفوظة مع إشعار واضح بعد الإزالة. |
| **إزالة عنصر / تفريغ السلة** | السلة (`CartPage`) | منخفض–متوسط | زر إزالة واضح لكل منتج مع تحديث فوري للإجمالي، وظهور حالة سلة فارغة بزر «متابعة التسوق» عند التفريغ الكامل. |

---

## 4. خريطة التغذية الراجعة ومسارات التعافي (Feedback Mapping Table)

| الحالة / الإجراء | الفئة | التغذية الراجعة البصرية (Visual Feedback) | إعلان الإتاحة (ARIA / Screen Reader) | مسار التعافي (Recovery Path) |
|---|---|---|---|---|
| **تحميل صفحة أو كتالوج** | `Loading` | عرض `PageSkeleton` يحاكي هيكل الصفحة (`Skeleton.jsx`) بدلاً من شاشة بيضاء فارغة | `role="status"` + `aria-live="polite"` على حاوية الـ Skeleton | تحميل تلقائي؛ وفي حال الفشل يتحول لحالة Error مع زر إعادة المحاولة |
| **سلة فارغة / لا توجد نتائج بحث أو فلاتر** | `Empty` | بطاقة `StateBox` بعنوان ووصف واضحين | عنوان دلالي واضح داخل `<main>` | زر «متابعة التسوق» في السلة، أو زر «مسح جميع الفلاتر» في الكتالوج |
| **خطأ تحقق في نموذج (Checkout / Auth)** | `Error` | إطار أحمر (`--color-danger: #a62639`) + رسالة أسفل الحقل مباشرة | `aria-invalid="true"` + `aria-describedby` + `role="alert"` | إبقاء القيم المدخلة والتركيز على تصحيح الحقل دون إعادة تعبئة النموذج |
| **كوبون غير صالح أو أقل من الحد الأدنى** | `Error` | رسالة نصية حمراء أسفل حقل الكوبون (`CartPage.jsx`) | `<p role="alert">` يوضح السبب والمبلغ الأدنى بالعملة الحالية | إمكانية إدخال كود آخر فوراً أو إكمال التسوق لبلوغ الحد الأدنى |
| **طلب غير موجود في التتبع (`/track`)** | `Error` | رسالة واضحة «لم يتم العثور على الطلب» أسفل حقل البحث | `<p role="alert">` | إبقاء رقم الطلب في الحقل لتصحيحه مع تلميح الصيغة (`FS-2026-1001`) |
| **صفحة غير موجودة (`404`) أو غير مصرح بها (`403`)** | `Error` | مكون `StateBox` برمز الحالة (`404`/`403`) وشرح مقتضب | عنوان رئيسي واضح داخل `<main>` | أزرار انتقال مباشرة للرئيسية أو الكتالوج أو تسجيل الدخول |
| **مخزون منخفض (`≤ 5`) أو وضع العرض (`DEMO`)** | `Warning` | شارة `Badge tone="warning"` (`--color-warning: #8a5600`) أو شريط `DemoBanner` | نص صريح داخل الشارة + `role="note"` على `DemoBanner` | تنبيه المستخدم مبكراً قبل محاولة طلب كمية زائدة أو افتراض حفظ خادمي |
| **إضافة للسلة / المفضلة / تطبيق كوبون** | `Success` | إشعار `ToastContainer` أخضر/معلوماتي + تحديث فوري لعدّاد السلة والمفضلة في `Header` | `role="region" aria-live="polite"` + `role="status"` مع زر إغلاق `aria-label` | يختفي تلقائياً أو بالإغلاق اليدوي، مع إمكانية فتح السلة مباشرة من الرأس |
| **تأكيد الطلب بنجاح (`Checkout`)** | `Success` | الانتقال إلى `/order/:id/confirmation` برقم الطلب وملخص العناصر وتفريغ السلة | عنوان تأكيد واضح داخل `<main>` | زر «تتبع الطلب» وزر «متابعة التسوق» |

---

## 5. الخلاصة

تضمن هذه القواعد تغطية دورة الخطأ الكاملة: **المنع المسبق** (التعطيل، السقوف، التأكيدات، Idempotency)، ثم **التشخيص الفوري المتاح** (Zod + `role="alert"` + `aria-live`)، وأخيراً **التعافي السلس** دون فقدان بيانات المستخدم أو تركه في طريق مسدود.
