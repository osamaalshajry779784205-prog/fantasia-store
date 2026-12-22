/**
 * Sample reviews and coupons aligned with products.json (YER pricing).
 */
export const reviews = [
  { id: 'r1', productId: 'p1', author: 'نورة ع.', rating: 5, title: { ar: 'عطر فخم وثابت', en: 'Luxurious & long-lasting' }, body: { ar: 'ديور هوم بارفان رائع وثباته ممتاز جداً.', en: 'Dior Homme Parfum smells amazing with excellent longevity.' }, verified: true, createdAt: '2026-12-10' },
  { id: 'r2', productId: 'p5', author: 'ريم خ.', rating: 5, title: { ar: 'تنظيف لطيف للبشرة', en: 'Gentle deep cleansing' }, body: { ar: 'رغوة SKIN1004 لطيفة جداً ولا تسبب جفافاً.', en: 'SKIN1004 foam cleans gently without drying.' }, verified: true, createdAt: '2026-12-12' },
  { id: 'r3', productId: 'p9', author: 'سارة ح.', rating: 5, title: { ar: 'لون مخملي رائع', en: 'Gorgeous velvet shade' }, body: { ar: 'ثبات ممتاز ومريح على الشفاه طوال اليوم.', en: 'Great staying power and comfortable all day.' }, verified: true, createdAt: '2026-12-15' },
  { id: 'r4', productId: 'p2', author: 'مها س.', rating: 5, title: { ar: 'تغطية طبيعية ومثالية', en: 'Natural flawless coverage' }, body: { ar: 'خفيف على البشرة ولا يتكتل، أنصح به بشدة.', en: 'Lightweight on skin with zero caking, highly recommended.' }, verified: true, createdAt: '2026-12-16' },
  { id: 'r5', productId: 'p3', author: 'أمل ع.', rating: 4, title: { ar: 'ثبات ممتاز طوال اليوم', en: 'Great all-day wear' }, body: { ar: 'جودة ممتازة وتوصيل سريع من فنتازيا ستور.', en: 'Excellent quality and fast delivery from Fantasia Store.' }, verified: true, createdAt: '2026-12-17' },
  { id: 'r6', productId: 'p4', author: 'ندى م.', rating: 5, title: { ar: 'منتج أصلي 100%', en: '100% authentic product' }, body: { ar: 'العبوة أصلية والنتيجة واضحة من أول استخدام.', en: 'Authentic packaging and visible results from first use.' }, verified: true, createdAt: '2026-12-18' },
];

export const coupons = [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrderMinor: 5000, active: true, label: { ar: 'خصم 10٪ للطلبات فوق 5,000 ر.ي', en: '10% off orders over 5,000 YER' } },
  { code: 'GIFT50', type: 'fixed', valueMinor: 2000, minOrderMinor: 15000, active: true, label: { ar: 'خصم 2,000 ر.ي للطلبات فوق 15,000 ر.ي', en: '2,000 YER off orders over 15,000 YER' } },
];
