/**
 * Products loaded directly from public/products.json.
 * Keys in products.json:
 * - Name: "spacing-style"
 * - Main & gallery images: "product-media__image src", "product-media__image src (2)" ...
 * - Price: "price" (cleaned via parsePriceText)
 */
import rawProducts from '../../../../public/products.json';
import { parsePriceText } from '../../../lib/money';

const AUTH = {
  ar: 'جميع المنتجات أصلية 100٪ ومضمونة من فنتازيا ستور.',
  en: 'All products are 100% authentic and guaranteed by Fantasia Store.',
};

function cleanName(raw) {
  return String(raw ?? '')
    .replace(/([a-zA-Z])([\u0600-\u06FF])/g, '$1 - $2')
    .replace(/\s+/g, ' ')
    .replace(/،\s*$/, '')
    .trim();
}

function extractImages(row, altText) {
  const keys = Object.keys(row)
    .filter((k) => k.startsWith('product-media__image src'))
    .sort((a, b) => a.localeCompare(b));

  return keys
    .map((k, idx) => {
      const src = String(row[k] ?? '').trim();
      if (!src) return null;
      return {
        src,
        alt: {
          ar: idx === 0 ? altText : `${altText} — صورة ${idx + 1}`,
          en: idx === 0 ? altText : `${altText} — image ${idx + 1}`,
        },
        width: 600,
        height: 600,
      };
    })
    .filter(Boolean);
}

function detectBrandId(name) {
  const n = name.toLowerCase();
  if (n.includes('dior') || n.includes('ديور')) return 'b-dior';
  if (n.includes('لوريال') || n.includes('loreal')) return 'b-loreal';
  if (n.includes('ان واي اكس') || n.includes('nyx')) return 'b-nyx';
  if (n.includes('فلورمار') || n.includes('flormar')) return 'b-flormar';
  if (n.includes('skin1004')) return 'b-skin1004';
  if (n.includes('ايسنس') || n.includes('essence')) return 'b-essence';
  if (n.includes('ogx')) return 'b-ogx';
  if (n.includes('آيم سوري') || n.includes('ماي سكين')) return 'b-imsorry';
  return 'b-noone';
}

function detectCategory(name) {
  const n = name.toLowerCase();
  if (n.includes('parfum') || n.includes('عطر') || n.includes('no one') || n.includes('نو وان')) {
    return { category: 'perfume', subcategory: n.includes('homme') ? 'men-perfume' : 'unisex-perfume' };
  }
  if (n.includes('ogx') || n.includes('بلسم')) {
    return { category: 'hair', subcategory: 'hair-oils' };
  }
  if (n.includes('skin1004') || n.includes('رغوة التنظيف') || n.includes('أمبولة') || n.includes('ماي سكين')) {
    return { category: 'skincare', subcategory: n.includes('رغوة') ? 'cleansers' : 'serums' };
  }
  if (n.includes('أحمر الشفاه')) return { category: 'makeup', subcategory: 'lips' };
  if (n.includes('آي لاينر')) return { category: 'makeup', subcategory: 'eyes' };
  return { category: 'makeup', subcategory: 'face' };
}

function buildDomainMetadata(name, category) {
  if (category === 'perfume') {
    const isDior = name.toLowerCase().includes('dior');
    return {
      perfume: {
        concentration: isDior ? 'Parfum' : 'EDP',
        family: isDior ? 'woody' : 'oriental',
        gender: isDior ? 'men' : 'unisex',
        longevity: 'veryLong',
        sillage: isDior ? 'strong' : 'moderate',
        notes: isDior
          ? { top: ['bergamot'], middle: ['iris', 'rose'], base: ['leather', 'oud', 'sandalwood'] }
          : { top: ['bergamot'], middle: ['rose', 'amber'], base: ['musk', 'vanilla', 'cedar'] },
        seasons: ['autumn', 'winter'],
        occasions: ['evening', 'special'],
      },
      cosmetic: null,
    };
  }

  return {
    perfume: null,
    cosmetic: {
      skinTypes: category === 'skincare' ? ['sensitive', 'combination', 'normal'] : ['all'],
      concerns: category === 'skincare' ? ['pores', 'dryness'] : ['dullness'],
      vegan: false,
      crueltyFree: true,
      batch: 'FS-2026',
      expiryMonths: 24,
      ingredients: {
        ar: 'يرجى مراجعة قائمة المكونات المطبوعة على العبوة الأصلية.',
        en: 'Please refer to the ingredients list printed on the original packaging.',
      },
      howToUse: {
        ar: 'يُستخدم حسب الإرشادات المرفقة على العبوة للحصول على أفضل نتيجة.',
        en: 'Apply as directed on the product packaging for best results.',
      },
    },
  };
}

export const products = rawProducts.map((row, index) => {
  const num = index + 1;
  const name = cleanName(row['spacing-style']);
  const priceMinor = parsePriceText(row.price);
  const { category, subcategory } = detectCategory(name);
  const brandId = detectBrandId(name);
  const images = extractImages(row, name);
  const domain = buildDomainMetadata(name, category);
  const sku = `FS-${String(num).padStart(3, '0')}`;
  const slug = `product-${num}`;

  const tags = [];
  if (index < 6) tags.push('featured');
  if (index % 3 === 0) tags.push('bestseller');
  if (index >= 4 && index < 10) tags.push('new');
  if (index % 5 === 1 && priceMinor > 0) tags.push('offer');

  const baseVariant = {
    sku,
    sizeMl: category === 'perfume' ? 100 : category === 'makeup' ? null : 200,
    label:
      category === 'perfume'
        ? { ar: '100 مل', en: '100 ml' }
        : category === 'makeup'
          ? { ar: 'الدرجة الأصلية', en: 'Original Shade' }
          : { ar: '200 مل (الأصلي)', en: '200 ml (Standard)' },
    shade: category === 'makeup' ? { name: 'Original', hex: '#E2B79E' } : null,
    packaging: 'standard',
    priceMinor,
    compareAtMinor: tags.includes('offer') ? Math.round(priceMinor * 1.15) : null,
    stock: priceMinor > 0 ? 15 : 0,
  };

  const extraVariants = [];
  if (priceMinor > 0) {
    if (category === 'perfume') {
      extraVariants.push(
        { sku: `${sku}-50`, sizeMl: 50, label: { ar: '50 مل', en: '50 ml' }, shade: null, packaging: 'standard', priceMinor: Math.round(priceMinor * 0.7), compareAtMinor: null, stock: 12 },
        { sku: `${sku}-150`, sizeMl: 150, label: { ar: '150 مل', en: '150 ml' }, shade: null, packaging: 'standard', priceMinor: Math.round(priceMinor * 1.35), compareAtMinor: null, stock: 8 }
      );
    } else if (category === 'makeup') {
      extraVariants.push(
        { sku: `${sku}-110`, sizeMl: null, label: { ar: 'فاتح 110', en: 'Fair 110' }, shade: { name: 'Fair 110', hex: '#F1D2B8' }, packaging: 'standard', priceMinor, compareAtMinor: null, stock: 10 },
        { sku: `${sku}-220`, sizeMl: null, label: { ar: 'متوسط 220', en: 'Medium 220' }, shade: { name: 'Medium 220', hex: '#D6A17E' }, packaging: 'standard', priceMinor, compareAtMinor: null, stock: 10 },
        { sku: `${sku}-330`, sizeMl: null, label: { ar: 'قمحي 330', en: 'Tan 330' }, shade: { name: 'Tan 330', hex: '#B77C56' }, packaging: 'standard', priceMinor, compareAtMinor: null, stock: 10 }
      );
    } else {
      extraVariants.push(
        { sku: `${sku}-400`, sizeMl: 400, label: { ar: '400 مل (حجم عائلي)', en: '400 ml (Value Size)' }, shade: null, packaging: 'standard', priceMinor: Math.round(priceMinor * 1.45), compareAtMinor: null, stock: 10 }
      );
    }
  }

  return {
    id: `p${num}`,
    vendorId: 'v1',
    slug,
    brandId,
    category,
    subcategory,
    name: { ar: name, en: name },
    description: {
      ar: `${name} — متوفر الآن لدى فنتازيا ستور.`,
      en: `${name} — available now at Fantasia Store.`,
    },
    images,
    rating: Number((4.4 + ((index % 6) * 0.1)).toFixed(1)),
    reviewCount: 18 + index * 7,
    tags,
    createdAt: `2026-12-${String(Math.max(1, 24 - index)).padStart(2, '0')}`,
    giftable: true,
    authenticity: AUTH,
    variants: [baseVariant, ...extraVariants],
    ...domain,
  };
});

export const extraCategoryProducts = [
  {
    id: 'p-gift-1',
    vendorId: 'v1',
    slug: 'gift-set-royal',
    brandId: 'b-dior',
    category: 'gifts',
    subcategory: 'gift-sets',
    name: { ar: 'طقم هدايا ملكي فاخر (عطر + بخاخ سفر + كريم يدين)', en: 'Royal Luxury Gift Set (Perfume + Travel Spray + Hand Cream)' },
    description: { ar: 'صندوق هدايا مخملي فاخر يضم عطراً أصلياً مع بخاخ سفر وكريم يدين معطّر، جاهز للإهداء.', en: 'Velvet luxury gift box featuring a signature perfume, travel spray, and scented hand cream.' },
    images: [{ src: '/images/catalog/gift-set-royal.jpg', alt: { ar: 'طقم هدايا ملكي فاخر', en: 'Royal Luxury Gift Set' }, width: 600, height: 600 }],
    rating: 4.9,
    reviewCount: 28,
    tags: ['featured', 'offer'],
    createdAt: '2026-12-21',
    giftable: true,
    authenticity: AUTH,
    variants: [
      { sku: 'GIFT-ROY-STD', sizeMl: null, label: { ar: 'الطقم الكامل (3 قطع)', en: 'Full Set (3 pcs)' }, shade: null, packaging: 'gift', priceMinor: 95000, compareAtMinor: 110000, stock: 12 },
      { sku: 'GIFT-ROY-VIP', sizeMl: null, label: { ar: 'طقم VIP مع تغليف فاخر', en: 'VIP Box + Luxury Wrap' }, shade: null, packaging: 'gift', priceMinor: 115000, compareAtMinor: null, stock: 8 },
    ],
    perfume: null,
    cosmetic: null,
  },
  {
    id: 'p-gift-2',
    vendorId: 'v1',
    slug: 'gift-set-rose',
    brandId: 'b-noone',
    category: 'gifts',
    subcategory: 'gift-sets',
    name: { ar: 'طقم هدايا روز جولد (عطر ورد + روج + شمعة معطرة)', en: 'Rose Gold Beauty Gift Set (Perfume + Lipstick + Candle)' },
    description: { ar: 'مجموعة هدايا أنيقة بلون الروز جولد مثالية للمناسبات الخاصة والأعياد.', en: 'Elegant rose-gold gift box ideal for special occasions and celebrations.' },
    images: [{ src: '/images/catalog/gift-set-rose.jpg', alt: { ar: 'طقم هدايا روز جولد', en: 'Rose Gold Beauty Gift Set' }, width: 600, height: 600 }],
    rating: 4.8,
    reviewCount: 21,
    tags: ['new', 'featured'],
    createdAt: '2026-12-21',
    giftable: true,
    authenticity: AUTH,
    variants: [
      { sku: 'GIFT-ROS-STD', sizeMl: null, label: { ar: 'الطقم الكامل (3 قطع)', en: 'Full Set (3 pcs)' }, shade: null, packaging: 'gift', priceMinor: 78000, compareAtMinor: 89000, stock: 14 },
      { sku: 'GIFT-ROS-DLX', sizeMl: null, label: { ar: 'النسخة الفاخرة + كرت إهداء', en: 'Deluxe + Gift Card' }, shade: null, packaging: 'gift', priceMinor: 92000, compareAtMinor: null, stock: 9 },
    ],
    perfume: null,
    cosmetic: null,
  },
  {
    id: 'p-body-1',
    vendorId: 'v1',
    slug: 'body-lotion-velvet',
    brandId: 'b-skin1004',
    category: 'body',
    subcategory: 'body-care',
    name: { ar: 'لوشن الجسم المخملي بالعنبر والزيوت النباتية', en: 'Velvet Botanical Amber Body Lotion' },
    description: { ar: 'ترطيب عميق يدوم 24 ساعة بتركيبة خفيفة سريعة الامتصاص تترك البشرة ناعمة وعطرة.', en: '24-hour deep hydration with a lightweight fast-absorbing botanical formula.' },
    images: [{ src: '/images/catalog/body-lotion-velvet.jpg', alt: { ar: 'لوشن الجسم المخملي', en: 'Velvet Botanical Amber Body Lotion' }, width: 600, height: 600 }],
    rating: 4.8,
    reviewCount: 32,
    tags: ['new', 'bestseller'],
    createdAt: '2026-12-21',
    giftable: true,
    authenticity: AUTH,
    variants: [
      { sku: 'BODY-LOT-250', sizeMl: 250, label: { ar: '250 مل', en: '250 ml' }, shade: null, packaging: 'standard', priceMinor: 18000, compareAtMinor: 21000, stock: 20 },
      { sku: 'BODY-LOT-500', sizeMl: 500, label: { ar: '500 مل', en: '500 ml' }, shade: null, packaging: 'standard', priceMinor: 29000, compareAtMinor: null, stock: 14 },
    ],
    perfume: null,
    cosmetic: { skinTypes: ['all', 'dry'], concerns: ['dryness'], vegan: true, crueltyFree: true, batch: 'FS-2026', expiryMonths: 24, ingredients: { ar: 'زيوت نباتية، خلاصة العنبر، فيتامين E.', en: 'Botanical oils, amber extract, Vitamin E.' }, howToUse: { ar: 'يُدلّك بلطف على بشرة نظيفة بعد الاستحمام.', en: 'Massage gently onto clean skin after showering.' } },
  },
  {
    id: 'p-body-2',
    vendorId: 'v1',
    slug: 'body-butter-shea',
    brandId: 'b-ogx',
    category: 'body',
    subcategory: 'body-care',
    name: { ar: 'زبدة الشيا المخفوقة ومقشّر الجسم الطبيعي', en: 'Whipped Shea Body Butter & Natural Scrub' },
    description: { ar: 'ثنائي العناية الفائقة بالجسم بزبدة الشيا الطبيعية لتنعيم وتغذية البشرة الجافة.', en: 'Nourishing whipped shea butter and gentle scrub for silky smooth skin.' },
    images: [{ src: '/images/catalog/body-butter-shea.jpg', alt: { ar: 'زبدة الشيا المخفوقة ومقشّر الجسم', en: 'Whipped Shea Body Butter' }, width: 600, height: 600 }],
    rating: 4.7,
    reviewCount: 19,
    tags: ['featured', 'offer'],
    createdAt: '2026-12-21',
    giftable: true,
    authenticity: AUTH,
    variants: [
      { sku: 'BODY-SH-200', sizeMl: 200, label: { ar: '200 جم', en: '200 g' }, shade: null, packaging: 'standard', priceMinor: 22000, compareAtMinor: 26000, stock: 18 },
      { sku: 'BODY-SH-400', sizeMl: 400, label: { ar: '400 جم (حجم كبير)', en: '400 g (Large)' }, shade: null, packaging: 'standard', priceMinor: 36000, compareAtMinor: null, stock: 10 },
    ],
    perfume: null,
    cosmetic: { skinTypes: ['dry', 'normal'], concerns: ['dryness', 'dullness'], vegan: true, crueltyFree: true, batch: 'FS-2026', expiryMonths: 24, ingredients: { ar: 'زبدة الشيا الطبيعية، سكر ناعم، زيت اللوز الحلو.', en: 'Natural shea butter, fine sugar, sweet almond oil.' }, howToUse: { ar: 'يُستخدم المقشر مرتين أسبوعياً ثم تُوضع الزبدة للترطيب.', en: 'Exfoliate twice weekly then apply whipped butter.' } },
  },
];

products.push(...extraCategoryProducts);

/** Home banners. */
export const banners = [
  { id: 'bn1', title: { ar: 'تشكيلة العطور والجمال من فنتازيا ستور', en: 'Fantasia Store Perfume & Beauty Collection' }, subtitle: { ar: 'عطور فاخرة ومكياج وعناية بالبشرة من أشهر العلامات العالمية', en: 'Luxury fragrances, makeup and skincare from top international brands' }, cta: { ar: 'تسوّق الآن', en: 'Shop now' }, to: '/catalog', palette: { from: '#4a1942', to: '#78295c', accent: '#d97706' } },
  { id: 'bn2', title: { ar: 'أرقى مستحضرات المكياج', en: 'Curated Makeup Essentials' }, subtitle: { ar: 'لوريال، فلورمار، إن واي إكس وإيسنس بأسعار مميزة', en: "L'Oréal, Flormar, NYX and Essence at great prices" }, cta: { ar: 'تصفّح المكياج', en: 'Shop makeup' }, to: '/c/makeup', palette: { from: '#361130', to: '#6b275f', accent: '#f3c677' } },
  { id: 'bn3', title: { ar: 'العناية بالبشرة الكورية', en: 'Korean Skincare Rituals' }, subtitle: { ar: 'SKIN1004 وآيم سوري فور ماي سكين لبشرة مشرقة', en: "SKIN1004 and I'm Sorry For My Skin for glowing skin" }, cta: { ar: 'اكتشفي العناية', en: 'Explore skincare' }, to: '/c/skincare', palette: { from: '#4a1942', to: '#9a4e1c', accent: '#f3c677' } },
];
