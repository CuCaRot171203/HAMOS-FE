import { useTranslation } from 'react-i18next'
import { ContactLinks } from '../../../components/ui/ContactLinks'
export function Contact() {
  const { t } = useTranslation()
  return (
    <section id="contact" className="contact-section section">
      <div className="container contact-grid">
        <div>
          <p className="eyebrow">{t('contactEyebrow')}</p>
          <h2 className="preserve-lines">{t('contactTitle')}</h2>
          <p className="contact-copy">{t('contactCopy')}</p>
          <div className="services-note">
            <h3>{t('servicesTitle')}</h3>
            <p>{t('servicesCopy')}</p>
          </div>
          <ContactLinks />
        </div>
        <div className="visual-slot" aria-hidden="true" />
        <span className="contact-symbol" aria-hidden="true">
          ↗
        </span>
      </div>
    </section>
  )
}
