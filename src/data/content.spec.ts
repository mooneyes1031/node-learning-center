import { describe, expect, it } from 'vitest'
import {
  allLessons,
  courseModules,
  findLesson,
  findModule,
  lessonNeighbors,
  totalLessonMinutes,
} from './courses'
import { findQuizSet, quizQuestions, quizSets } from './quizzes'
import { jsLabPacks, jsLabTasks } from './jsLabs'
import { findProject, projects } from './projects'
import { allCommands, cheatCategories, findCommand } from './commands'
import { handbookPhases, handbookRoutes, handbookTroubles, handbookWeek } from './handbook'
import { findOpsLayer, opsItemCount, opsLayers } from './opsHandbook'
import {
  engineeringTopics,
  findTopic,
  topicActionCount,
  topicNeighbors,
  topicSectionCount,
  topicsForLesson,
} from './topics'
import { checklistNotes } from './checklistNotes'
import { lessonBridges } from './lessonBridges'
import { lessonContexts } from './lessonContexts'
import { lessonPlainTalk } from './lessonPlainTalk'
import { troubleshootingPlain } from './troubleshootingPlain'
import { searchIndex } from '@/lib/searchIndex'
import { searchItems, searchItemsDetailed } from '@/lib/search'

describe('course data', () => {
  it('contains ten modules with the JavaScript foundation first and the expected lesson distribution', () => {
    expect(courseModules.map((module) => module.id)).toEqual([
      'javascript',
      'runtime',
      'async',
      'http',
      'data',
      'security',
      'quality',
      'performance',
      'production',
      'advanced',
    ])
    expect(courseModules.map((module) => module.order)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(courseModules.map((module) => module.lessons.length)).toEqual([
      10, 4, 4, 3, 3, 3, 3, 2, 2, 4,
    ])
    expect(allLessons).toHaveLength(38)
    expect(allLessons[0]?.slug).toBe('js-values')
    expect(courseModules[0]?.label).toContain('JAVASCRIPT')
    expect(totalLessonMinutes).toBeGreaterThan(600)
  })

  it('has unique slugs and globally sequential order', () => {
    expect(new Set(allLessons.map((lesson) => lesson.slug)).size).toBe(allLessons.length)
    for (const module of courseModules) {
      expect(module.lessons.map((lesson) => lesson.order)).toEqual(
        Array.from({ length: module.lessons.length }, (_, index) => index + 1),
      )
    }
  })

  it('gives every lesson objectives, content, tags and an exercise', () => {
    for (const lesson of allLessons) {
      expect(lesson.title.length).toBeGreaterThan(0)
      expect(lesson.summary.length).toBeGreaterThan(0)
      expect(lesson.minutes).toBeGreaterThan(0)
      expect(lesson.objectives.length).toBeGreaterThan(0)
      expect(lesson.tags.length).toBeGreaterThan(0)
      expect(lesson.blocks.length).toBeGreaterThan(0)
      expect(lesson.exercise.question.length).toBeGreaterThan(0)
      expect(lesson.exercise.hint.length).toBeGreaterThan(0)
      expect(lesson.exercise.answer.length).toBeGreaterThan(0)
    }
  })

  it('explains why every lesson matters, where it is used and what it does', () => {
    expect(Object.keys(lessonContexts)).toHaveLength(allLessons.length)
    for (const lesson of allLessons) {
      const context = lessonContexts[lesson.slug]
      expect(context, lesson.slug).toBeDefined()
      expect(context!.scene.length).toBeGreaterThan(20)
      expect(context!.why.length).toBeGreaterThan(30)
      expect(context!.where.length).toBeGreaterThan(10)
      expect(context!.role.length).toBeGreaterThan(20)
    }
    expect(Object.keys(lessonContexts).sort()).toEqual(allLessons.map((lesson) => lesson.slug).sort())
  })

  it('gives every lesson a plain-language explanation, analogy and misconception', () => {
    expect(Object.keys(lessonPlainTalk)).toHaveLength(allLessons.length)
    for (const lesson of allLessons) {
      const plain = lessonPlainTalk[lesson.slug]
      expect(plain, lesson.slug).toBeDefined()
      expect(plain!.oneLiner.length).toBeGreaterThan(20)
      expect(plain!.analogy.length).toBeGreaterThan(20)
      expect(plain!.misconception.length).toBeGreaterThan(20)
    }
    expect(Object.keys(lessonPlainTalk).sort()).toEqual(allLessons.map((lesson) => lesson.slug).sort())
  })

  it('bridges every dense paragraph with plain language, translated terms and a concrete example', () => {
    expect(Object.keys(lessonBridges).sort()).toEqual(allLessons.map((lesson) => lesson.slug).sort())
    for (const lesson of allLessons) {
      const bridges = lessonBridges[lesson.slug]
      expect(bridges, lesson.slug).toBeDefined()
      expect(bridges!.length, lesson.slug).toBeGreaterThan(0)
      const anchors = new Set<string>()
      for (const bridge of bridges!) {
        expect(bridge.focus.length, lesson.slug).toBeGreaterThan(4)
        expect(bridge.plain.length, lesson.slug).toBeGreaterThan(30)
        expect(bridge.example.length, lesson.slug).toBeGreaterThan(20)
        expect(bridge.terms.length, lesson.slug).toBeGreaterThanOrEqual(2)
        for (const term of bridge.terms) {
          expect(term.term.length, lesson.slug).toBeGreaterThan(0)
          expect(term.meaning.length, lesson.slug).toBeGreaterThan(8)
        }
        expect(anchors.has(bridge.anchor), `${lesson.slug} duplicate anchor`).toBe(false)
        anchors.add(bridge.anchor)
        const matches = lesson.blocks.filter(
          (block) => block.type === 'p' && block.text.includes(bridge.anchor),
        )
        expect(matches, `${lesson.slug}: ${bridge.anchor}`).toHaveLength(1)
      }
    }
  })

  it('adds a second bridge to the densest advanced lessons', () => {
    for (const slug of [
      'v8-memory',
      'postgres-indexes',
      'distributed-consistency',
      'oauth-oidc',
    ]) {
      expect(lessonBridges[slug]?.length, slug).toBeGreaterThanOrEqual(2)
    }
    const total = Object.values(lessonBridges).reduce((sum, bridges) => sum + bridges.length, 0)
    expect(total).toBeGreaterThanOrEqual(32)
  })

  it('gives every lesson a production deep dive with extra practice', () => {
    for (const lesson of allLessons) {
      expect(lesson.deepDive).toBeDefined()
      const deepDive = lesson.deepDive!
      expect(deepDive.extraMinutes).toBeGreaterThanOrEqual(10)
      expect(deepDive.scenario.length).toBeGreaterThan(40)
      expect(deepDive.troubleshooting.length).toBeGreaterThanOrEqual(3)
      expect(deepDive.checklist.length).toBeGreaterThanOrEqual(6)
      expect(deepDive.exercises.length).toBeGreaterThanOrEqual(2)
      expect(deepDive.references.length).toBeGreaterThanOrEqual(3)
      for (const row of deepDive.troubleshooting) {
        expect(row.symptom.length).toBeGreaterThan(0)
        expect(row.likelyCause.length).toBeGreaterThan(0)
        expect(row.action.length).toBeGreaterThan(0)
      }
      for (const exercise of deepDive.exercises) {
        expect(exercise.question.length).toBeGreaterThan(8)
        expect(exercise.hint.length).toBeGreaterThan(8)
        expect(exercise.answer.length).toBeGreaterThan(20)
        expect(exercise.answer).not.toBe(exercise.hint)
      }
    }
    expect(totalLessonMinutes).toBeGreaterThan(600)
  })

  it('explains every troubleshooting symptom in plain language before the technical cause', () => {
    expect(Object.keys(troubleshootingPlain).sort()).toEqual(
      allLessons.map((lesson) => lesson.slug).sort(),
    )
    for (const lesson of allLessons) {
      const rows = lesson.deepDive!.troubleshooting
      const plain = troubleshootingPlain[lesson.slug]
      expect(plain, lesson.slug).toHaveLength(rows.length)
      plain!.forEach((item, index) => {
        expect(item.length, `${lesson.slug}[${index}]`).toBeGreaterThan(15)
        expect(item, `${lesson.slug}[${index}]`).not.toBe(rows[index]!.likelyCause)
      })
    }
  })

  it('explains what every pre-launch checklist item is protecting against', () => {
    expect(Object.keys(checklistNotes).sort()).toEqual(
      allLessons.map((lesson) => lesson.slug).sort(),
    )
    for (const lesson of allLessons) {
      const notes = checklistNotes[lesson.slug]
      expect(notes, lesson.slug).toHaveLength(lesson.deepDive!.checklist.length)
      notes!.forEach((note, index) => {
        expect(note.length, `${lesson.slug}[${index}]`).toBeGreaterThan(15)
      })
    }
  })

  it('exposes the JavaScript foundation lessons in order', () => {
    expect(findModule('javascript')?.lessons.map((lesson) => lesson.slug)).toEqual([
      'js-values',
      'js-functions',
      'js-arrays-objects',
      'js-closures',
      'js-errors-json',
      'js-classes-modules',
      'js-promises',
      'js-async-timeout',
      'js-event-loop',
      'js-capstone',
    ])
    expect(findModule('advanced')?.label).toBe('09 / ADVANCED')
  })

  it('looks up lessons, modules and neighbors', () => {
    expect(findLesson('what-is-node')?.title).toContain('Node')
    expect(findLesson('js-promises')?.title).toContain('Promise')
    expect(findLesson('missing')).toBeUndefined()
    expect(findModule('runtime')?.lessons).toHaveLength(4)
    expect(lessonNeighbors(allLessons[0]!.slug).previous).toBeNull()
    expect(lessonNeighbors(allLessons[0]!.slug).next?.slug).toBe(allLessons[1]!.slug)
    expect(lessonNeighbors(allLessons.at(-1)!.slug).next).toBeNull()
  })
})

describe('quiz data', () => {
  it('contains 160 unique questions, sixteen in each module', () => {
    expect(quizQuestions).toHaveLength(160)
    expect(new Set(quizQuestions.map((question) => question.id)).size).toBe(quizQuestions.length)
    expect(new Set(quizQuestions.map((question) => question.moduleId))).toEqual(
      new Set([
        'javascript',
        'runtime',
        'async',
        'http',
        'data',
        'security',
        'quality',
        'performance',
        'production',
        'advanced',
      ]),
    )
    const counts = quizQuestions.reduce<Record<string, number>>((result, question) => {
      result[question.moduleId] = (result[question.moduleId] ?? 0) + 1
      return result
    }, {})
    expect(counts).toEqual({
      javascript: 16,
      runtime: 16,
      async: 16,
      http: 16,
      data: 16,
      security: 16,
      quality: 16,
      performance: 16,
      production: 16,
      advanced: 16,
    })
  })

  it('has valid options, answers and explanations', () => {
    for (const question of quizQuestions) {
      expect(question.options.length).toBeGreaterThanOrEqual(4)
      expect(question.correct.length).toBeGreaterThan(0)
      expect(question.explanation.length).toBeGreaterThan(0)
      expect(new Set(question.options.map((option) => option.id)).size).toBe(question.options.length)
      for (const answer of question.correct) {
        expect(question.options.some((option) => option.id === answer)).toBe(true)
      }
      if (question.type === 'single') expect(question.correct).toHaveLength(1)
      else expect(question.correct.length).toBeGreaterThan(1)
    }
  })

  it('balances correct answer positions across single-choice questions', () => {
    const counts: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 }
    for (const question of quizQuestions) {
      if (question.type !== 'single') continue
      const answer = question.correct[0] ?? ''
      counts[answer] = (counts[answer] ?? 0) + 1
    }
    for (const letter of ['a', 'b', 'c', 'd']) {
      expect(counts[letter] ?? 0).toBeGreaterThanOrEqual(10)
    }
  })

  it('has one set per module plus a balanced mixed challenge', () => {
    expect(quizSets.map((set) => set.id)).toEqual([
      'javascript',
      'runtime',
      'async',
      'http',
      'data',
      'security',
      'quality',
      'performance',
      'production',
      'advanced',
      'mixed',
    ])
    const javascript = quizSets.find((set) => set.id === 'javascript')
    expect(javascript?.moduleIds).toEqual(['javascript'])
    expect(javascript?.count).toBe(10)
    const mixed = quizSets.find((set) => set.id === 'mixed')
    expect(mixed?.count).toBe(32)
    expect(mixed?.description).toContain('160')
    expect(mixed?.moduleIds).toEqual([
      'javascript',
      'runtime',
      'async',
      'http',
      'data',
      'security',
      'quality',
      'performance',
      'production',
      'advanced',
    ])
    for (const set of quizSets) {
      const pool = quizQuestions.filter((question) => set.moduleIds.includes(question.moduleId))
      expect(pool.length).toBeGreaterThanOrEqual(set.count)
      expect(findQuizSet(set.id)).toBe(set)
    }
  })
})

describe('project data', () => {
  it('contains four complete projects with unique slugs', () => {
    expect(projects).toHaveLength(4)
    expect(new Set(projects.map((project) => project.slug)).size).toBe(projects.length)
    for (const project of projects) {
      expect(project.steps.length).toBeGreaterThanOrEqual(4)
      expect(project.dataModel.length).toBeGreaterThan(0)
      expect(project.outcomes.length).toBeGreaterThan(0)
      expect(project.checklist.length).toBeGreaterThan(0)
      expect(project.pitfalls.length).toBeGreaterThan(0)
      expect(project.extensions.length).toBeGreaterThan(0)
      expect(project.architecture.length).toBeGreaterThan(0)
      expect(['ready', 'spec']).toContain(project.runnable.status)
      expect(project.runnable.label.length).toBeGreaterThan(0)
      expect(project.runnable.detail.length).toBeGreaterThan(20)
      for (const row of project.dataModel) {
        expect(row.name.length).toBeGreaterThan(0)
        expect(row.kind.length).toBeGreaterThan(0)
        expect(row.example.length).toBeGreaterThan(0)
        expect(row.purpose.length).toBeGreaterThan(0)
      }
      expect(findProject(project.slug)).toBe(project)
    }
    expect(findProject('missing')).toBeUndefined()
    expect(
      projects.filter((project) => project.runnable.status === 'ready').map((project) => project.slug),
    ).toEqual(['taskflow-api', 'realtime-chat', 'job-runner'])
  })
})

describe('command data', () => {
  it('contains 125 unique commands in eight categories', () => {
    expect(cheatCategories).toHaveLength(8)
    expect(allCommands).toHaveLength(125)
    expect(new Set(allCommands.map((command) => command.command.toUpperCase())).size).toBe(allCommands.length)
    for (const command of allCommands) {
      expect(command.syntax.length).toBeGreaterThan(0)
      expect(command.description.length).toBeGreaterThan(0)
      expect(command.example.length).toBeGreaterThan(0)
      expect(command.output.length).toBeGreaterThan(0)
    }
  })

  it('looks up commands case-insensitively', () => {
    expect(findCommand('npm ci')?.command).toBe('npm ci')
    expect(findCommand('  NODE --VERSION  ')?.command).toBe('node --version')
    expect(findCommand('missing')).toBeUndefined()
  })

  it('documents Node and npm behavior consistently', () => {
    expect(findCommand('node --version')?.output).toBe('v24.18.0')
    expect(findCommand('npm ci')?.output).toContain('added')
    expect(findCommand('npm run dev')?.output).toContain('Server listening')
    expect(findCommand('npm run build')?.output).toContain('build completed')
  })
})

describe('handbook data', () => {
  it('contains four routes and eight sequential phases', () => {
    expect(handbookRoutes.map((route) => route.id)).toEqual([
      'foundation',
      'beginner',
      'builder',
      'realtime',
    ])
    const foundation = handbookRoutes[0]
    expect(foundation?.anchor).toBe('#phase-0')
    expect(foundation?.secondary?.to).toBe('/learn/js-values')
    expect(foundation?.label).toBe('路线 0')
    expect(handbookPhases.map((phase) => phase.id)).toEqual([
      'phase-0',
      'phase-1',
      'phase-2',
      'phase-3',
      'phase-4',
      'phase-5',
      'phase-6',
      'phase-7',
    ])
    expect(new Set(handbookPhases.map((phase) => phase.id)).size).toBe(handbookPhases.length)
    for (const route of handbookRoutes) {
      expect(handbookPhases.some((phase) => `#${phase.id}` === route.anchor)).toBe(true)
      expect(route.description.length).toBeGreaterThan(20)
      expect(route.bestFor.length).toBeGreaterThan(0)
    }
  })

  it('gives every phase steps, a checkpoint and copyable commands', () => {
    for (const phase of handbookPhases) {
      expect(phase.steps.length).toBeGreaterThan(0)
      expect(phase.goal.length).toBeGreaterThan(10)
      expect(phase.output.length).toBeGreaterThan(5)
      expect(phase.checkpoint.length).toBeGreaterThan(10)
      expect(phase.minutes.length).toBeGreaterThan(0)
    }
    expect(handbookPhases.flatMap((phase) => phase.steps).filter((step) => step.code).length).toBeGreaterThan(10)
    expect(handbookPhases.flatMap((phase) => phase.steps).some((step) => step.code?.includes('demo:pulse'))).toBe(true)
  })

  it('has troubleshooting rows and a seven-day plan', () => {
    expect(handbookTroubles).toHaveLength(8)
    expect(handbookWeek).toHaveLength(7)
    for (const row of handbookTroubles) {
      expect(row.symptom.length).toBeGreaterThan(0)
      expect(row.likelyCause.length).toBeGreaterThan(0)
      expect(row.action.length).toBeGreaterThan(0)
    }
    for (const day of handbookWeek) {
      expect(day.focus.length).toBeGreaterThan(0)
      expect(day.deliverable.length).toBeGreaterThan(0)
    }
  })
})

describe('ops handbook data', () => {
  it('covers twelve ordered layers from DNS to compliance', () => {
    expect(opsLayers.map((layer) => layer.id)).toEqual([
      'dns',
      'https',
      'network',
      'firewall',
      'server',
      'runtime',
      'data',
      'release',
      'observability',
      'security',
      'resilience',
      'compliance',
    ])
    expect(opsLayers.map((layer) => layer.number)).toEqual(
      Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0')),
    )
    expect(new Set(opsLayers.map((layer) => layer.id)).size).toBe(opsLayers.length)
    expect(findOpsLayer('firewall')?.title).toBe('防火墙与边界防护')
    expect(findOpsLayer('missing')).toBeUndefined()
  })

  it('gives every layer a failure mode and every item a why, how and acceptance check', () => {
    expect(opsItemCount).toBe(84)
    expect(opsLayers.every((layer) => layer.items.length > 0)).toBe(true)
    const ids = opsLayers.flatMap((layer) => layer.items.map((item) => item.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (const layer of opsLayers) {
      expect(layer.summary.length, layer.id).toBeGreaterThan(40)
      expect(layer.failure.length, layer.id).toBeGreaterThan(30)
      for (const item of layer.items) {
        expect(item.title.length, item.id).toBeGreaterThan(2)
        expect(item.why.length, item.id).toBeGreaterThan(20)
        expect(item.how.length, item.id).toBeGreaterThan(20)
        expect(item.accept.length, item.id).toBeGreaterThan(10)
        expect(['基础', '关键', '持续'], item.id).toContain(item.level)
      }
    }
  })

  it('covers the core production topics in plain searchable wording', () => {
    const text = opsLayers
      .flatMap((layer) => [
        layer.title,
        layer.summary,
        ...layer.items.flatMap((item) => [item.title, item.why, item.how, item.accept]),
      ])
      .join(' ')
    for (const keyword of ['备案', '证书', 'HSTS', '安全组', 'SSH', '优雅关闭', '备份', '回滚', 'SLO', 'MFA', 'RTO', '隐私政策']) {
      expect(text).toContain(keyword)
    }
  })
})

describe('engineering topics data', () => {
  it('contains nine ordered topics across six categories', () => {
    expect(engineeringTopics).toHaveLength(9)
    expect(engineeringTopics.map((topic) => topic.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(new Set(engineeringTopics.map((topic) => topic.slug)).size).toBe(engineeringTopics.length)
    expect(new Set(engineeringTopics.map((topic) => topic.category))).toEqual(
      new Set(['工程化', '可靠性', '数据', '安全', '架构', '平台']),
    )
    expect(topicSectionCount).toBe(45)
    expect(topicActionCount).toBe(45)
  })

  it('gives every topic a scene, outcomes, sections, actions, pitfalls and references', () => {
    for (const topic of engineeringTopics) {
      expect(topic.title.length, topic.slug).toBeGreaterThan(8)
      expect(topic.subtitle.length, topic.slug).toBeGreaterThan(8)
      expect(topic.summary.length, topic.slug).toBeGreaterThan(60)
      expect(topic.scenario.length, topic.slug).toBeGreaterThan(60)
      expect(topic.minutes, topic.slug).toBeGreaterThan(15)
      expect(topic.outcomes.length, topic.slug).toBeGreaterThanOrEqual(4)
      expect(topic.sections.length, topic.slug).toBe(5)
      expect(topic.checklist.length, topic.slug).toBe(5)
      expect(topic.pitfalls.length, topic.slug).toBeGreaterThanOrEqual(4)
      expect(topic.references.length, topic.slug).toBeGreaterThanOrEqual(3)

      const sectionIds = new Set<string>()
      for (const section of topic.sections) {
        expect(section.id.length, topic.slug).toBeGreaterThan(2)
        expect(sectionIds.has(section.id), `${topic.slug} duplicate section ${section.id}`).toBe(false)
        sectionIds.add(section.id)
        expect(section.title.length, section.id).toBeGreaterThan(4)
        expect(section.why.length, section.id).toBeGreaterThan(30)
        expect(section.how.length, section.id).toBeGreaterThanOrEqual(2)
        expect(section.accept.length, section.id).toBeGreaterThan(15)
        for (const step of section.how) {
          expect(step.length, section.id).toBeGreaterThan(20)
        }
        if (section.code) {
          expect(section.code.code.length, section.id).toBeGreaterThan(20)
          expect(section.code.lang.length, section.id).toBeGreaterThan(1)
        }
      }

      for (const action of topic.checklist) {
        expect(action.title.length, topic.slug).toBeGreaterThan(3)
        expect(action.detail.length, topic.slug).toBeGreaterThan(15)
      }

      for (const lessonSlug of topic.relatedLessons) {
        expect(findLesson(lessonSlug), `${topic.slug} -> ${lessonSlug}`).toBeDefined()
      }

      expect(findTopic(topic.slug)).toBe(topic)
    }
    expect(findTopic('missing')).toBeUndefined()
  })

  it('links topics in reading order', () => {
    expect(topicNeighbors(engineeringTopics[0]!.slug).previous).toBeNull()
    expect(topicNeighbors(engineeringTopics[0]!.slug).next?.slug).toBe(
      engineeringTopics[1]!.slug,
    )
    expect(topicNeighbors(engineeringTopics.at(-1)!.slug).next).toBeNull()
    expect(topicNeighbors('missing')).toEqual({ previous: null, next: null })
  })

  it('maps lessons back to their related topics', () => {
    expect(topicsForLesson('observability').map((topic) => topic.slug)).toEqual([
      'slo-observability',
      'design-docs',
    ])
    expect(topicsForLesson('deploy').map((topic) => topic.slug)).toEqual([
      'platform-engineering',
      'design-docs',
    ])
    expect(topicsForLesson('what-is-node')).toEqual([])

    for (const topic of engineeringTopics) {
      for (const lessonSlug of topic.relatedLessons) {
        expect(topicsForLesson(lessonSlug), `${lessonSlug} -> ${topic.slug}`).toContain(topic)
      }
    }
  })

  it('covers the production gaps in plain searchable wording', () => {
    const text = engineeringTopics
      .flatMap((topic) => [
        topic.title,
        topic.summary,
        topic.scenario,
        ...topic.sections.flatMap((section) => [
          section.title,
          section.why,
          section.how.join(' '),
          section.accept,
        ]),
        ...topic.checklist.map((action) => `${action.title} ${action.detail}`),
        ...topic.pitfalls,
      ])
      .join(' ')
    for (const keyword of [
      'strict',
      'Zod',
      'SLO',
      '错误预算',
      'k6',
      'EXPLAIN',
      'PITR',
      'STRIDE',
      '对象级',
      'Outbox',
      '幂等',
      'Kubernetes',
      'Terraform',
      'ADR',
      '复盘',
      'MCP',
      'Streamable HTTP',
      'tenant_id',
      'destructiveHint',
    ]) {
      expect(text).toContain(keyword)
    }
  })
})

describe('search index', () => {
  it('indexes every lesson, project, command, handbook, ops layer, topic, the ecosystem radar and JS practice tasks', () => {
    expect(searchIndex).toHaveLength(238)
    expect(searchIndex).toHaveLength(
      allLessons.length +
        projects.length +
        allCommands.length +
        1 +
        opsLayers.length +
        engineeringTopics.length +
        quizSets.length +
        1 +
        1 +
        jsLabTasks.length,
    )
    expect(searchIndex.filter((item) => item.type === 'lesson')).toHaveLength(38)
    expect(searchIndex.filter((item) => item.type === 'project')).toHaveLength(4)
    expect(searchIndex.filter((item) => item.type === 'command')).toHaveLength(125)
    expect(searchIndex.filter((item) => item.type === 'handbook')).toHaveLength(1)
    expect(searchIndex.filter((item) => item.type === 'ops')).toHaveLength(12)
    expect(searchIndex.filter((item) => item.type === 'topic')).toHaveLength(9)
    expect(searchIndex.filter((item) => item.type === 'quiz')).toHaveLength(quizSets.length)
    expect(searchIndex.filter((item) => item.type === 'quiz')).toHaveLength(11)
    expect(searchIndex.filter((item) => item.type === 'ecosystem')).toHaveLength(1)
    expect(searchIndex.filter((item) => item.type === 'practice')).toHaveLength(jsLabTasks.length + 1)
    expect(jsLabPacks).toHaveLength(6)
    for (const item of searchIndex) {
      expect(item.href.startsWith('/')).toBe(true)
      expect(item.title.length).toBeGreaterThan(0)
      expect(item.keywords.length).toBeGreaterThan(0)
    }
  })

  it('indexes full lesson body text, including code examples', () => {
    const memory = searchIndex.find((item) => item.href === '/learn/v8-memory')
    expect(memory?.body).toContain('Scavenge')
    expect(memory?.body).toContain('Mark-Compact')
    expect(searchItems(searchIndex, 'Scavenge')[0]?.href).toBe('/learn/v8-memory')
  })

  it('indexes quiz questions, options and explanations', () => {
    const first = quizQuestions.find((question) => question.id === 'r1')
    if (!first) throw new Error('missing runtime quiz question')
    const quiz = searchIndex.find((item) => item.href === '/quiz/runtime')
    expect(quiz?.body).toContain(first.prompt)
    expect(quiz?.body).toContain(first.explanation)
    expect(searchItems(searchIndex, first.prompt)[0]?.href).toBe('/quiz/runtime')
  })

  it('makes engineering topics reachable with their sections and actions', () => {
    const topic = searchIndex.find((item) => item.href === '/topics/slo-observability')
    expect(topic?.title).toContain('SLO')
    expect(topic?.keywords).toContain('错误预算')
    expect(topic?.keywords).toContain('告警')
    const postgres = searchIndex.find((item) => item.href === '/topics/postgres-scale')
    expect(postgres?.keywords).toContain('恢复演练')
    expect(postgres?.keywords).toContain('PgBouncer')
    const mcp = searchIndex.find((item) => item.href === '/topics/mcp-tools')
    expect(mcp?.title).toContain('MCP')
    expect(mcp?.keywords).toContain('Streamable HTTP')
    expect(mcp?.keywords).toContain('越权')
    const mcpResult = searchItemsDetailed(searchIndex, 'Streamable HTTP').find(
      (result) => result.item.href === '/topics/mcp-tools',
    )
    expect(mcpResult?.snippet).toContain('stdio')
    expect(mcpResult?.snippet).not.toContain('任务不存在')
  })

  it('makes the ecosystem radar searchable by project, tag and purpose', () => {
    const radar = searchIndex.find((item) => item.href === '/ecosystem')
    expect(radar?.title).toContain('生态雷达')
    const prisma = searchItemsDetailed(searchIndex, 'Prisma').find(
      (result) => result.item.href === '/ecosystem',
    )
    expect(prisma?.snippet).toContain('Prisma：类型安全 ORM 与迁移工具。分类：数据与校验')
    expect(prisma?.snippet).not.toContain('。。')
    expect(prisma?.snippet).not.toContain('全栈、约定、ORM')
    expect(
      searchItems(searchIndex, 'Streamable HTTP').some((item) => item.href === '/ecosystem'),
    ).toBe(true)
  })

  it('makes ops layers reachable with their anchors and keywords', () => {
    const https = searchIndex.find((item) => item.href === '/ops#https')
    expect(https?.title).toContain('HTTPS')
    expect(https?.keywords).toContain('证书自动续期')
    const data = searchIndex.find((item) => item.href === '/ops#data')
    expect(data?.keywords).toContain('恢复演练')
  })

  it('makes the plain troubleshooting wording searchable', () => {
    const transactions = searchIndex.find((item) => item.href === '/learn/transactions')
    expect(transactions?.keywords).toContain('两个事务都先读再写')
  })

  it('makes the checklist explanations searchable', () => {
    const shutdown = searchIndex.find((item) => item.href === '/learn/graceful-shutdown')
    expect(shutdown?.keywords).toContain('不丢已经接下的活')
  })

  it('makes exercise questions and answers searchable', () => {
    const runtime = searchIndex.find((item) => item.href === '/learn/what-is-node')
    expect(runtime?.keywords).toContain('上传视频后立即转码')
    const streams = searchIndex.find((item) => item.href === '/learn/streams')
    expect(streams?.keywords).toContain('响应永久挂起')
  })

  it('makes the JavaScript foundation lessons, quiz, exercises and handbook route searchable', () => {
    const values = searchIndex.find((item) => item.href === '/learn/js-values')
    expect(values?.body).toContain('input.limit || 20')
    expect(values?.keywords).toContain('input.price || 100')
    expect(values?.keywords).toContain('空值合并')
    expect(values?.keywords).toContain('0 元包邮')
    expect(values?.keywords).toContain('normalizeFilter')
    expect(values?.keywords).toContain('把这些合法假值当成缺失')

    const promises = searchIndex.find((item) => item.href === '/learn/js-promises')
    expect(promises?.keywords).toContain('Promise.all')
    expect(promises?.keywords).toContain('一荣俱荣')
    expect(promises?.keywords).toContain('悬空的 Promise 拒绝')

    const eventLoop = searchIndex.find((item) => item.href === '/learn/js-event-loop')
    expect(eventLoop?.keywords).toContain('微任务')
    expect(eventLoop?.keywords).toContain('同步重计算')

    const quiz = searchIndex.find((item) => item.href === '/quiz/javascript')
    expect(quiz?.title).toContain('JavaScript 前置')
    expect(quiz?.subtitle).toContain('10 题')
    expect(quiz?.body).toContain('input.minPrice ?? 100')
    expect(searchItems(searchIndex, 'input.minPrice ?? 100').some((item) => item.href === '/quiz/javascript')).toBe(true)

    const handbook = searchIndex.find((item) => item.href === '/handbook')
    expect(handbook?.keywords).toContain('路线 0')
    expect(handbook?.keywords).toContain('零基础：先补 JavaScript 前置')
  })

  it('makes the JS practice lab and its runnable tasks searchable', () => {
    const overview = searchIndex.find((item) => item.href === '/practice')
    expect(overview?.type).toBe('practice')
    expect(overview?.title).toContain('JS 练习场')
    expect(overview?.keywords).toContain('防抖')

    const debounce = searchIndex.find((item) => item.href === '/practice?task=debounce')
    expect(debounce?.title).toContain('防抖')
    expect(debounce?.subtitle).toContain('事件循环与综合挑战')
    expect(debounce?.keywords).toContain('clearTimeout')
    expect(searchItems(searchIndex, '防抖').some((item) => item.href === '/practice?task=debounce')).toBe(
      true,
    )

    const parseTags = searchIndex.find((item) => item.href === '/practice?task=parse-tags')
    expect(parseTags?.subtitle).toContain('错误、JSON 与对象建模')
    expect(parseTags?.body).toContain('parseTags')

    const lazyTake = searchIndex.find((item) => item.href === '/practice?task=lazy-take')
    expect(lazyTake?.subtitle).toContain('JS 进阶加餐')
    expect(lazyTake?.title).toContain('生成器')
    expect(lazyTake?.body).toContain('lazyTake')
    expect(lazyTake?.keywords).toContain('yield')

    const reactive = searchIndex.find((item) => item.href === '/practice?task=create-reactive')
    expect(reactive?.subtitle).toContain('JS 进阶加餐')
    expect(reactive?.keywords).toContain('Reflect.get')
    expect(searchItems(searchIndex, 'Proxy').some((item) => item.href === '/practice?task=create-reactive')).toBe(
      true,
    )

    const sessionVault = searchIndex.find((item) => item.href === '/practice?task=create-session-vault')
    expect(sessionVault?.keywords).toContain('WeakMap')
    expect(overview?.keywords).toContain('JS 进阶加餐')
    expect(overview?.keywords).toContain('Generator')

    const parseLogLine = searchIndex.find((item) => item.href === '/practice?task=parse-log-line')
    expect(parseLogLine?.subtitle).toContain('JS 进阶加餐')
    expect(parseLogLine?.title).toContain('正则进阶')
    expect(parseLogLine?.keywords).toContain('命名捕获组')
    expect(
      searchItems(searchIndex, 'lazyTake').some((item) => item.href === '/practice?task=lazy-take'),
    ).toBe(true)

    for (const task of jsLabTasks) {
      expect(searchIndex.some((item) => item.href === `/practice?task=${task.id}`), task.id).toBe(true)
    }
  })
})
