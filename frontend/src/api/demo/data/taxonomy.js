/**
 * Brands and categories aligned with public/products.json.
 */
export const brands = [
  { id: 'b-dior', slug: 'dior', name: { ar: 'ديور', en: 'Dior' }, origin: { ar: 'فرنسا', en: 'France' }, color: '#2b2230', featured: true },
  { id: 'b-loreal', slug: 'loreal-paris', name: { ar: 'لوريال باريس', en: "L'Oréal Paris" }, origin: { ar: 'فرنسا', en: 'France' }, color: '#9c2f4a', featured: true },
  { id: 'b-nyx', slug: 'nyx', name: { ar: 'إن واي إكس', en: 'NYX' }, origin: { ar: 'الولايات المتحدة', en: 'USA' }, color: '#b4566e', featured: true },
  { id: 'b-flormar', slug: 'flormar', name: { ar: 'فلورمار', en: 'Flormar' }, origin: { ar: 'تركيا', en: 'Turkey' }, color: '#c45e78', featured: true },
  { id: 'b-skin1004', slug: 'skin1004', name: { ar: 'SKIN1004', en: 'SKIN1004' }, origin: { ar: 'كوريا الجنوبية', en: 'South Korea' }, color: '#5b8c6e', featured: true },
  { id: 'b-essence', slug: 'essence', name: { ar: 'إيسنس', en: 'Essence' }, origin: { ar: 'ألمانيا', en: 'Germany' }, color: '#7a5c99', featured: true },
  { id: 'b-ogx', slug: 'ogx', name: { ar: 'OGX', en: 'OGX' }, origin: { ar: 'الولايات المتحدة', en: 'USA' }, color: '#8a6d3b', featured: false },
  { id: 'b-imsorry', slug: 'im-sorry-for-my-skin', name: { ar: 'آيم سوري فور ماي سكين', en: "I'm Sorry For My Skin" }, origin: { ar: 'كوريا الجنوبية', en: 'South Korea' }, color: '#d49a3a', featured: false },
  { id: 'b-noone', slug: 'no-one', name: { ar: 'نو وان', en: 'No One' }, origin: { ar: 'فنتازيا', en: 'Fantasia' }, color: '#3f7f8c', featured: false },
];

export const categories = [
  {
    id: 'perfume', slug: 'perfume', name: { ar: 'العطور', en: 'Perfumes' }, icon: 'perfume',
    subcategories: [
      { id: 'men-perfume', name: { ar: 'عطور رجالية', en: "Men's perfumes" } },
      { id: 'unisex-perfume', name: { ar: 'عطور للجنسين', en: 'Unisex perfumes' } },
    ],
  },
  {
    id: 'makeup', slug: 'makeup', name: { ar: 'المكياج', en: 'Makeup' }, icon: 'makeup',
    subcategories: [
      { id: 'face', name: { ar: 'الوجه', en: 'Face' } },
      { id: 'lips', name: { ar: 'الشفاه', en: 'Lips' } },
      { id: 'eyes', name: { ar: 'العيون', en: 'Eyes' } },
    ],
  },
  {
    id: 'skincare', slug: 'skincare', name: { ar: 'العناية بالبشرة', en: 'Skincare' }, icon: 'skincare',
    subcategories: [
      { id: 'cleansers', name: { ar: 'منظفات', en: 'Cleansers' } },
      { id: 'serums', name: { ar: 'أمبولات وسيروم', en: 'Ampoules & serums' } },
    ],
  },
  {
    id: 'hair', slug: 'hair', name: { ar: 'العناية بالشعر', en: 'Hair care' }, icon: 'hair',
    subcategories: [
      { id: 'hair-oils', name: { ar: 'بلسم وزيوت الشعر', en: 'Conditioners & hair oils' } },
    ],
  },
  {
    id: 'body', slug: 'body', name: { ar: 'العناية بالجسم', en: 'Body care' }, icon: 'body',
    subcategories: [],
  },
  {
    id: 'gifts', slug: 'gifts', name: { ar: 'أطقم الهدايا', en: 'Gift sets' }, icon: 'gift',
    subcategories: [],
  },
];

/** Fragrance notes dictionary (bilingual). */
export const notes = {
  bergamot: { ar: 'برغموت', en: 'Bergamot' },
  iris: { ar: 'سوسن', en: 'Iris' },
  rose: { ar: 'ورد', en: 'Rose' },
  oud: { ar: 'عود', en: 'Oud' },
  amber: { ar: 'عنبر', en: 'Amber' },
  musk: { ar: 'مسك', en: 'Musk' },
  vanilla: { ar: 'فانيلا', en: 'Vanilla' },
  sandalwood: { ar: 'خشب الصندل', en: 'Sandalwood' },
  cedar: { ar: 'خشب الأرز', en: 'Cedarwood' },
  leather: { ar: 'جلد', en: 'Leather' },
};
