import { useEffect, useState } from 'react'
import { projects } from './data'
import type { ProjectId } from './types'

type Translation = {
  title: string
  description: string
}

type PortfolioProject = {
  id: string
  artwork: ProjectId
  technologies: string[]
  translations?: Record<'en' | 'vi', Translation>
}

const localProjects: PortfolioProject[] = projects.map((project) => ({
  ...project,
  artwork: project.id,
}))

export function usePortfolioProjects() {
  const [portfolio, setPortfolio] = useState(localProjects)

  useEffect(() => {
    const base = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')
    if (!base) return

    const controller = new AbortController()
    void (async () => {
      try {
        const response = await fetch(`${base}/api/projects`, { signal: controller.signal })
        if (!response.ok) throw new Error('Project API unavailable')
        const data: PortfolioProject[] = await response.json()
        if (Array.isArray(data) && !controller.signal.aborted) setPortfolio(data)
      } catch {
        // Keep the bundled projects while the API is unavailable.
      }
    })()
    return () => controller.abort()
  }, [])

  return portfolio
}
