import type { Project } from '@/types/content'
import { taskflowProject } from './projects/taskflow'
import { realtimeChatProject } from './projects/realtime'
import { fileVaultProject } from './projects/file-vault'
import { jobRunnerProject } from './projects/jobs'

export const projects: Project[] = [
  taskflowProject,
  realtimeChatProject,
  fileVaultProject,
  jobRunnerProject,
]

export function findProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
