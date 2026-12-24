import { renderToString } from 'react-dom/server'
import App from './App'
import { CfdiApp } from './cfdi/CfdiApp'
import type { Language } from './i18n/LanguageContext'

export const render = (language: Language) => renderToString(<App language={language} />)

export const renderCfdi = () => renderToString(<CfdiApp />)
