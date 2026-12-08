import { useTranslation } from 'react-i18next'
import { profile } from '../../../config/profile'
import type { ProfileEntry } from '../../../config/profile'
import { ProjectPreviewSequence } from '../../../features/projects/ProjectPreviewSequence'
import '../../../styles/experience-preview.css'

function CompanyLogo({ entry }: { entry: ProfileEntry }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'en' ? 'en' : 'vi'
  return entry.logo ? (
    <div className="company-logo">
      <img src={entry.logo} alt={entry.organization[locale]} loading="lazy" />
    </div>
  ) : (
    <div className="company-logo logo-placeholder">
      <span>{t('logoPending')}</span>
    </div>
  )
}
export function ProfileTimeline({ kind }: { kind: 'experience' | 'education' }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'en' ? 'en' : 'vi'
  return (
    <section id={kind} className={`profile-section section ${kind}-section`}>
      <div className="container">
        {kind === 'experience' && (
          <>
            <p className="eyebrow">{t('experienceEyebrow')}</p>
            <h2 className="preserve-lines">{t('experienceTitle')}</h2>
            <p className="profile-intro">{t('experienceIntro')}</p>
          </>
        )}
        <div className={kind === 'education' ? 'profile-timeline education-layout' : 'experience-companies'}>
          {kind === 'experience' ? (
            <ul className="company-strip" tabIndex={0} aria-label={t('companiesLabel')}>
              {profile.experience.map((entry) => (
                <li key={entry.id} className="company-strip-item" data-company={entry.id}>
                  <div className="company-strip-mark" aria-hidden="true">
                    {entry.logo ? (
                      <img src={entry.logo} alt="" loading="lazy" />
                    ) : (
                      <span className="company-strip-wordmark">{entry.id === 'c4k' ? 'C4K' : entry.organization[locale]}</span>
                    )}
                  </div>
                  <h3>{entry.organization[locale]}</h3>
                  <p className="company-strip-role">{entry.title[locale]}</p>
                  <p className={'current' in entry && entry.current ? 'company-strip-current' : undefined}>
                    {'current' in entry && entry.current && <span className="status-dot" aria-hidden="true" />}
                    {t('current' in entry && entry.current ? 'currentRole' : 'previousRole')}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            profile.education.map((entry, index) => (
              <article className="education-card" key={entry.id}>
                <figure className="education-image">
                  {entry.image ? (
                    <img src={entry.image} alt={entry.organization[locale]} loading="lazy" />
                  ) : (
                    <div className="education-image-placeholder">
                      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                        <rect x="5" y="5" width="46" height="46" rx="6" />
                        <circle cx="20" cy="20" r="5" />
                        <path d="m6 42 13-13 10 10 9-9 12 12" />
                      </svg>
                      <span>{t('educationImagePending')}</span>
                    </div>
                  )}
                </figure>
                <div className="education-details">
                  {index === 0 && (
                    <header className="education-heading">
                      <p className="eyebrow">{t('educationEyebrow')}</p>
                      <h2 className="preserve-lines">{t('educationTitle')}</h2>
                      <p className="profile-intro">{t('educationIntro')}</p>
                    </header>
                  )}
                  <CompanyLogo entry={entry} />
                  <span className="education-status mono">{t('alumni')}</span>
                  <h3>{entry.organization[locale]}</h3>
                  <p className="education-major">{entry.title[locale]}</p>
                  {entry.description[locale] && (
                    <p className="education-description">{entry.description[locale]}</p>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
      {kind === 'experience' && <ProjectPreviewSequence />}
    </section>
  )
}
