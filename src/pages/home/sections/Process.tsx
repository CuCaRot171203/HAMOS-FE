import { useTranslation } from 'react-i18next'
type TextItem = { title: string; detail: string }
export function Process() {
  const { t } = useTranslation()
  const steps = t('steps', { returnObjects: true }) as TextItem[]
  return (
    <section id="process" className="process-section section container">
      <div className="process-heading">
        <p className="eyebrow">{t('processEyebrow')}</p>
        <h2 className="preserve-lines">{t('processTitle')}</h2>
      </div>
      <div className="visual-slot" aria-hidden="true" />
      <ol className="process-list">
        {steps.map((step, index) => (
          <li key={index}>
            <span className="step-number mono">0{index + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
