import { useTranslation } from 'react-i18next'
import { Header } from './components/layout/Header'
import { Home } from './pages/home/Home'
import { useTheme } from './features/theme/useTheme'
import { SceneStage } from './three/SceneStage'
import { LiquidGlassDefs } from './components/ui/LiquidGlassDefs'
import { SmoothScroll } from './app/SmoothScroll'
import { CursorGlow } from './components/ui/CursorGlow'
import { Login } from './pages/login/Login'
import { Dashboard } from './pages/dashboard/Dashboard'
import { isDashboardPath } from './pages/dashboard/routes'
import { HMProvider } from './common'
import './i18n'
import './App.css'
import './styles/developer-art.css'
import './styles/liquid-glass.css'
import './styles/immersive.css'
export default function App() {
  const { t } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  if (isDashboardPath(window.location.pathname)) {
    return <HMProvider theme={theme}><Dashboard theme={theme} toggleTheme={toggleTheme} /></HMProvider>
  }
  if (window.location.pathname.replace(/\/+$/, '') === '/login') {
    return <Login theme={theme} toggleTheme={toggleTheme} />
  }
  return (
    <>
      <div id="top" aria-hidden="true" />
      <SmoothScroll />
      <CursorGlow />
      <LiquidGlassDefs />
      <a
        className="skip-link"
        href="#main"
        onClick={() => document.getElementById('main')?.focus({ preventScroll: true })}
      >
        {t('skip')}
      </a>
      <Header theme={theme} toggleTheme={toggleTheme} />
      <SceneStage theme={theme} />
      <Home />
    </>
  )
}
