import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../../components/ui/Icon'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import '../../../styles/work-principles.css'

const icons = ['heart', 'focus', 'bolt', 'shield'] as const

export function WorkPrinciples() {
  const { t } = useTranslation()
  const root = useRef<HTMLElement>(null)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const principles = t('workPrinciples.items', { returnObjects: true }) as {
    title: string
    description: string
  }[]

  useEffect(() => {
    const section = root.current
    if (!section || reduced) return
    let frame = 0
    let visible = false
    const update = () => {
      frame = 0
      const rect = section.getBoundingClientRect()
      const progress = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)))
      section.style.setProperty('--principles-shift', `${(progress - 0.5) * 160}px`)
    }
    const schedule = () => {
      if (visible && !frame) frame = requestAnimationFrame(update)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      section.toggleAttribute('data-illuminated', visible)
      if (visible) schedule()
    }, { threshold: 0.15 })
    observer.observe(section)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      section.removeAttribute('data-illuminated')
      section.style.removeProperty('--principles-shift')
    }
  }, [reduced])

  return (
    <section id="work-principles" className="work-principles" ref={root} aria-labelledby="work-principles-title">
      <div className="work-principles-light" aria-hidden="true" />
      <div className="container">
        <header className="work-principles-heading">
          <h2 id="work-principles-title">{t('workPrinciples.title')}</h2>
          <p className="work-principles-intro">{t('workPrinciples.intro')}</p>
        </header>
        <ol className="work-principles-list">
          {principles.map((principle, index) => (
            <li className="work-principle" key={principle.title}>
              <div className="work-principle-mark" aria-hidden="true">
                <span className="work-principle-icon"><Icon name={icons[index]} /></span>
                <span className="work-principle-number mono">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
