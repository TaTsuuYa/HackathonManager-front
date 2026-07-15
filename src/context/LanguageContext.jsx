import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import i18n, { STORAGE_KEY, SUPPORTED_LANGUAGES } from '../i18n'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  // i18next is the source of truth for the current language — calling
  // useTranslation() here subscribes this provider to the "languageChanged"
  // event, so its re-render is what propagates a fresh context value down to
  // consumers that only call useLanguage() and never call useTranslation().
  const { i18n: i18nInstance } = useTranslation()
  const language = i18nInstance.language

  useEffect(() => {
    dayjs.locale(language)
  }, [language])

  const setLanguage = useCallback(async (code) => {
    await i18n.changeLanguage(code)
    dayjs.locale(code)
    localStorage.setItem(STORAGE_KEY, code)
  }, [])

  const value = useMemo(
    () => ({ language, setLanguage, supportedLanguages: SUPPORTED_LANGUAGES }),
    [language, setLanguage]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider')
  return context
}
