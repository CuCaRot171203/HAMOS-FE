import { memo, useId, useMemo, useState } from 'react'

export type HMLinePoint = { at: string; value: number }
export const HMLineChart = memo(function HMLineChart({ points, title, unit = '', daily = false }: { points: readonly HMLinePoint[]; title: string; unit?: string; daily?: boolean }) {
  const id = useId().replace(/:/g, '')
  const [active, setActive] = useState<number | null>(null)
  const values = useMemo(() => points.filter((p) => Number.isFinite(p.value) && Number.isFinite(Date.parse(p.at))).slice(-500), [points])
  const geometry = useMemo(() => {
    if (values.length < 2) return null
    const min = Math.min(...values.map((p) => p.value))
    const max = Math.max(...values.map((p) => p.value))
    const pad = (max - min || Math.abs(max) * .01 || 1) * .12
    const bottom = min - pad, top = max + pad
    const start = Date.parse(values[0].at), end = Date.parse(values.at(-1)!.at)
    const coordinates = values.map((p, i) => ({ x: 58 + (end > start ? (Date.parse(p.at) - start) / (end - start) : i / (values.length - 1)) * 394, y: 20 + (top - p.value) / (top - bottom) * 150 }))
    return { coordinates, path: coordinates.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' '), ticks: [top, (top + bottom) / 2, bottom], down: values.at(-1)!.value < values[0].value }
  }, [values])
  const index = Math.min(active ?? values.length - 1, values.length - 1)
  const point = values[index]
  const formatValue = (value: number) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2, notation: Math.abs(value) >= 100000 ? 'compact' : 'standard' }).format(value)
  const formatTime = (at: string) => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', ...(daily ? { day: '2-digit', month: '2-digit' } as const : { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } as const) }).format(new Date(at))
  if (!geometry || !point) return <p className="hm-chart-empty" role="status">Chưa đủ dữ liệu để vẽ biểu đồ.</p>
  const current = geometry.coordinates[index]
  return <figure className={`hm-line-chart ${geometry.down ? 'is-down' : ''}`}>
    <figcaption>{title}</figcaption><div className="hm-chart-readout"><span>{formatTime(point.at)}</span><strong>{new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(point.value)} {unit}</strong></div>
    <svg viewBox="0 0 470 210" role="img" tabIndex={0} aria-label={`${title}, ${values.length} điểm. Dùng phím mũi tên trái phải để xem giá.`} onPointerLeave={() => setActive(null)} onPointerMove={(event) => {
      const bounds = event.currentTarget.getBoundingClientRect()
      const x = (event.clientX - bounds.left) / bounds.width * 470
      let nearest = 0
      for (let i = 1; i < geometry.coordinates.length; i++) if (Math.abs(geometry.coordinates[i].x - x) < Math.abs(geometry.coordinates[nearest].x - x)) nearest = i
      setActive(nearest)
    }} onKeyDown={(event) => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); setActive(Math.max(0, Math.min(values.length - 1, index + (event.key === 'ArrowLeft' ? -1 : 1)))) } }}>
      <defs><linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".18" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
      {geometry.ticks.map((value, i) => <g key={i} aria-hidden="true"><path className="hm-chart-grid" d={`M58 ${20 + i * 75}H452`} /><text className="hm-chart-label" x="50" y={25 + i * 75} textAnchor="end">{formatValue(value)}</text></g>)}
      <path d={`${geometry.path}L452,170L58,170Z`} fill={`url(#${id}-fill)`} />
      <path d={geometry.path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path className="hm-chart-crosshair" d={`M${current.x},20V170`} /><circle cx={current.x} cy={current.y} r="4" fill="currentColor" />
      <text className="hm-chart-label" x="58" y="198">{formatTime(values[0].at)}</text><text className="hm-chart-label" x="452" y="198" textAnchor="end">{formatTime(values.at(-1)!.at)}</text>
    </svg>
  </figure>
})
