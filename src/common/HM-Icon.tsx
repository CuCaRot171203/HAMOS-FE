const paths: Record<string, string> = {
  swap: 'M4 7h16M16 3l4 4-4 4M20 17H4M8 13l-4 4 4 4',
  sunrise: 'M12 2v3M4.9 7l2.2 2.2M19.1 7l-2.2 2.2M2 16h20M5 20h14M7 16a5 5 0 0 1 10 0M9 5l3-3 3 3',
  sunset: 'M12 2v6M9 5l3 3 3-3M4.9 9l2.2 2.2M19.1 9l-2.2 2.2M2 18h20M5 22h14M7 18a5 5 0 0 1 10 0',
  info: 'M12 11v6M12 7v.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  wind: 'M3 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 16h5a3 3 0 1 1-3 3',
  humidity: 'M12 2s-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13ZM8 15a4 4 0 0 0 4 4',
  thermometer: 'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0ZM12 8v10',
  cloud: 'M7 18h11a4 4 0 0 0 .5-8A6 6 0 0 0 7 8a5 5 0 0 0 0 10Z',
  rain: 'M5 14a4 4 0 0 1 1-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 2 9M8 16l-1 4M13 16l-1 4M18 16l-1 4',
  snow: 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3',
  storm: 'M5 14a4 4 0 0 1 1-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 2 9M13 12l-4 6h4l-1 5 5-8h-4Z',
  refresh: 'M20 7v5h-5M4 17v-5h5M5.5 7a8 8 0 0 1 13-1L20 9M4 15l1.5 3a8 8 0 0 0 13-1',
  overview: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  tasks: 'M9 5h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9M3 4l2 2 4-4M10 12h6M10 16h6',
  events: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2M7 14h3M14 14h3M7 17h3',
  transactions: 'M21 8H5a2 2 0 0 1 0-4h13v4M5 8H3v12h18V8M16 12h5v4h-5z',
  mmo: 'M12 2L2 7l10 5 10-5-10-5ZM2 17l10 5 10-5M2 12l10 5 10-5',
  income: 'M3 17l6-6 4 4 8-10M15 5h6v6', expense: 'M3 7l6 6 4-4 8 10M15 19h6v-6',
  plus: 'M12 5v14M5 12h14', collapse: 'M3 4h18v16H3zM9 4v16M16 9l-3 3 3 3',
  expand: 'M3 4h18v16H3zM9 4v16M14 9l3 3-3 3', logout: 'M9 4H4v16h5M9 12h12M17 8l4 4-4 4',
  focus: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  moon: 'M20 14a8 8 0 0 1-10-10A8 8 0 1 0 20 14Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
}
export function HMIcon({ name, className = '' }: { name: string; className?: string }) {
  return <svg className={`hm-icon dash-icon ${className}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.overview} /></svg>
}
