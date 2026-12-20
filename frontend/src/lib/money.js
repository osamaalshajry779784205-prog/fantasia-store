import { BASE_CURRENCY, CURRENCIES } from '../config/store';

/**
 * Parse raw price text like "85.000,00 YER" or "4.500,00 YER" into an integer
 * in base-currency minor units (for YER with decimals=0, 85.000,00 -> 85000).
 */
export function parsePriceText(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.round(raw));
  }
  const cleaned = String(raw ?? '')
    .replace(/[^\d.,]/g, '')
    .trim();
  if (!cleaned) return 0;

  let normalized = cleaned;
  // European format "85.000,00" or "0,00": dots are thousands separators, comma is decimal
  if (cleaned.includes(',')) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  }
  const num = Number.parseFloat(normalized);
  if (!Number.isFinite(num) || num < 0) return 0;

  const baseDecimals = CURRENCIES[BASE_CURRENCY]?.decimals ?? 0;
  return Math.round(num * 10 ** baseDecimals);
}

/**
 * Convert an amount in base-currency minor units to a display currency (number in major units).
 */
export function convertMinor(amountMinor, toCurrency = BASE_CURRENCY) {
  if (!Number.isInteger(amountMinor)) {
    throw new TypeError('amountMinor must be an integer (minor units)');
  }
  const base = CURRENCIES[BASE_CURRENCY];
  const target = CURRENCIES[toCurrency] ?? base;
  const major = (amountMinor / 10 ** base.decimals) * target.rate;
  const factor = 10 ** target.decimals;
  return Math.round(major * factor) / factor;
}

/**
 * Format a base-currency minor amount for display.
 * @param {number} amountMinor integer minor units in BASE_CURRENCY
 * @param {{currency?: string, locale?: string}} opts
 */
export function formatMoney(amountMinor, { currency = BASE_CURRENCY, locale = 'ar-YE' } = {}) {
  const target = CURRENCIES[currency] ?? CURRENCIES[BASE_CURRENCY];
  const value = convertMinor(amountMinor, target.code);
  if (target.code === 'YER') {
    const formattedNum = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
    return locale.startsWith('ar') ? `${formattedNum} ر.ي` : `${formattedNum} YER`;
  }
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: target.code,
    minimumFractionDigits: target.decimals,
    maximumFractionDigits: target.decimals,
  }).format(value);
}

/** Percentage discount between a compare-at price and the actual price (integer, floor). */
export function discountPercent(priceMinor, compareAtMinor) {
  if (!compareAtMinor || compareAtMinor <= priceMinor) return 0;
  return Math.floor(((compareAtMinor - priceMinor) / compareAtMinor) * 100);
}
