import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { usePortfolioProjects } from './usePortfolioProjects'
import { ProjectArtwork } from './ProjectArtwork'
import { useMediaQuery } from '../../hooks/useMediaQuery'

export function ProjectPreviewSequence() {
  const { t, i18n } = useTranslation()
  const projects = usePortfolioProjects()
  const count = projects.length
  const locale = i18n.resolvedLanguage?.startsWith('vi') ? 'vi' : 'en'
  const title = (project: (typeof projects)[number]) =>
    project.translations?.[locale].title ?? t(`projects.${project.artwork}.title`)
  const root = useRef<HTMLElement>(null)
  const [frame, setFrame] = useState(0)
  const activeFrame = Math.min(frame, count - 1)
  const shortViewport = useMediaQuery('(max-height: 560px)')

  useEffect(() => {
    const section = root.current
    if (!section) return
    let raf = 0
    const measure = () => {
      raf = 0
      const step = section.querySelector<HTMLElement>('.project-preview-marker-1')?.offsetTop || 140
      setFrame(Math.max(0, Math.min(count - 1, Math.floor((-section.getBoundingClientRect().top + 1) / step))))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(document.querySelector('main') || section)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    measure()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [count])

  if (!count) return <section id="work" className="section container"><p>{t('noProjects')}</p></section>

  return (
    <section id="work" className="project-preview-sequence" ref={root} aria-label={t('previewSequenceLabel')}
      style={{ '--project-count': count } as CSSProperties}>
      {projects.map((project, index) => (
        <span key={project.id} className={`project-preview-marker project-preview-marker-${index}`} aria-hidden="true" />
      ))}
      <div className="project-preview-stage" data-lenis-prevent={shortViewport ? '' : undefined}>
        {projects.map((project, index) => (
          <article
            className={`project-preview-frame project-preview-frame-${index}`}
            key={project.id}
            data-revealed={index <= frame}
            style={{ zIndex: index + 1 }}
            data-active={index === activeFrame}
            aria-hidden={index !== activeFrame}
            inert={index !== activeFrame}
            aria-labelledby={`preview-title-${project.id}`}
          >
            <div className="project-preview-layout">
              <div className="project-preview-copy">
                <p className="mono project-preview-index">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')} — {t('preview')}</p>
                <p className="project-preview-kind">{t('sample')}</p>
                <h3 id={`preview-title-${project.id}`}>{title(project)}</h3>
                <p className="project-preview-description">{project.translations?.[locale].description ?? t(`projects.${project.artwork}.description`)}</p>
                <p className="project-preview-tech mono">{project.technologies.join(' · ')}</p>
              </div>
              <div className="project-preview-visual"><ProjectArtwork id={project.artwork} title={title(project)} /></div>
            </div>
          </article>
        ))}
        <nav className="project-preview-nav" aria-label={t('previewSequenceLabel')}>
          {projects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              aria-label={title(project)}
              aria-current={activeFrame === index ? 'step' : undefined}
              onClick={() => {
                const section = root.current
                if (!section) return
                const step = section.querySelector<HTMLElement>('.project-preview-marker-1')?.offsetTop || 140
                const top = section.getBoundingClientRect().top + scrollY + index * step
                window.scrollTo({ top, behavior: 'instant' })
                document.dispatchEvent(new CustomEvent('hamos:scroll-to', { detail: top }))
                setFrame(index)
              }}
            >
              <span className="mono">{String(index + 1).padStart(2, '0')}</span>
              <span className="project-preview-nav-title">{title(project)}</span>
            </button>
          ))}
        </nav>
        <p className="project-preview-hint mono">{t('previewScrollHint')} <span aria-hidden="true">↑</span></p>
      </div>
    </section>
  )
}
