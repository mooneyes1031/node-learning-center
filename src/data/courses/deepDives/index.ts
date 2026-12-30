import type { LessonDeepDive } from '@/types/content'
import { javascriptDeepDives } from './javascript'
import { runtimeDeepDives } from './runtime'
import { asyncDeepDives } from './async'
import { httpDeepDives } from './http'
import { dataDeepDives } from './data'
import { securityDeepDives } from './security'
import { qualityDeepDives } from './quality'
import { performanceDeepDives } from './performance'
import { productionDeepDives } from './production'
import { advancedDeepDives } from './advanced'

export const deepDives: Record<string, LessonDeepDive> = {
  ...javascriptDeepDives,
  ...runtimeDeepDives,
  ...asyncDeepDives,
  ...httpDeepDives,
  ...dataDeepDives,
  ...securityDeepDives,
  ...qualityDeepDives,
  ...performanceDeepDives,
  ...productionDeepDives,
  ...advancedDeepDives,
}
