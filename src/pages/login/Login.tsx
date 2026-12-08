import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Theme } from '../../features/theme/useTheme'
import { Icon } from '../../components/ui/Icon'
import { LiquidGlassDefs } from '../../components/ui/LiquidGlassDefs'
import { readPreference, writePreference } from '../../lib/preferences'
import { contact } from '../../config/contact'
import { api, type User } from '../../lib/api'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { checkSession, signedIn } from '../../store/authSlice'
import logo from '../../assets/images/LOGO.png'
import './login.css'

const copy = {
  vi: {
    title: 'Đăng nhập', home: 'Về trang chủ', eyebrow: 'Ý TƯỞNG MỚI. HÀNH TRÌNH TIẾP NỐI.',
    headline: 'Mỗi lần trở lại,', highlight: 'một bước tiến xa.',
    intro: 'Một không gian để kết nối, sáng tạo và tiếp tục hiện thực hóa những ý tưởng của bạn.',
    craft: 'Thiết kế có chủ đích. Chế tác bằng code.', workspace: 'KHÔNG GIAN CỦA BẠN',
    welcome: 'Chào mừng trở lại.', subtitle: 'Đăng nhập để tiếp tục hành trình cùng HAMO$.',
    email: 'Địa chỉ email', password: 'Mật khẩu', passwordPlaceholder: 'Nhập mật khẩu của bạn',
    show: 'Hiện mật khẩu', hide: 'Ẩn mật khẩu', remember: 'Ghi nhớ email', forgot: 'Quên mật khẩu?',
    submit: 'Đăng nhập', help: 'Bạn cần hỗ trợ truy cập?', support: 'Liên hệ HAMO$',
    note: 'Không gian dành cho những ý tưởng đang thành hình.',
    privacy: 'Mật khẩu của bạn không được lưu trên trình duyệt.',
  },
  en: {
    title: 'Sign in', home: 'Back to home', eyebrow: 'NEW IDEAS. THE JOURNEY CONTINUES.',
    headline: 'Every return,', highlight: 'a step forward.',
    intro: 'A space to connect, create, and keep bringing your ideas to life.',
    craft: 'Designed with intention. Crafted with code.', workspace: 'YOUR SPACE',
    welcome: 'Welcome back.', subtitle: 'Sign in to continue your journey with HAMO$.',
    email: 'Email address', password: 'Password', passwordPlaceholder: 'Enter your password',
    show: 'Show password', hide: 'Hide password', remember: 'Remember email', forgot: 'Forgot password?',
    submit: 'Sign in', help: 'Need help getting access?', support: 'Contact HAMO$',
    note: 'A space for ideas taking shape.',
    privacy: 'Your password is not saved in the browser.',
  },
}

export function Login({ theme, toggleTheme }: { theme: Theme; toggleTheme: () => void }) {
  const { t, i18n } = useTranslation()
  const dispatch = useAppDispatch()
  const authStatus = useAppSelector((state) => state.auth.status)
  const text = copy[i18n.resolvedLanguage === 'en' ? 'en' : 'vi']
  const [email, setEmail] = useState(() => readPreference('hamos-login-email') || '')
  const [remember, setRemember] = useState(() => Boolean(readPreference('hamos-login-email')))
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const supportUrl = `${contact[0].url}?subject=${encodeURIComponent('HAMO$ — Hỗ trợ đăng nhập / Sign-in support')}`

  useEffect(() => {
    document.title = `${text.title} — HAMO$`
  }, [text.title])

  useEffect(() => {
    if (authStatus === 'idle') void dispatch(checkSession())
    if (authStatus === 'authenticated') window.location.replace('/dashboard')
  }, [authStatus, dispatch])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const result = await api<{ user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email: email.trim(), password: form.get('password') }) })
      dispatch(signedIn(result.user))
      writePreference('hamos-login-email', remember ? email.trim() : '')
      window.location.assign('/dashboard')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể đăng nhập.')
      setBusy(false)
    }
  }

  return (
    <div className="login-page">
      <LiquidGlassDefs />
      <a className="skip-link" href="#main">{t('skip')}</a>
      <header className="login-header liquid-glass">
        <a className="brand-lockup" href="/" aria-label="HAMO$">
          <img src={logo} alt="" width="56" height="56" />
          <span className="wordmark">HAMO<span>$</span></span>
        </a>
        <a className="login-home" href="/">{text.home}</a>
        <div className="login-tools">
          <button className="language-button" aria-label={t('switchLanguage')}
            onClick={() => void i18n.changeLanguage(i18n.resolvedLanguage === 'vi' ? 'en' : 'vi')}>
            {i18n.resolvedLanguage?.toUpperCase()}<span aria-hidden="true">↔</span>
          </button>
          <button className="icon-button" onClick={toggleTheme} aria-label={t(theme === 'dark' ? 'light' : 'dark')}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </header>

      <main id="main" className="login-main" tabIndex={-1}>
        <section className="login-intro" aria-labelledby="login-intro-title">
          <p className="eyebrow">{text.eyebrow}</p>
          <h1 id="login-intro-title">{text.headline}<br /><span>{text.highlight}</span></h1>
          <p className="login-description">{text.intro}</p>
          <div className="login-art" aria-hidden="true">
            <div className="login-orbit login-orbit-one" />
            <div className="login-orbit login-orbit-two" />
            <span className="login-art-bracket">&#123;</span>
            <div className="login-art-tile liquid-glass"><img src={logo} alt="" /></div>
            <span className="login-art-bracket">&#125;</span>
            <span className="login-art-caption">&lt; ideas become reality /&gt;</span>
          </div>
          <p className="login-craft"><span aria-hidden="true">✳</span>{text.craft}</p>
        </section>

        <section className="login-card liquid-glass" aria-labelledby="login-title">
          <div className="login-card-inner">
            <div className="login-card-top"><span className="mono">HAMO$ / {text.workspace}</span><Icon name="focus" /></div>
            <h2 id="login-title">{text.welcome}</h2>
            <p className="login-subtitle">{text.subtitle}</p>
            <form onSubmit={submit} className="login-form">
              <div className="login-field">
                <label htmlFor="login-email">{text.email}</label>
                <div className="login-input-wrap">
                  <Icon name="mail" />
                  <input id="login-email" name="email" type="email" autoComplete="username" placeholder="you@example.com"
                    value={email} onChange={(event) => { setEmail(event.target.value); setError('') }} maxLength={254} required />
                </div>
              </div>
              <div className="login-field">
                <label htmlFor="login-password">{text.password}</label>
                <div className="login-input-wrap">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
                  </svg>
                  <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
                    placeholder={text.passwordPlaceholder} onChange={() => setError('')} maxLength={256} required />
                  <button type="button" className="login-password-toggle" aria-label={showPassword ? text.hide : text.show}
                    aria-controls="login-password" aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
                      {showPassword && <path d="m3 3 18 18" />}
                    </svg>
                  </button>
                </div>
              </div>
              <div className="login-options">
                <label className="login-remember"><input type="checkbox" checked={remember} onChange={(event) => {
                  setRemember(event.target.checked)
                  if (!event.target.checked) writePreference('hamos-login-email', '')
                }} />{text.remember}</label>
                <a href={supportUrl}>{text.forgot}</a>
              </div>
              <button className="login-submit" type="submit" disabled={busy}>{busy ? (i18n.resolvedLanguage === 'en' ? 'Signing in…' : 'Đang đăng nhập…') : text.submit}</button>
              {error && <p className="login-notice" role="alert">{error}</p>}
            </form>
            <p className="login-support">{text.help} <a href={supportUrl}>{text.support}</a></p>
            <div className="login-card-note"><Icon name="shield" /><span>{text.privacy}</span></div>
          </div>
        </section>
      </main>
      <footer className="login-footer"><span>© {new Date().getFullYear()} HAMO$</span><span>{text.note}</span></footer>
    </div>
  )
}
