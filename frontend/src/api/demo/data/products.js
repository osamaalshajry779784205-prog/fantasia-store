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
    variants: [
      {
        sku,
        sizeMl: category === 'perfume' ? 100 : null,
        label: { ar: 'العبوة الأصلية', en: 'Standard' },
        shade: null,
        packaging: 'standard',
        priceMinor,
        compareAtMinor: tags.includes('offer') ? Math.round(priceMinor * 1.15) : null,
        stock: priceMinor > 0 ? 15 : 0,
      },
    ],
    ...domain,
  };
});

/** Home banners. */
export const banners = [
  { id: 'bn1', title: { ar: 'تشكيلة العطور والجمال من فنتازيا ستور', en: 'Fantasia Store Perfume & Beauty Collection' }, subtitle: { ar: 'عطور فاخرة ومكياج وعناية بالبشرة من أشهر العلامات العالمية', en: 'Luxury fragrances, makeup and skincare from top international brands' }, cta: { ar: 'تسوّق الآن', en: 'Shop now' }, to: '/catalog', palette: { from: '#3d2b3d', to: '#7a3e2b', accent: '#c9a96e' } },
  { id: 'bn2', title: { ar: 'أرقى مستحضرات المكياج', en: 'Curated Makeup Essentials' }, subtitle: { ar: 'لوريال، فلورمار، إن واي إكس وإيسنس بأسعار مميزة', en: "L'Oréal, Flormar, NYX and Essence at great prices" }, cta: { ar: 'تصفّح المكياج', en: 'Shop makeup' }, to: '/c/makeup', palette: { from: '#5a2a3a', to: '#b4566e', accent: '#f1d3bd' } },
  { id: 'bn3', title: { ar: 'العناية بالبشرة الكورية', en: 'Korean Skincare Rituals' }, subtitle: { ar: 'SKIN1004 وآيم سوري فور ماي سكين لبشرة مشرقة', en: "SKIN1004 and I'm Sorry For My Skin for glowing skin" }, cta: { ar: 'اكتشفي العناية', en: 'Explore skincare' }, to: '/c/skincare', palette: { from: '#2f4f45', to: '#5b8c6e', accent: '#e8d9b5' } },
];
