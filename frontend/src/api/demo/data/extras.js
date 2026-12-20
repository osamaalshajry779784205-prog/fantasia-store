/**
 * Sample reviews and coupons aligned with products.json (YER pricing).
 */
export const reviews = [
  { id: 'r1', productId: 'p1', author: 'نورة ع.', rating: 5, title: { ar: 'عطر فخم وثابت', en: 'Luxurious & long-lasting' }, body: { ar: 'ديور هوم بارفان رائع وثباته ممتاز جداً.', en: 'Dior Homme Parfum smells amazing with excellent longevity.' }, verified: true, createdAt: '2026-12-10' },
  { id: 'r2', productId: 'p5', author: 'ريم خ.', rating: 5, title: { ar: 'تنظيف لطيف للبشرة', en: 'Gentle deep cleansing' }, body: { ar: 'رغوة SKIN1004 لطيفة جداً ولا تسبب جفافاً.', en: 'SKIN1004 foam cleans gently without drying.' }, verified: true, createdAt: '2026-12-12' },
  { id: 'r3', productId: 'p9', author: 'سارة ح.', rating: 5, title: { ar: 'لون مخملي رائع', en: 'Gorgeous velvet shade' }, body: { ar: 'ثبات ممتاز ومريح على الشفاه طوال اليوم.', en: 'Great staying power and comfortable all day.' }, verified: true, createdAt: '2026-12-15' },
];

export const coupons = [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrderMinor: 5000, active: true, label: { ar: 'خصم 10٪ للطلبات فوق 5,000 ر.ي', en: '10% off orders over 5,000 YER' } },
  { code: 'GIFT50', type: 'fixed', valueMinor: 2000, minOrderMinor: 15000, active: true, label: { ar: 'خصم 2,000 ر.ي للطلبات فوق 15,000 ر.ي', en: '2,000 YER off orders over 15,000 YER' } },
];
