import { useTranslation } from 'react-i18next'
import { Icon } from '../../../components/ui/Icon'
type TextItem = { title: string; detail: string }
export function Capabilities() {
  const { t } = useTranslation()
  const skills = t('skills', { returnObjects: true }) as TextItem[]
  return (
    <section id="capabilities" className="capabilities-section section opaque">
      <div className="container capabilities-grid">
        <h2 className="eyebrow">{t('capabilities')}</h2>
        <div>
          {skills.map((skill, index) => (
            <article className="skill-row" key={index}>
              <span className="mono muted">0{index + 1}</span>
              <div>
                <h3>{skill.title}</h3>
                <p>{skill.detail}</p>
              </div>
              <Icon name="arrow" />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
