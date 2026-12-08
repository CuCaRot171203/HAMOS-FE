import { useTranslation } from 'react-i18next'
import { contact } from '../../config/contact'
import { Icon } from './Icon'
import './ContactLinks.css'

export function ContactLinks() {
  const { t } = useTranslation()
  return (
    <ul className="contact-links">
      {contact.map((item) => (
        <li key={item.url} className={item.icon === 'mail' ? 'contact-link-email' : undefined}>
          <a href={item.url} target={item.icon === 'mail' ? undefined : '_blank'} rel={item.icon === 'mail' ? undefined : 'noopener noreferrer'}>
            <span className="contact-link-heading"><Icon name={item.icon} /><span>{item.label}</span></span>
            <span className="contact-link-value">{item.value || t('viewProfile')}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
