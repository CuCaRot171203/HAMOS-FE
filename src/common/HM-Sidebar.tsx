import { HMButton } from './HM-Button'
import { HMIcon } from './HM-Icon'
import { HMTooltip } from './HM-Tooltip'

export type HMSidebarItem = { id: string; title: string; href: string; count?: number }
export function HMSidebar({ items, active, collapsed, onToggle, logo }: {
  items: HMSidebarItem[]; active: string; collapsed: boolean; onToggle: () => void;
  logo: string;
}) {
  const toggleLabel = collapsed ? 'Mở rộng' : 'Thu gọn'
  return <aside id="dashboard-sidebar" className="hm-sidebar dash-sidebar liquid-glass" aria-label="Thanh điều hướng cá nhân">
    <a className="brand-lockup" href="/" aria-label="HAMO$ — Trang chủ"><img src={logo} alt="" width="48" height="48" /><span className="dash-brand-copy"><span className="wordmark">HAMO<span>$</span></span><span>Không gian riêng</span></span></a>
    <nav aria-label="Quản lý cá nhân">{items.map((item) => <HMTooltip key={item.id} title={collapsed ? item.title : undefined}><a aria-label={item.title} href={item.href} className={active === item.id ? 'active' : ''} aria-current={active === item.id ? 'page' : undefined}>
      <HMIcon name={item.id} /><span className="dash-nav-label">{item.title}</span>{Boolean(item.count) && <small>{item.count}</small>}
    </a></HMTooltip>)}</nav>
    <div className="dash-side-bottom">
      <HMTooltip title={collapsed ? toggleLabel : undefined}><HMButton type="text" className="dash-sidebar-toggle" aria-expanded={!collapsed} aria-controls="dashboard-sidebar" aria-label={toggleLabel} onClick={onToggle}>
        <HMIcon name={collapsed ? 'expand' : 'collapse'} /><span className="dash-collapse-label">{toggleLabel}</span>
      </HMButton></HMTooltip>
    </div>
  </aside>
}
