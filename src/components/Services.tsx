import { translations } from '../i18n/translations'
import { useLanguage } from '../i18n/LanguageContext'
import { track } from '../analytics'
import './Services.css'

export function Services() {
  const { t, language } = useLanguage()

  return (
    <section id="services">
      <h2>{t('services.heading')}</h2>
      <p className="services-intro">{t('services.intro')}</p>

      <div className="services-list">
        {translations.services.items.map((item) => (
          <article key={item.title.en}>
            <h3>{item.title[language]}</h3>
            <p>{item.description[language]}</p>
            <p className="services-deliverable">
              <strong>{t('services.deliverableLabel')}</strong> {item.deliverable[language]}
            </p>
          </article>
        ))}
      </div>

      <p className="services-tool">
        {t('services.toolText')}{' '}
        <a href="/cfdi/" onClick={() => track('tool_opened', { location: 'services' })}>{t('services.toolLink')}</a>
      </p>
    </section>
  )
}
