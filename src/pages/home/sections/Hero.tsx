import { useTranslation } from 'react-i18next'
import { Icon } from '../../../components/ui/Icon'
import { profile } from '../../../config/profile'
import { ContactLinks } from '../../../components/ui/ContactLinks'

export function Hero() {
  const { t } = useTranslation()
  return (
    <>
      <section id="introduction" className="hero-section container">
        <div className="hero-copy">
          <p className="eyebrow">{t('craft')}</p>
          <h1>
            <span className="hero-title-line">{t('heroDream')} </span>
            <span className="hero-title-line brand-text">{t('heroReality')}</span>
          </h1>
          <p className="hero-intro">{t('intro')}</p>
          <ContactLinks />
        </div>
        <figure className="hero-portrait liquid-glass">
          {profile.portrait ? (
            <img src={profile.portrait} alt={t('portraitAlt')} width="600" height="600" />
          ) : (
            <div className="portrait-placeholder">
              <span className="mono">{t('portraitLabel')}</span>
              <svg
                width="64"
                height="64"
                viewBox="0 0 64 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                aria-hidden="true"
              >
                <rect x="8" y="8" width="48" height="48" rx="3" />
                <circle cx="25" cy="25" r="6" />
                <path d="m9 47 15-15 12 12 9-9 11 12M32 2v12M26 8h12" />
              </svg>
              <p>{t('portraitPending')}</p>
              <span>{t('portraitHint')}</span>
            </div>
          )}
        </figure>
        <div className="visual-slot" aria-hidden="true" />
        <div className="artifact-caption">
          <span className="crosshair" aria-hidden="true" />
          <p className="mono">{t('artifact')}</p>
          <p>{t('artifactName')}</p>
        </div>
        <div className="hero-bottom">
          <a href="#experience" className="scroll-link">
            <Icon name="down" />
            {t('scroll')}
          </a>
          <p>{t('heroNote')}</p>
        </div>
      </section>
    </>
  )
}
