import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { technologyGroups, type Technology } from '../../../config/technologies'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import '../../../styles/skills-frames.css'

const scenes = [
  { id: 'frontend', description: 'frontendStory' },
  { id: 'backend', description: 'backendStory' },
  { id: 'cloud', description: 'cloudStory' },
] as const

function SkillChip({ technology }: { technology: Technology }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const pinned = useRef(false)
  const key = technology.name.replace(/[^a-z0-9]/gi, '').toLowerCase()
  const detailId = `technology-detail-${key}`
  return (
    <li
      className={open ? 'skill-chip is-open' : 'skill-chip'}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        if (!pinned.current) setOpen(false)
      }}
    >
      <button
        className="skill-chip-trigger"
        aria-expanded={open}
        aria-controls={detailId}
        aria-describedby={open ? detailId : undefined}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          pinned.current = false
          setOpen(false)
        }}
        onClick={() => {
          pinned.current = !pinned.current
          setOpen(pinned.current)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            pinned.current = false
            setOpen(false)
          }
        }}
      >
        <span className="technology-icon">
          {technology.logo ? (
            <img src={technology.logo} alt="" width="32" height="32" loading="lazy" />
          ) : (
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="7" rx="2" />
              <rect x="3" y="14" width="18" height="7" rx="2" />
              <path d="M7 6h.01M7 17h.01M11 6h6M11 17h6" />
            </svg>
          )}
        </span>
        <span>{technology.name}</span>
        <span className="skill-chip-info" aria-hidden="true">
          i
        </span>
      </button>
      <div id={detailId} className="skill-detail" role="tooltip" hidden={!open}>
        <strong>{technology.name}</strong>
        <p>{t(`technologyDetails.${key}`)}</p>
      </div>
    </li>
  )
}

function BackgroundVideo({ id, playing }: { id: string; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    const sync = () => {
      if (playing && !document.hidden) void video.play().catch(() => {})
      else video.pause()
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      video.pause()
    }
  }, [playing])
  return (
    <video
      ref={ref}
      className="skills-film"
      src={`/media/skills/${id}.mp4`}
      poster={`/media/skills/${id}.jpg`}
      preload="none"
      autoPlay={playing}
      muted
      loop
      playsInline
      aria-hidden="true"
      tabIndex={-1}
    />
  )
}

export function Skills() {
  const { t } = useTranslation()
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const shortViewport = useMediaQuery('(max-height: 560px)')
  const root = useRef<HTMLElement>(null)
  const [frame, setFrame] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const section = root.current
    if (!section) return
    let raf = 0
    const measure = () => {
      raf = 0
      const rect = section.getBoundingClientRect()
      const step = section.querySelector<HTMLElement>('.skills-marker-1')?.offsetTop || innerHeight * 0.18
      setFrame(Math.max(0, Math.min(2, Math.floor((-rect.top + 1) / step))))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(section)
    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(document.querySelector('main') || section)
    resizeObserver.observe(section)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    measure()
    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <section
      id="skills"
      className="skills-section skills-sequence"
      ref={root}
      aria-labelledby="skills-title"
    >
      {scenes.map((scene, index) => (
        <span
          key={scene.id}
          id={`skills-${scene.id}`}
          className={`skills-marker skills-marker-${index}`}
          aria-hidden="true"
        />
      ))}
      <div className="skills-stage" data-lenis-prevent={shortViewport ? '' : undefined}>
        {technologyGroups.map((group, index) => (
          <article
            className={`skills-frame skills-frame-${group.id}`}
            key={group.id}
            data-active={index === frame}
            aria-hidden={index !== frame}
            inert={index !== frame}
            aria-labelledby={`skills-heading-${group.id}`}
          >
            <BackgroundVideo
              id={group.id}
              playing={visible && frame === index && !reduced}
            />
            <div className="skills-film-shade" aria-hidden="true" />
            <div className="skills-frame-content">
              <p className="mono skills-chapter">{String(index + 1).padStart(2, '0')} / 03</p>
              <h3 id={`skills-heading-${group.id}`}>{t(group.label)}</h3>
              <p className="skills-story">{t(scenes[index].description)}</p>
              <ul className="technology-list">
                {group.items.map((technology) => (
                  <SkillChip key={technology.name} technology={technology} />
                ))}
              </ul>
            </div>
          </article>
        ))}
        <header className="skills-sequence-heading">
          <div>
            <p className="eyebrow">{t('skillsEyebrow')}</p>
            <h2 id="skills-title">{t('skillsTitle')}</h2>
          </div>
        </header>
        <nav className="skills-chapters" aria-label={t('skillsChapters')}>
          {technologyGroups.map((group, index) => (
            <button
              key={group.id}
              type="button"
              aria-current={frame === index ? 'step' : undefined}
              onClick={() => {
                const section = root.current
                if (!section) return
                const step = section.querySelector<HTMLElement>('.skills-marker-1')?.offsetTop || innerHeight * 0.18
                const top = section.getBoundingClientRect().top + scrollY + index * step
                window.scrollTo({ top, behavior: 'instant' })
                document.dispatchEvent(new CustomEvent('hamos:scroll-to', { detail: top }))
                history.replaceState(null, '', `#skills-${group.id}`)
                setFrame(index)
              }}
            >
              <span className="mono">0{index + 1}</span> {t(group.label)}
            </button>
          ))}
        </nav>
      </div>
    </section>
  )
}
