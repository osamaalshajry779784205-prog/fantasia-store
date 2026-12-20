/**
 * Store-wide configuration. Change the brand name, languages and currencies here only.
 *
 * Money rule: all prices in the data layer are integers in the minor unit of the
 * BASE currency (YER with 0 decimals). Conversion to other display currencies uses
 * illustrative DEMO rates below. In Phase 5 the server is the single source of truth.
 */
export const STORE = {
  name: { ar: 'فنتازيا ستور', en: 'Fantasia Store' },
  shortName: { ar: 'فنتازيا', en: 'Fantasia' },
  defaultLanguage: 'ar',
  languages: [
    { code: 'ar', dir: 'rtl', label: 'العربية', short: 'ع', locale: 'ar-YE' },
    { code: 'en', dir: 'ltr', label: 'English', short: 'EN', locale: 'en-US' },
  ],
  supportEmail: 'support@example.com',
};

export const BASE_CURRENCY = 'YER';

/** Supported display currencies. `rate` = units of this currency per 1 YER (illustrative rates). */
export const CURRENCIES = {
  YER: { code: 'YER', decimals: 0, rate: 1 },
  SAR: { code: 'SAR', decimals: 2, rate: 0.007 },
  AED: { code: 'AED', decimals: 2, rate: 0.0068 },
  USD: { code: 'USD', decimals: 2, rate: 0.00187 },
  JOD: { code: 'JOD', decimals: 3, rate: 0.00132 },
  EGP: { code: 'EGP', decimals: 2, rate: 0.092 },
};

export const DEFAULT_CURRENCY = 'YER';

export function getLanguage(code) {
  return STORE.languages.find((l) => l.code === code) ?? STORE.languages[0];
}
