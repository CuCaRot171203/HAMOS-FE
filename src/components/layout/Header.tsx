import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { Theme } from '../../features/theme/useTheme'
import { Icon } from '../ui/Icon'
import { navigation } from '../../config/navigation'
import { useScrolled } from '../../hooks/useScrolled'
import logo from '../../assets/images/LOGO.png'

export function Header({ theme, toggleTheme }: { theme: Theme; toggleTheme: () => void }) {
  const { t, i18n } = useTranslation()
  const docked = useScrolled()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  function close() {
    dialog.current?.close()
    trigger.current?.focus()
  }
  return (
    <>
      <a
        className={`corner-logo ${docked ? 'visible' : ''}`}
        href="#top"
        aria-label="HAMO$"
        aria-hidden={!docked}
        tabIndex={docked ? 0 : -1}
      >
        <img src={logo} alt="" width="112" height="112" />
      </a>
      <header className={`site-header ${docked ? 'is-docked' : ''}`}>
        <div className="header-inner liquid-glass">
          <a
            className="brand-lockup"
            href="#top"
            aria-label="HAMO$"
            tabIndex={docked ? -1 : 0}
            aria-hidden={docked}
          >
            <img src={logo} alt="" width="56" height="56" />
            <span className="wordmark">
              HAMO<span>$</span>
            </span>
          </a>
          <nav className="desktop-nav" aria-label={t('navigation')}>
            {navigation.map((item) => (
              <a key={item.id} href={`#${item.id}`}>
                {t(item.label)}
              </a>
            ))}
          </nav>
          <div className="header-tools">
            <button
              className="language-button"
              aria-label={t('switchLanguage')}
              onClick={() => void i18n.changeLanguage(i18n.language === 'vi' ? 'en' : 'vi')}
            >
              {i18n.language.toUpperCase()}
              <span aria-hidden="true">↔</span>
            </button>
            <button
              className="icon-button"
              aria-label={t(theme === 'dark' ? 'light' : 'dark')}
              onClick={toggleTheme}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            </button>
            <a className="header-cta liquid-glass" href="#contact">
              {t('talk')}
              <Icon name="arrow" />
            </a>
            <button
              ref={trigger}
              className="icon-button menu-trigger"
              aria-label={t('menu')}
              aria-haspopup="dialog"
              onClick={() => dialog.current?.showModal()}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
        <dialog
          ref={dialog}
          className={`mobile-menu liquid-glass ${docked ? 'docked-menu' : ''}`}
          aria-label={t('menu')}
          onCancel={() => trigger.current?.focus()}
          data-lenis-prevent
        >
          <div className="mobile-menu-top">
            <img src={logo} width="64" height="64" alt="HAMO$" />
            <button autoFocus className="icon-button" aria-label={t('close')} onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          <nav>
            {navigation.map((item, index) => (
              <a key={item.id} href={`#${item.id}`} onClick={close}>
                <span className="mono">0{index + 1}</span>
                {t(item.label)}
                <Icon name="arrow" />
              </a>
            ))}
          </nav>
          <p className="mono">{t('role')}</p>
        </dialog>
      </header>
    </>
  )
}
