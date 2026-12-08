import type { ReactNode } from 'react'
import { HMCard } from './HM-Card'

export function HMStatCard({ icon, label, value, note, prominent = false }: { icon: ReactNode; label: string; value: string; note: string; prominent?: boolean }) {
  return <HMCard className={`hm-stat-card dash-stat ${prominent ? 'prominent' : ''}`}>
    <div className="dash-stat-heading"><p>{label}</p><span className="dash-stat-icon">{icon}</span></div>
    <strong className="hm-stat-value">{value}</strong><span className="hm-stat-note">{note}</span>
  </HMCard>
}
