export type ProjectId = 'form' | 'matcha' | 'orbit'
export interface Project {
  id: ProjectId
  number: string
  technologies: string[]
  kind: 'concept'
  featured?: boolean
}
