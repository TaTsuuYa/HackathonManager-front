import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import 'dayjs/locale/fr'

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
]

export const STORAGE_KEY = 'hm_language'
const FALLBACK_LANGUAGE = 'en'

// Assembles { en: { common: {...}, teams: {...}, ... }, fr: { ... } } from
// every per-domain JSON file under locales/<lang>/. Adding a new language is
// just dropping a new locales/<code>/*.json folder in and registering it in
// SUPPORTED_LANGUAGES — no other change needed here.
const modules = import.meta.glob('./locales/*/*.json', { eager: true })
const resources = {}
for (const path in modules) {
  const [, lang, domain] = path.match(/\.\/locales\/([^/]+)\/([^/]+)\.json$/)
  resources[lang] ??= { translation: {} }
  resources[lang].translation[domain] = modules[path].default
}

export function detectInitialLanguage() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored && SUPPORTED_LANGUAGES.some((l) => l.code === stored)) return stored
  const browserLangs = navigator.languages || [navigator.language]
  for (const bl of browserLangs) {
    const short = bl.slice(0, 2).toLowerCase()
    if (SUPPORTED_LANGUAGES.some((l) => l.code === short)) return short
  }
  return FALLBACK_LANGUAGE
}

i18n.use(initReactI18next).init({
  resources,
  lng: detectInitialLanguage(),
  fallbackLng: FALLBACK_LANGUAGE,
  initImmediate: false,
  interpolation: { escapeValue: false },
})

export default i18n
