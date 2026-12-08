import type { Project } from './types'
export const projects: Project[] = [
  {
    id: 'form',
    number: '01',
    kind: 'concept',
    featured: true,
    technologies: ['React', 'TypeScript', 'CSS'],
  },
  {
    id: 'matcha',
    number: '02',
    kind: 'concept',
    technologies: ['React', 'TypeScript', 'REST API'],
  },
  { id: 'orbit', number: '03', kind: 'concept', technologies: ['React', 'TypeScript'] },
]
