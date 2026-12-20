import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from './ar.json';
import en from './en.json';
import { STORE, getLanguage } from '../config/store';

const STORAGE_KEY = 'fantasia_lang';

function getInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && STORE.languages.some((l) => l.code === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return STORE.defaultLanguage;
}

export function applyDocumentDirection(langCode) {
  const lang = getLanguage(langCode);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang.code;
    document.documentElement.dir = lang.dir;
  }
}

const initialLng = getInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: initialLng,
  fallbackLng: STORE.defaultLanguage,
  interpolation: { escapeValue: false },
});

applyDocumentDirection(initialLng);

i18n.on('languageChanged', (lng) => {
  applyDocumentDirection(lng);
  try {
    window.localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    // ignore storage errors
  }
});

export default i18n;
