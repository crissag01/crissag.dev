import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/instrument-sans'
import './index.css'
import App from './App.tsx'
import { initAnalytics } from './analytics'

initAnalytics()

const language = window.location.pathname.startsWith('/en') ? 'en' : 'es'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App language={language} />
  </StrictMode>,
)
