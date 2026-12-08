import { useId } from 'react'

/** Decorative weather artwork; the adjacent text carries the accessible condition. */
export function HMWeatherArt({ kind, className = '' }: { kind: string; className?: string }) {
  const id = useId().replace(/:/g, '')
  const cloud = !['sun', 'moon'].includes(kind)
  return <svg className={`hm-weather-art ${className}`} width="112" height="96" viewBox="0 0 112 96" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-sun`} x1="23" y1="13" x2="65" y2="60" gradientUnits="userSpaceOnUse"><stop stopColor="#FFE99C" /><stop offset=".5" stopColor="#FFD15C" /><stop offset="1" stopColor="#FF9D38" /></linearGradient>
      <linearGradient id={`${id}-cloud`} x1="49" y1="30" x2="71" y2="77" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFFFF" /><stop offset=".5" stopColor="#EDF3FC" /><stop offset="1" stopColor="#AEBFD8" /></linearGradient>
      <linearGradient id={`${id}-rain`} x1="0" y1="72" x2="0" y2="91" gradientUnits="userSpaceOnUse"><stop stopColor="#74D7FF" /><stop offset="1" stopColor="#398DEB" /></linearGradient>
      <linearGradient id={`${id}-moon`} x1="31" y1="18" x2="72" y2="67" gradientUnits="userSpaceOnUse"><stop stopColor="#FFF5CF" /><stop offset="1" stopColor="#D8C99A" /></linearGradient>
      <filter id={`${id}-shadow`} x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#243753" floodOpacity=".2" /></filter>
    </defs>
    {(kind === 'sun' || kind === 'partly-cloudy') && <g>
      <g stroke="#FFC451" strokeWidth="3" strokeLinecap="round"><path d="M41 8v5M41 65v5M11 39h5M66 39h5M20 18l4 4M59 57l4 4M20 60l4-4M59 21l4-4" /></g>
      <circle cx="41" cy="39" r="22" fill={`url(#${id}-sun)`} filter={`url(#${id}-shadow)`} />
    </g>}
    {kind === 'moon' && <g filter={`url(#${id}-shadow)`}><path d="M70 59A29 29 0 0 1 42 18a29 29 0 1 0 28 41Z" fill={`url(#${id}-moon)`} /><path d="m78 20 2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM91 44l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#E6D693" /></g>}
    {cloud && <path d="M33 72a17 17 0 1 1 1-34 24 24 0 0 1 45-3 18.5 18.5 0 1 1 4 37H33Z" fill={`url(#${id}-cloud)`} stroke="#FFFFFF" strokeOpacity=".7" filter={`url(#${id}-shadow)`} />}
    {kind === 'rain' && <g stroke={`url(#${id}-rain)`} strokeWidth="4" strokeLinecap="round"><path d="m39 78-4 10M57 78l-4 10M75 78l-4 10" /></g>}
    {kind === 'storm' && <path d="m60 62-15 20h12l-5 13 20-24H60l6-9Z" fill="#FFC542" stroke="#FFE99C" strokeLinejoin="round" />}
    {kind === 'snow' && <g stroke="#6BCDE6" strokeWidth="2" strokeLinecap="round"><path d="M39 78v12m-5-9 10 6m-10 0 10-6M70 78v12m-5-9 10 6m-10 0 10-6" /></g>}
  </svg>
}
