import { renderToString } from 'react-dom/server'
import App from './App'
import type { Language } from './i18n/LanguageContext'

export const render = (language: Language) => renderToString(<App language={language} />)
