import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { projects } from './data'
import type { Project } from './types'
import { ProjectArtwork } from './ProjectArtwork'
import { Icon } from '../../components/ui/Icon'
export function SelectedWork() {
  const { t } = useTranslation()
  const [selected, setSelected] = useState<Project>(projects[0])
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <section id="work" className="work-section section opaque">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t('workEyebrow')}</p>
            <h2>{t('workTitle')}</h2>
          </div>
          <p className="section-intro">{t('workIntro')}</p>
        </div>
        <div className="projects-grid">
          {projects.map((project) => (
            <article key={project.id} className={`project ${project.featured ? 'featured' : ''}`}>
              <button
                className="art-button"
                aria-label={`${t('detail')}: ${t(`projects.${project.id}.title`)}`}
                onClick={() => {
                  setSelected(project)
                  dialog.current?.showModal()
                }}
              >
                <ProjectArtwork id={project.id} />
                <span className="project-open">
                  <Icon name="arrow" />
                </span>
              </button>
              <div className="project-meta">
                <div>
                  <p className="mono muted">{t('sample')}</p>
                  <h3>{t(`projects.${project.id}.title`)}</h3>
                  <p className="muted">{t(`projects.${project.id}.category`)}</p>
                </div>
                <span className="mono muted">/{project.number}</span>
              </div>
              <div className="project-tech">
                {project.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
      <dialog className="project-dialog" ref={dialog} aria-labelledby="project-title">
        <div className="dialog-top">
          <p className="eyebrow">{t('sample')}</p>
          <button
            className="icon-button"
            autoFocus
            aria-label={t('close')}
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <ProjectArtwork id={selected.id} />
        <h2 id="project-title">{t(`projects.${selected.id}.title`)}</h2>
        <p>{t(`projects.${selected.id}.description`)}</p>
        <dl>
          <dt>{t('projectRole')}</dt>
          <dd>{t('designDev')}</dd>
          <dt>{t('technology')}</dt>
          <dd>{selected.technologies.join(', ')}</dd>
          <dt>{t('projectScope')}</dt>
          <dd>{t(`projects.${selected.id}.scope`)}</dd>
        </dl>
        <p className="sample-notice">{t('sampleNotice')}</p>
      </dialog>
    </section>
  )
}
