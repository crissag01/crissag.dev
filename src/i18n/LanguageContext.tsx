import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { translations, type Language } from './translations'

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  t: (path: string) => string
  tList: (path: string) => string[]
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

const pathFor = (language: Language) => (language === 'en' ? '/en/' : '/')

function resolvePath(path: string): unknown {
  return path.split('.').reduce<unknown>((node, key) => {
    if (node && typeof node === 'object' && key in node) {
      return (node as Record<string, unknown>)[key]
    }
    return undefined
  }, translations)
}

export function LanguageProvider({ children, initialLanguage }: { children: ReactNode; initialLanguage: Language }) {
  const [language, setLanguageState] = useState<Language>(initialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    window.history.replaceState(null, '', pathFor(lang) + window.location.hash)
  }

  const t = (path: string): string => {
    const node = resolvePath(path)
    if (node && typeof node === 'object' && (language in node)) {
      const value = (node as Record<Language, unknown>)[language]
      if (typeof value === 'string') return value
    }
    return path
  }

  const tList = (path: string): string[] => {
    const node = resolvePath(path)
    if (node && typeof node === 'object' && (language in node)) {
      const value = (node as Record<Language, unknown>)[language]
      if (Array.isArray(value)) return value as string[]
    }
    return []
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tList }}>
      {children}
    </LanguageContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

export type { Language }
