import React, { createContext, useContext, useEffect, useState } from 'react'
import ar from '../locales/ar.json'
import en from '../locales/en.json'

export type Language = 'ar' | 'en'
export type Direction = 'rtl' | 'ltr'

interface LanguageContextType {
  language: Language
  direction: Direction
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const translations: Record<Language, Record<string, unknown>> = {
  ar,
  en,
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('hijabi_talks_locale') as Language | null
    return saved === 'ar' ? 'ar' : 'en'
  })

  const direction: Direction = language === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = direction
    document.title =
      language === 'ar'
        ? 'Hijabi Talks | منصة الفعاليات وحجز التذاكر'
        : 'Hijabi Talks | Events & Ticket Booking Platform'
    localStorage.setItem('hijabi_talks_locale', language)
  }, [language, direction])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
  }

  const t = (key: string): string => {
    const keys = key.split('.')
    let current: unknown = translations[language]

    for (const segment of keys) {
      if (current && typeof current === 'object' && segment in (current as Record<string, unknown>)) {
        current = (current as Record<string, unknown>)[segment]
      } else {
        return key
      }
    }

    return typeof current === 'string' ? current : key
  }

  return (
    <LanguageContext.Provider value={{ language, direction, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
