import { DynamicBackground } from './components/DynamicBackground'
import { Hero } from './components/Hero'
import { AboutMe } from './components/AboutMe'
import { Services } from './components/Services'
import { HowIWork } from './components/HowIWork'
import { ProjectCarousel } from './components/ProjectCarousel'
import { ContactForm } from './components/ContactForm'
import { LanguageToggle } from './components/LanguageToggle'
import { LanguageProvider, useLanguage } from './i18n/LanguageContext'
import { projects } from './data/projects'
import { track } from './analytics'
import type { Language } from './i18n/LanguageContext'
import './App.css'

const WHATSAPP_URL = 'https://wa.me/528132653893'

const clientProjects = projects.filter(p => p.tier === 'client')
const practiceProjects = projects.filter(p => p.tier === 'practice')

function AppContent() {
  const { t } = useLanguage()

  return (
    <>
      <LanguageToggle />
      <DynamicBackground />

      <Hero />
      <AboutMe />
      <Services />
      <HowIWork />
      <ProjectCarousel
        projects={clientProjects}
        headingKey="projects.clientHeading"
        introKey="projects.clientIntro"
        sectionId="client-projects"
      />
      <ProjectCarousel
        projects={practiceProjects}
        headingKey="projects.practiceHeading"
        introKey="projects.practiceIntro"
        sectionId="practice-projects"
      />
      <section id="cta-band">
        <h2>{t('ctaBand.heading')}</h2>
        <p>{t('ctaBand.text')}</p>
        <a href="#contact" className="btn-primary" onClick={() => track('cta_clicked', { location: 'cta_band' })}>{t('ctaBand.button')}</a>{' '}
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn-secondary" onClick={() => track('whatsapp_clicked', { location: 'cta_band' })}>{t('ctaBand.whatsapp')}</a>
      </section>

      <section id="contact">
        <h2>{t('contactSection.heading')}</h2>
        <p className="contact-alt">
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_clicked', { location: 'contact' })}>{t('contactSection.whatsapp')}</a>
        </p>
        <ContactForm />
        <p className="privacy-note">
          <a href="/privacidad.html">{t('contactSection.privacy')}</a>
        </p>
      </section>

      <footer>
        <nav className="footer-links" aria-label={t('footer.profiles')}>
          <a href="https://www.linkedin.com/in/cristofer-aguilar-249694382/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://github.com/crissag01" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://www.freelancer.mx/u/crisAgdev" target="_blank" rel="noopener noreferrer">Freelancer.com</a>
          <a href="/privacidad.html">{t('footer.privacy')}</a>
        </nav>
        <p>&copy; 2026 Cristofer Aguilar. {t('footer.rights')}</p>
      </footer>
    </>
  )
}

function App({ language }: { language: Language }) {
  return (
    <LanguageProvider initialLanguage={language}>
      <AppContent />
    </LanguageProvider>
  )
}

export default App
