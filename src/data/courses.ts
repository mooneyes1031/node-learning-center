import type { CourseModule, Lesson } from '@/types/content'
import { javascriptLessons } from './courses/javascript'
import { runtimeLessons } from './courses/runtime'
import { asyncLessons } from './courses/async'
import { httpLessons } from './courses/http'
import { dataLessons } from './courses/data'
import { securityLessons } from './courses/security'
import { qualityLessons } from './courses/quality'
import { performanceLessons } from './courses/performance'
import { productionLessons } from './courses/production'
import { advancedLessons } from './courses/advanced'
import { deepDives } from './courses/deepDives'

const baseLessons: Lesson[] = [
  ...javascriptLessons,
  ...runtimeLessons,
  ...asyncLessons,
  ...httpLessons,
  ...dataLessons,
  ...securityLessons,
  ...qualityLessons,
  ...performanceLessons,
  ...productionLessons,
  ...advancedLessons,
]

const lessons: Lesson[] = baseLessons.map((lesson) => ({
  ...lesson,
  deepDive: deepDives[lesson.slug],
}))

const moduleMeta: Array<Omit<CourseModule, 'lessons'>> = [
  {
    id: 'javascript',
    order: 0,
    label: '00 / JAVASCRIPT 前置',
    title: 'JavaScript 前置',
    description: '从值、函数、对象、闭包到 Promise、超时与事件循环，补齐写 Node.js 前必须有的语言直觉。',
    accent: '#8a6b1f',
  },
  {
    id: 'runtime',
    order: 1,
    label: '01 / RUNTIME',
    title: 'Node.js 运行时',
    description: '从 V8、libuv、模块系统到标准库，建立“什么时候该用 Node”的判断力。',
    accent: '#2f7d32',
  },
  {
    id: 'async',
    order: 2,
    label: '02 / ASYNC',
    title: '异步与流',
    description: '事件循环、Promise、取消、背压和 Worker，写好高并发代码的底层功。',
    accent: '#176b5b',
  },
  {
    id: 'http',
    order: 3,
    label: '03 / HTTP & API',
    title: 'HTTP 与 API 设计',
    description: '从请求生命周期到 Fastify、REST 契约、分页和幂等，做出可维护的接口。',
    accent: '#2b5f8a',
  },
  {
    id: 'data',
    order: 4,
    label: '04 / DATA',
    title: '数据层',
    description: 'PostgreSQL、事务、并发、缓存和任务队列，让数据在压力下仍然正确。',
    accent: '#8a5a18',
  },
  {
    id: 'security',
    order: 5,
    label: '05 / SECURITY',
    title: '认证与安全',
    description: '密码、会话、JWT、对象级授权和输入加固，把攻击面收窄。',
    accent: '#8a2f45',
  },
  {
    id: 'quality',
    order: 6,
    label: '06 / QUALITY',
    title: '测试与可观测性',
    description: '测试金字塔、结构化日志、指标、追踪和 SLO，让系统可以被验证和解释。',
    accent: '#5b4a8a',
  },
  {
    id: 'performance',
    order: 7,
    label: '07 / PERFORMANCE',
    title: '性能与扩展',
    description: '用数据定位瓶颈，再决定 Worker、Cluster、缓存还是队列。',
    accent: '#a34d1f',
  },
  {
    id: 'production',
    order: 8,
    label: '08 / PRODUCTION',
    title: '部署与运维',
    description: '优雅关闭、Docker、迁移、滚动发布和回滚，把代码交付成服务。',
    accent: '#44515e',
  },
  {
    id: 'advanced',
    order: 9,
    label: '09 / ADVANCED',
    title: '高级工程专题',
    description: '基础篇之后按需深入：V8 内存、查询优化、分布式一致性与身份协议。',
    accent: '#4b3f8f',
  },
]

export const courseModules: CourseModule[] = moduleMeta.map((module) => ({
  ...module,
  lessons: lessons
    .filter((lesson) => lesson.moduleId === module.id)
    .sort((left, right) => left.order - right.order),
}))

export const allLessons: Lesson[] = courseModules.flatMap((module) => module.lessons)

export function findLesson(slug: string): Lesson | undefined {
  return allLessons.find((lesson) => lesson.slug === slug)
}

export function findModule(id: string): CourseModule | undefined {
  return courseModules.find((module) => module.id === id)
}

export function lessonNeighbors(slug: string): {
  previous: Lesson | null
  next: Lesson | null
} {
  const index = allLessons.findIndex((lesson) => lesson.slug === slug)
  return {
    previous: index > 0 ? allLessons[index - 1] : null,
    next: index >= 0 && index < allLessons.length - 1 ? allLessons[index + 1] : null,
  }
}

export const totalLessonMinutes = allLessons.reduce(
  (sum, lesson) => sum + lesson.minutes + (lesson.deepDive?.extraMinutes ?? 0),
  0,
)
