/**
 * Normalize text for search so that common Arabic spelling variants match:
 * - strips tashkeel (diacritics) and tatweel
 * - أ إ آ ٱ → ا ، ة → ه ، ى → ي ، ؤ → و ، ئ → ي
 * - Arabic-Indic digits → Latin digits
 * - lower-cases Latin letters and collapses whitespace
 */
export function normalizeText(input) {
  if (input == null) return '';
  return String(input)
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** True if every whitespace-separated term of `query` appears in `haystack` (both normalized). */
export function matchesQuery(haystack, query) {
  const h = normalizeText(haystack);
  const terms = normalizeText(query).split(' ').filter(Boolean);
  return terms.every((t) => h.includes(t));
}
