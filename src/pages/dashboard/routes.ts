export const dashboardPaths = { overview: '/dashboard', tasks: '/work', events: '/timeline', transactions: '/finance', mmo: '/mmo', content: '/content', video: '/video-studio', automation: '/automation' } as const
export type DashboardView = keyof typeof dashboardPaths
const trimPath = (path: string) => path.replace(/\/+$/, '') || '/'
export function isDashboardPath(path: string): boolean { return Object.values(dashboardPaths).some((value) => value === trimPath(path)) }
export function resolveDashboardView(pathname: string, hash = ''): DashboardView | null {
  const path = trimPath(pathname)
  const legacy = hash.slice(1)
  if (path === '/dashboard' && Object.hasOwn(dashboardPaths, legacy)) return legacy as DashboardView
  return (Object.keys(dashboardPaths) as DashboardView[]).find((view) => dashboardPaths[view] === path) || null
}
export function canonicalDashboardUrl(pathname: string, search = '', hash = ''): string | null {
  const view = resolveDashboardView(pathname, hash)
  if (!view) return null
  const legacy = trimPath(pathname) === '/dashboard' && Object.hasOwn(dashboardPaths, hash.slice(1))
  return `${dashboardPaths[view]}${search}${legacy ? '' : hash}`
}
