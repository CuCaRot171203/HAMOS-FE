import { useTranslation } from 'react-i18next'
export function About() {
  const { t } = useTranslation()
  return (
    <section id="about" className="about-section section container">
      <div className="about-copy">
        <p className="eyebrow">{t('aboutEyebrow')}</p>
        <h2 className="preserve-lines">{t('aboutTitle')}</h2>
        <p>{t('aboutCopy')}</p>
        <p>{t('aboutCopy2')}</p>
      </div>
      <div className="visual-slot" aria-hidden="true" />
      <div className="about-art-label mono" aria-hidden="true">
        HAMO$
        <br />
        {t('craftsman')}
      </div>
    </section>
  )
}
