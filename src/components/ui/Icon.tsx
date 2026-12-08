type Props = { name: 'arrow' | 'sun' | 'moon' | 'menu' | 'close' | 'down' | 'heart' | 'focus' | 'bolt' | 'shield' | 'mail' | 'github' | 'linkedin' | 'telegram'; className?: string }
export function Icon({ name, className }: Props) {
  const paths = {
    arrow: 'M5 19 19 5M5 5h14v14',
    down: 'M12 4v16m-6-6 6 6 6-6',
    sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    moon: 'M20 14a8 8 0 0 1-10-10A8 8 0 1 0 20 14Z',
    menu: 'M4 8h16M4 16h16',
    close: 'm6 6 12 12M6 18 18 6',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
    focus: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    bolt: 'm13 2-9 12h7l-1 8 10-13h-8l1-7Z',
    shield: 'M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7l-9-4Zm-4 9 3 3 5-6',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-2 2 10 7L22 6',
    github: 'M9 19c-4.3 1.3-4.3-2.5-6-3m12 6v-3.9c0-1.1-.4-1.8-.8-2.2 2.7-.3 5.6-1.3 5.6-6A4.7 4.7 0 0 0 18.5 6c.1-.3.6-1.7-.1-3.5 0 0-1.1-.3-3.6 1.3a12.3 12.3 0 0 0-6.6 0C5.7 2.2 4.6 2.5 4.6 2.5 3.9 4.3 4.4 5.7 4.5 6a4.7 4.7 0 0 0-1.3 3.9c0 4.7 2.9 5.7 5.6 6-.4.4-.8 1.1-.8 2.2V22',
    linkedin: 'M4 9v12m0-18v.01M10 21V9h5v2c1-3 6-3 6 2v8m-6-7v7',
    telegram: 'm22 3-7 18-4-7-9-4 20-7ZM11 14 22 3',
  }
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
