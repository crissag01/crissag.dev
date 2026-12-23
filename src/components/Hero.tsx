import { useLanguage } from '../i18n/LanguageContext'
import { FlowBanner } from './FlowBanner'
import { track } from '../analytics'
import './Hero.css'

export function Hero() {
  const { t } = useLanguage()
  const stack = [
    { name: 'Python', icon: '/stack/python.svg' },
    { name: 'JavaScript', icon: '/stack/javascript.svg' },
    { name: 'React', icon: '/stack/react.svg' },
    { name: 'Node.js', icon: '/stack/nodejs.svg' },
    { name: 'TypeScript', icon: '/stack/typescript.svg' },
    { name: 'Docker', icon: '/stack/docker.svg' },
    { name: 'APIs', icon: '/stack/api.svg' },
    { name: 'n8n', icon: '/stack/n8n.svg' },
    { name: 'WhatsApp/Telegram Bots', icon: '/stack/bots.svg' },
    { name: 'AI Agents', icon: '/stack/ai-agents.svg' },
    { name: 'Claude', icon: '/stack/claude.svg' },
    { name: 'OpenAI', icon: '/stack/openai.svg' },
    { name: 'PostgreSQL/MySQL', icon: '/stack/database.svg' },
    { name: 'Google Sheets', icon: '/stack/google-sheets.svg' },
  ]

  return (
    <>
      <section id="hero-spacer"></section>
      <div className="hero-banner">
        <div className="banner-background">
          <div className="banner-gradient"></div>
        </div>

        <div className="banner-content">
          <div className="profile-card">
            {/* Banner de Portada */}
            <div className="profile-banner">
              <FlowBanner />
            </div>

            {/* Contenedor Foto + Info */}
            <div className="profile-content">
              {/* Foto de Perfil */}
              <div className="profile-photo">
                <img src="/profile-photo.webp" alt="Cristofer Aguilar" width={180} height={180} loading="eager" />
              </div>

              {/* Información Principal */}
              <div className="profile-info">
              <div className="profile-header">
                <p className="profile-name">Cristofer Aguilar</p>
              </div>

              <h1 className="profile-title">{t('hero.title')}</h1>

              <div className="profile-location">
                {t('hero.location')}
              </div>

              <div className="profile-description">
                {t('hero.description')}
              </div>

              <div className="profile-actions">
                <a href="#contact" className="btn-primary" onClick={() => track('cta_clicked', { location: 'hero' })}>{t('hero.contactCta')}</a>
                <a href="#client-projects" className="btn-secondary">{t('hero.projectsCta')}</a>
              </div>
            </div>
            </div>
          </div>

          {/* Stack de Tecnologías */}
          <div className="stack-section">
            <h3>{t('hero.stackHeading')}</h3>
            <div className="stack-grid">
              {stack.map((tech) => (
                <div key={tech.name} className="stack-icon" title={tech.name}>
                  <img src={tech.icon} alt="" />
                  <span className="stack-label">{tech.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
