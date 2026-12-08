import { HMButton } from './HM-Button'
import { HMIcon } from './HM-Icon'
import type { HMThemeMode } from './hm-theme'

export function HMTopbar({ name, theme, onToggleTheme, onAccountClick, accountOpen }: { name?: string; theme: HMThemeMode; onToggleTheme: () => void; onAccountClick: () => void; accountOpen?: boolean }) {
  return <header className="hm-topbar" aria-label="Tài khoản và giao diện">
    <div><HMButton type="text" className="icon-button" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Chuyển sang sáng' : 'Chuyển sang tối'} icon={<HMIcon name={theme === 'dark' ? 'sun' : 'moon'} />} />
      <HMButton type="text" className="hm-account-button" aria-label="Mở tài khoản cá nhân" aria-haspopup="dialog" aria-expanded={accountOpen} onClick={onAccountClick}>
        <span className="dash-avatar" aria-hidden="true">{name?.charAt(0).toUpperCase() || 'H'}</span><span className="dash-user">{name || 'Tài khoản cá nhân'}</span>
      </HMButton>
    </div>
  </header>
}
