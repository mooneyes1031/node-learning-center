import type { SearchItem } from '@/types/content'
import { allLessons, courseModules } from '@/data/courses'
import { projects } from '@/data/projects'
import { allCommands } from '@/data/commands'
import { handbookPhases, handbookRoutes } from '@/data/handbook'
import { opsLayers } from '@/data/opsHandbook'
import { engineeringTopics } from '@/data/topics'
import { ecosystemCategories, ecosystemItems } from '@/data/ecosystem'
import { quizQuestions, quizSets } from '@/data/quizzes'
import { jsLabPacks, jsLabTasks } from '@/data/jsLabs'
import { checklistNotes } from '@/data/checklistNotes'
import { lessonBridges } from '@/data/lessonBridges'
import { lessonContexts } from '@/data/lessonContexts'
import { lessonPlainTalk } from '@/data/lessonPlainTalk'
import { troubleshootingPlain } from '@/data/troubleshootingPlain'
import { lessonBodyText } from '@/lib/lessonText'

const moduleName = new Map(courseModules.map((module) => [module.id, module.title]))
const lessonName = new Map(allLessons.map((lesson) => [lesson.slug, lesson.title]))
const labPackName = new Map(jsLabPacks.map((pack) => [pack.id, pack]))

export const searchIndex: SearchItem[] = [
  ...allLessons.map((lesson) => {
    const context = lessonContexts[lesson.slug]
    const plain = lessonPlainTalk[lesson.slug]
    const bridges = lessonBridges[lesson.slug] ?? []
    return {
      type: 'lesson' as const,
      title: lesson.title,
      subtitle: `${moduleName.get(lesson.moduleId) ?? '课程'} · ${lesson.minutes + (lesson.deepDive?.extraMinutes ?? 0)} 分钟 · ${lesson.level}`,
      href: `/learn/${lesson.slug}`,
      body: lessonBodyText(lesson),
      keywords: [
        lesson.summary,
        lesson.tags.join(' '),
        lesson.objectives.join(' '),
        context ? `${context.scene} ${context.why} ${context.where} ${context.role}` : '',
        plain ? `${plain.oneLiner} ${plain.analogy} ${plain.misconception}` : '',
        bridges
          .map(
            (bridge) =>
              `${bridge.focus} ${bridge.plain} ${bridge.terms
                .map((term) => `${term.term} ${term.meaning}`)
                .join(' ')} ${bridge.example}`,
          )
          .join(' '),
        lesson.deepDive?.scenario ?? '',
        lesson.deepDive?.troubleshooting.map((row) => `${row.symptom} ${row.likelyCause} ${row.action}`).join(' ') ?? '',
        (troubleshootingPlain[lesson.slug] ?? []).join(' '),
        lesson.deepDive?.checklist.join(' ') ?? '',
        (checklistNotes[lesson.slug] ?? []).join(' '),
        lesson.exercise.question,
        lesson.exercise.hint,
        lesson.exercise.answer,
        lesson.deepDive?.exercises
          .map((exercise) => `${exercise.question} ${exercise.hint} ${exercise.answer}`)
          .join(' ') ?? '',
      ].join(' '),
    }
  }),
  ...projects.map((project) => ({
    type: 'project' as const,
    title: project.title,
    subtitle: `${project.duration} · ${project.stack.join(' / ')}`,
    href: `/projects/${project.slug}`,
    keywords: [project.summary, project.outcomes.join(' '), project.stack.join(' '), project.runnable.label, project.runnable.detail].join(' '),
  })),
  ...allCommands.map((command) => ({
    type: 'command' as const,
    title: command.command,
    subtitle: `${command.categoryName} · ${command.description}`,
    href: `/commands?q=${encodeURIComponent(command.command)}`,
    keywords: `${command.syntax} ${command.description} ${command.example}`,
  })),
  {
    type: 'handbook',
    title: '实操手册：从第 0 步跑通 node-lab',
    subtitle: `${handbookRoutes.length} 条路线 · ${handbookPhases.length} 个阶段 · 路线 0 先补 JavaScript 前置 · TaskFlow、JobRunner、Pulse、Redis`,
    href: '/handbook',
    keywords: [
      '从哪里开始',
      '新手',
      'JavaScript 前置',
      '安装',
      '启动',
      'PostgreSQL',
      'worker',
      '验收',
      'demo:pulse',
      ...handbookRoutes.map((route) => `${route.label} ${route.title} ${route.description} ${route.bestFor}`),
      ...handbookPhases.map((phase) => `${phase.title} ${phase.goal} ${phase.output}`),
    ].join(' '),
  },
  ...opsLayers.map((layer) => ({
    type: 'ops' as const,
    title: `上线运维：${layer.title}`,
    subtitle: `${layer.items.length} 项检查 · ${layer.subtitle}`,
    href: `/ops#${layer.id}`,
    keywords: [
      layer.summary,
      layer.failure,
      ...layer.items.map((item) => `${item.title} ${item.why} ${item.how} ${item.accept}`),
    ].join(' '),
  })),
  ...engineeringTopics.map((topic) => ({
    type: 'topic' as const,
    title: `工程专题：${topic.title}`,
    subtitle: `${topic.category} · ${topic.minutes} 分钟 · ${topic.sections.length} 个分节`,
    href: `/topics/${topic.slug}`,
    keywords: [
      topic.subtitle,
      topic.summary,
      topic.scenario,
      topic.outcomes.join(' '),
      ...topic.sections.map(
        (section) =>
          `${section.title} ${section.why} ${section.how.join(' ')} ${section.accept}${section.code ? ` ${section.code.code}。` : ''}`,
      ),
      topic.checklist.map((action) => `${action.title} ${action.detail}`).join(' '),
      topic.pitfalls.join(' '),
    ].join(' '),
  })),
  {
    type: 'ecosystem' as const,
    title: 'Node 生态雷达：按目标选型',
    subtitle: `${ecosystemItems.length} 个项目 · ${ecosystemCategories.length} 个类别 · 站内对应课程`,
    href: '/ecosystem',
    keywords: ecosystemItems
      .map((item) => {
        const sentence = (text: string) => text.replace(/[。\s]+$/, '')
        return `${item.name}：${sentence(item.tagline)}。分类：${item.category}。是什么：${sentence(item.what)}。为什么值得看：${sentence(item.why)}。标签：${item.tags.join('、')}。`
      })
      .join(' '),
  },
  ...quizSets.map((set) => {
    const pool = quizQuestions.filter((question) => set.moduleIds.includes(question.moduleId))
    const modules = set.moduleIds
      .map((id) => moduleName.get(id) ?? id)
      .join(' · ')
    return {
      type: 'quiz' as const,
      title: `测验：${set.title}`,
      subtitle: `${set.count} 题 · ${set.level} · ${modules}`,
      href: `/quiz/${set.id}`,
      body: pool
        .map(
          (question) =>
            `${question.prompt} ${question.options.map((option) => option.text).join(' ')} ${question.explanation}`,
        )
        .join(' '),
      keywords: `${set.title} ${set.description} ${modules}`,
    }
  }),
  {
    type: 'practice' as const,
    title: 'JS 练习场：可运行测试的 JavaScript 任务',
    subtitle: `${jsLabPacks.length} 个题包 · ${jsLabTasks.length} 道任务 · 覆盖 JavaScript 前置全部 10 节`,
    href: '/practice',
    body: jsLabPacks.map((pack) => `${pack.label} ${pack.title} ${pack.description}`).join(' '),
    keywords: [
      'JS 练习场',
      'JavaScript 练习',
      '浏览器运行测试',
      'Web Worker',
      '参考答案',
      '测试全绿',
      ...jsLabPacks.map(
        (pack) =>
          `${pack.label} ${pack.title} ${pack.description} ${pack.lessonSlugs
            .map((slug) => lessonName.get(slug) ?? slug)
            .join(' ')}`,
      ),
    ].join(' '),
  },
  ...jsLabTasks.map((task) => {
    const pack = labPackName.get(task.packId)
    return {
      type: 'practice' as const,
      title: `JS 练习：${task.title}`,
      subtitle: `${pack?.label ?? task.packId} ${pack?.title ?? ''} · ${
        lessonName.get(task.lessonSlug) ?? task.lessonSlug
      } · ${task.level} · ${task.minutes} 分钟`,
      href: `/practice?task=${task.id}`,
      body: `${task.prompt} ${task.requirements.join(' ')}`,
      keywords: [
        task.entry,
        task.hint,
        task.explanation,
        task.starter,
        task.solution,
        task.tests.map((test) => test.name).join(' '),
      ].join(' '),
    }
  }),
]
