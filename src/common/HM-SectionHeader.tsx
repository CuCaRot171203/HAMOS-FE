export function HMSectionHeader({ title, subtitle, href }: { title: string; subtitle?: string; href?: string }) {
  return <header className="hm-section-header dash-panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{href && <a href={href}>Xem tất cả</a>}</header>
}
