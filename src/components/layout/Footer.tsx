import { useTranslation } from 'react-i18next'
import { Icon } from '../ui/Icon'
export function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="site-footer opaque">
      <div className="container">
        <a className="wordmark" href="#top">
          HAMO<span>$</span>
        </a>
        <p>{t('footer')}</p>
        <a href="#top" className="text-link">
          {t('backTop')}
          <Icon name="arrow" />
        </a>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} HAMO$</span>
        <span>{t('copyright')}</span>
      </div>
    </footer>
  )
}
