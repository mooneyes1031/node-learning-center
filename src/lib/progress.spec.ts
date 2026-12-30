import { describe, expect, it } from 'vitest'
import {
  addQuizAttempt,
  checklistProgress,
  completeJsLab,
  completeLesson,
  courseProgress,
  createEmptyProgress,
  exerciseProgress,
  mergeProgress,
  moduleProgress,
  nextIncompleteLesson,
  NOTE_MAX_LENGTH,
  opsLayerProgress,
  opsSummary,
  parseProgress,
  parseProgressExport,
  practiceProgress,
  projectProgress,
  quizReviewRecords,
  quizSummary,
  recordQuizAnswer,
  resolveQuizReview,
  serializeProgress,
  setLessonNote,
  toggleChecklistItem,
  toggleExerciseMastery,
  toggleFavoriteLesson,
  toggleLesson,
  toggleOpsItem,
  toggleProjectStep,
  toggleTopicAction,
  topicProgress,
  topicsSummary,
  jsLabSummary,
} from './progress'
import type { Lesson, OpsLayer, Topic } from '@/types/content'
import { jsLabTasks } from '@/data/jsLabs'

function lesson(slug: string, minutes: number): Lesson {
  return {
    slug,
    moduleId: 'basics',
    order: 1,
    title: slug,
    summary: '',
    minutes,
    level: '入门',
    tags: [],
    objectives: [],
    blocks: [],
    exercise: { question: '', hint: '', answer: '' },
  }
}

function lessonWithPractice(
  slug: string,
  checklistCount: number,
  extraExercises: number,
): Lesson {
  return {
    ...lesson(slug, 10),
    deepDive: {
      extraMinutes: 10,
      scenario: '',
      troubleshooting: [],
      checklist: Array.from({ length: checklistCount }, (_, index) => `check ${index}`),
      exercises: Array.from({ length: extraExercises }, () => ({
        question: '',
        hint: '',
        answer: '',
      })),
      references: [],
    },
  }
}

describe('parseProgress', () => {
  it('returns an empty state for missing or invalid input', () => {
    expect(parseProgress(null)).toEqual(createEmptyProgress())
    expect(parseProgress('not json')).toEqual(createEmptyProgress())
    expect(parseProgress('[]')).toEqual(createEmptyProgress())
  })

  it('deduplicates lessons and filters invalid attempts and steps', () => {
    const raw = JSON.stringify({
      completedLessons: ['a', 'a', 'b'],
      projectSteps: {
        'product-cache': [0, 0, 1, -1, 2.5, '3'],
        broken: 'nope',
        strings: ['0', '1'],
      },
      checklist: {
        transactions: [0, 0, 2, -1, 1.5, '3'],
        broken: 'nope',
      },
      exercises: {
        transactions: [1, 1, 2, -1, 1.5, '3'],
        broken: 'nope',
      },
      ops: {
        dns: [0, 0, 3, -1, 1.5, '3'],
        broken: 'nope',
      },
      topics: {
        'slo-observability': [0, 0, 2, -1, 1.5, '3'],
        broken: 'nope',
      },
      quizAttempts: [
        { setId: 'basics', score: 7, total: 8, at: '2026-01-01T00:00:00.000Z' },
        { setId: 'bad', score: 9, total: 8, at: '2026-01-01T00:00:00.000Z' },
        { setId: 'bad', score: 2, total: 0, at: '2026-01-01T00:00:00.000Z' },
      ],
    })
    const state = parseProgress(raw)
    expect(state.completedLessons).toEqual(['a', 'b'])
    expect(state.projectSteps['product-cache']).toEqual([0, 1])
    expect(state.projectSteps.broken).toBeUndefined()
    expect(state.projectSteps.strings).toBeUndefined()
    expect(state.checklist.transactions).toEqual([0, 2])
    expect(state.checklist.broken).toBeUndefined()
    expect(state.exercises.transactions).toEqual([1, 2])
    expect(state.exercises.broken).toBeUndefined()
    expect(state.ops?.dns).toEqual([0, 3])
    expect(state.ops?.broken).toBeUndefined()
    expect(state.topics?.['slo-observability']).toEqual([0, 2])
    expect(state.topics?.broken).toBeUndefined()
    expect(state.quizAttempts).toHaveLength(1)
  })

  it('keeps only the latest 50 attempts', () => {
    const attempts = Array.from({ length: 60 }, (_, index) => ({
      setId: 'basics',
      score: 1,
      total: 2,
      at: new Date(2026, 0, index + 1).toISOString(),
    }))
    const state = parseProgress(JSON.stringify({ quizAttempts: attempts }))
    expect(state.quizAttempts).toHaveLength(50)
    expect(state.quizAttempts[0]?.at).toBe(attempts[10]?.at)
  })

  it('restores favorites and notes while dropping malformed entries', () => {
    const state = parseProgress(
      JSON.stringify({
        favorites: ['a', 'a', '', 'b', 42],
        notes: {
          a: '  第一段\n第二段  ',
          empty: '   ',
          broken: 42,
          long: 'x'.repeat(NOTE_MAX_LENGTH + 20),
        },
      }),
    )
    expect(state.favorites).toEqual(['a', 'b'])
    expect(state.notes.a).toBe('第一段\n第二段')
    expect(state.notes.empty).toBeUndefined()
    expect(state.notes.broken).toBeUndefined()
    expect(state.notes.long).toHaveLength(NOTE_MAX_LENGTH)
  })
})

describe('JS lab progress', () => {
  it('parses valid lab ids, deduplicates and drops malformed entries', () => {
    const state = parseProgress(
      JSON.stringify({ jsLabs: ['debounce', 'debounce', '', 42, 'event-bus'] }),
    )
    expect(state.jsLabs).toEqual(['debounce', 'event-bus'])
  })

  it('marks labs complete once and summarizes against known tasks', () => {
    let state = createEmptyProgress()
    state = completeJsLab(state, 'debounce')
    state = completeJsLab(state, 'debounce')
    state = completeJsLab(state, 'not-a-task')
    expect(state.jsLabs).toEqual(['debounce', 'not-a-task'])

    const summary = jsLabSummary(state, jsLabTasks)
    expect(summary.completed).toBe(1)
    expect(summary.total).toBe(jsLabTasks.length)
    expect(summary.percent).toBe(Math.round((1 / jsLabTasks.length) * 100))
  })

  it('merges lab ids across progress files without duplicates', () => {
    const merged = mergeProgress(
      { ...createEmptyProgress(), jsLabs: ['debounce', 'once-async'] },
      { ...createEmptyProgress(), jsLabs: ['once-async', 'event-bus'] },
    )
    expect(merged.jsLabs).toEqual(['debounce', 'once-async', 'event-bus'])
  })
})

describe('quiz review notebook', () => {
  it('restores valid review records and drops malformed entries', () => {
    const state = parseProgress(
      JSON.stringify({
        quizReview: {
          q1: {
            questionId: 'q1',
            setId: 'basics',
            wrongAt: '2026-01-01T00:00:00.000Z',
            attempts: 2,
          },
          badDate: {
            questionId: 'q2',
            setId: 'basics',
            wrongAt: 'not-a-date',
            attempts: 1,
          },
          zeroAttempts: {
            questionId: 'q3',
            setId: 'basics',
            wrongAt: '2026-01-01T00:00:00.000Z',
            attempts: 0,
          },
          missingSet: {
            questionId: 'q4',
            setId: '',
            wrongAt: '2026-01-01T00:00:00.000Z',
            attempts: 1,
          },
          broken: 'nope',
        },
      }),
    )
    expect(Object.keys(state.quizReview)).toEqual(['q1'])
    expect(state.quizReview.q1).toEqual({
      questionId: 'q1',
      setId: 'basics',
      wrongAt: '2026-01-01T00:00:00.000Z',
      attempts: 2,
    })
  })

  it('records wrong answers, increments attempts, and removes after a correct answer', () => {
    let state = createEmptyProgress()
    state = recordQuizAnswer(state, {
      questionId: 'r1',
      setId: 'basics',
      correct: false,
      at: '2026-01-01T00:00:00.000Z',
    })
    state = recordQuizAnswer(state, {
      questionId: 'r1',
      setId: 'basics',
      correct: false,
      at: '2026-01-02T00:00:00.000Z',
    })
    expect(state.quizReview.r1).toEqual({
      questionId: 'r1',
      setId: 'basics',
      wrongAt: '2026-01-02T00:00:00.000Z',
      attempts: 2,
    })

    state = recordQuizAnswer(state, {
      questionId: 'r2',
      setId: 'mixed',
      correct: false,
      at: '2026-01-03T00:00:00.000Z',
    })
    expect(quizReviewRecords(state).map((record) => record.questionId)).toEqual(['r2', 'r1'])

    state = recordQuizAnswer(state, {
      questionId: 'r1',
      setId: 'basics',
      correct: true,
    })
    expect(state.quizReview.r1).toBeUndefined()
    expect(recordQuizAnswer(state, { questionId: 'unknown', setId: 'basics', correct: true })).toBe(
      state,
    )

    state = resolveQuizReview(state, 'r2')
    expect(state.quizReview).toEqual({})
    expect(resolveQuizReview(state, 'r2')).toBe(state)
  })
})

describe('progress export and import', () => {
  it('round-trips progress through the export envelope', () => {
    let state = createEmptyProgress()
    state = completeLesson(state, 'what-is-node')
    state = addQuizAttempt(state, {
      setId: 'basics',
      score: 6,
      total: 8,
      at: '2026-01-01T00:00:00.000Z',
    })
    state = recordQuizAnswer(state, {
      questionId: 'r1',
      setId: 'basics',
      correct: false,
      at: '2026-01-01T00:01:00.000Z',
    })
    const exported = serializeProgress(state, new Date('2026-03-04T05:06:07.000Z'))
    const envelope = JSON.parse(exported) as Record<string, unknown>
    expect(envelope.app).toBe('node-learning-center')
    expect(envelope.version).toBe(1)
    expect(envelope.exportedAt).toBe('2026-03-04T05:06:07.000Z')
    expect(parseProgressExport(exported)).toEqual(state)
    expect(parseProgressExport(JSON.stringify(state))).toEqual(state)
  })

  it('rejects invalid exports with readable errors', () => {
    expect(() => parseProgressExport('not json')).toThrow('文件不是有效的 JSON')
    expect(() => parseProgressExport('[]')).toThrow('进度文件格式不正确')
    expect(() =>
      parseProgressExport(JSON.stringify({ app: 'node-learning-center', progress: null })),
    ).toThrow('文件里没有可导入的进度')
    expect(() => parseProgressExport(JSON.stringify({ version: 2 }))).toThrow(
      '进度文件版本不兼容',
    )
  })
})

describe('favorites and notes', () => {
  it('toggles favorites and trims or removes notes', () => {
    let state = createEmptyProgress()
    state = toggleFavoriteLesson(state, 'what-is-node')
    expect(state.favorites).toEqual(['what-is-node'])
    state = toggleFavoriteLesson(state, 'what-is-node')
    expect(state.favorites).toEqual([])

    state = setLessonNote(state, 'what-is-node', '  记住 libuv 线程池  ')
    expect(state.notes['what-is-node']).toBe('记住 libuv 线程池')
    state = setLessonNote(state, 'what-is-node', '   ')
    expect(state.notes['what-is-node']).toBeUndefined()
  })

  it('round-trips favorites and notes through export and import', () => {
    let state = createEmptyProgress()
    state = toggleFavoriteLesson(state, 'event-loop')
    state = setLessonNote(state, 'event-loop', '微任务清空后再进入下一轮')
    const imported = parseProgressExport(serializeProgress(state))
    expect(imported.favorites).toEqual(['event-loop'])
    expect(imported.notes['event-loop']).toBe('微任务清空后再进入下一轮')
  })
})

describe('merging progress', () => {
  function baseState() {
    let state = createEmptyProgress()
    state = completeLesson(state, 'a')
    state = toggleChecklistItem(state, 'lesson-a', 1)
    state = toggleFavoriteLesson(state, 'a')
    state = setLessonNote(state, 'a', 'base note')
    state = addQuizAttempt(state, {
      setId: 'runtime',
      score: 8,
      total: 10,
      at: '2026-01-01T00:00:00.000Z',
    })
    state = recordQuizAnswer(state, {
      questionId: 'r1',
      setId: 'runtime',
      correct: false,
      at: '2026-01-01T00:00:00.000Z',
    })
    return state
  }

  function incomingState() {
    let state = createEmptyProgress()
    state = completeLesson(state, 'b')
    state = toggleChecklistItem(state, 'lesson-a', 2)
    state = toggleFavoriteLesson(state, 'b')
    state = setLessonNote(state, 'b', 'incoming note')
    state = addQuizAttempt(state, {
      setId: 'runtime',
      score: 8,
      total: 10,
      at: '2026-01-01T00:00:00.000Z',
    })
    state = addQuizAttempt(state, {
      setId: 'mixed',
      score: 9,
      total: 10,
      at: '2026-01-02T00:00:00.000Z',
    })
    state = recordQuizAnswer(state, {
      questionId: 'r1',
      setId: 'runtime',
      correct: false,
      at: '2026-01-02T00:00:00.000Z',
    })
    state = recordQuizAnswer(state, {
      questionId: 'r1',
      setId: 'runtime',
      correct: false,
      at: '2026-01-03T00:00:00.000Z',
    })
    state = recordQuizAnswer(state, {
      questionId: 'r2',
      setId: 'mixed',
      correct: false,
      at: '2026-01-02T00:00:00.000Z',
    })
    return state
  }

  it('keeps unique progress from both sides and deduplicates quiz attempts', () => {
    const merged = mergeProgress(baseState(), incomingState())
    expect(merged.completedLessons).toEqual(['a', 'b'])
    expect(merged.checklist['lesson-a']).toEqual([1, 2])
    expect(merged.favorites).toEqual(['a', 'b'])
    expect(merged.notes.a).toBe('base note')
    expect(merged.notes.b).toBe('incoming note')
    expect(merged.quizAttempts).toHaveLength(2)
    expect(merged.quizAttempts.map((attempt) => attempt.setId)).toEqual(['runtime', 'mixed'])
    expect(merged.quizReview.r1).toMatchObject({
      wrongAt: '2026-01-03T00:00:00.000Z',
      attempts: 2,
    })
    expect(merged.quizReview.r2).toMatchObject({
      wrongAt: '2026-01-02T00:00:00.000Z',
      attempts: 1,
    })
  })

  it('combines different notes for the same lesson and respects the length limit', () => {
    let base = createEmptyProgress()
    base = setLessonNote(base, 'a', '第一段理解')
    let incoming = createEmptyProgress()
    incoming = setLessonNote(incoming, 'a', '第二段补充')
    expect(mergeProgress(base, incoming).notes.a).toBe('第一段理解\n\n第二段补充')

    const longer = mergeProgress(
      { ...base, notes: { a: 'x'.repeat(NOTE_MAX_LENGTH - 10) } },
      { ...incoming, notes: { a: 'y'.repeat(50) } },
    )
    expect(longer.notes.a).toHaveLength(NOTE_MAX_LENGTH)
  })
})

describe('lesson progress', () => {
  const lessons = [lesson('a', 10), lesson('b', 20), lesson('c', 30)]

  it('toggles lessons on and off', () => {
    const first = toggleLesson(createEmptyProgress(), 'a')
    expect(first.completedLessons).toEqual(['a'])
    expect(toggleLesson(first, 'a').completedLessons).toEqual([])
  })

  it('completes idempotently', () => {
    const first = completeLesson(createEmptyProgress(), 'a')
    const second = completeLesson(first, 'a')
    expect(second.completedLessons).toEqual(['a'])
    expect(second).toBe(first)
  })

  it('calculates course and module percentages', () => {
    expect(courseProgress(['a', 'b'], lessons)).toEqual({
      completed: 2,
      total: 3,
      percent: 67,
      minutes: 30,
    })
    expect(moduleProgress(['a'], lessons)).toEqual({ completed: 1, total: 3, percent: 33 })
    expect(courseProgress([], [])).toEqual({ completed: 0, total: 0, percent: 0, minutes: 0 })
  })

  it('finds the first incomplete lesson', () => {
    expect(nextIncompleteLesson(lessons, ['a'])?.slug).toBe('b')
    expect(nextIncompleteLesson(lessons, ['a', 'b', 'c'])).toBeNull()
  })
})

describe('project and quiz progress', () => {
  it('toggles steps and ignores out-of-range entries', () => {
    let state = createEmptyProgress()
    state = toggleProjectStep(state, 'demo', 1)
    state = toggleProjectStep(state, 'demo', 2)
    state = toggleProjectStep(state, 'demo', 1)
    expect(projectProgress(state, 'demo', 4)).toEqual({ completed: 1, total: 4, percent: 25 })
    expect(projectProgress({ ...state, projectSteps: { demo: [0, 1, 1, 9, -2] } }, 'demo', 4)).toEqual({
      completed: 2,
      total: 4,
      percent: 50,
    })
  })

  it('toggles checklist items and reports completion', () => {
    let state = createEmptyProgress()
    state = toggleChecklistItem(state, 'transactions', 2)
    state = toggleChecklistItem(state, 'transactions', 0)
    state = toggleChecklistItem(state, 'transactions', 2)
    expect(state.checklist.transactions).toEqual([0])
    expect(checklistProgress(state, 'transactions', 8)).toEqual({
      completed: 1,
      total: 8,
      percent: 13,
    })
    expect(
      checklistProgress(
        { ...state, checklist: { transactions: [0, 1, 9, -1] } },
        'transactions',
        8,
      ),
    ).toEqual({ completed: 2, total: 8, percent: 25 })
  })

  it('toggles exercise mastery and reports completion', () => {
    let state = createEmptyProgress()
    state = toggleExerciseMastery(state, 'transactions', 1)
    state = toggleExerciseMastery(state, 'transactions', 2)
    state = toggleExerciseMastery(state, 'transactions', 1)
    expect(state.exercises.transactions).toEqual([2])
    expect(exerciseProgress(state, 'transactions', 3)).toEqual({
      completed: 1,
      total: 3,
      percent: 33,
    })
    expect(
      exerciseProgress(
        { ...state, exercises: { transactions: [0, 1, 3, -1] } },
        'transactions',
        3,
      ),
    ).toEqual({ completed: 2, total: 3, percent: 67 })
    expect(exerciseProgress(state, 'transactions', 0)).toEqual({
      completed: 0,
      total: 0,
      percent: 0,
    })
  })

  it('aggregates checklist and exercise progress across lessons', () => {
    const lessons = [lessonWithPractice('a', 2, 2), lessonWithPractice('b', 1, 1)]
    expect(
      practiceProgress(
        lessons,
        { a: [0, 1, 1, 5], b: [0] },
        { a: [0, 2, 9], b: [1] },
      ),
    ).toEqual({
      checklist: { completed: 3, total: 3, percent: 100 },
      exercises: { completed: 3, total: 5, percent: 60 },
    })
    expect(practiceProgress([], {}, {})).toEqual({
      checklist: { completed: 0, total: 0, percent: 0 },
      exercises: { completed: 0, total: 0, percent: 0 },
    })
  })

  it('summarizes attempts and keeps 50 in state', () => {
    expect(quizSummary([])).toEqual({ attempts: 0, average: 0, best: 0, lastAt: null })
    let state = createEmptyProgress()
    state = addQuizAttempt(state, {
      setId: 'basics',
      score: 6,
      total: 8,
      at: '2026-01-01T00:00:00.000Z',
    })
    state = addQuizAttempt(state, {
      setId: 'mixed',
      score: 10,
      total: 12,
      at: '2026-01-02T00:00:00.000Z',
    })
    expect(quizSummary(state.quizAttempts)).toEqual({
      attempts: 2,
      average: 79,
      best: 83,
      lastAt: '2026-01-02T00:00:00.000Z',
    })
  })
})

function opsLayer(id: string, count: number): OpsLayer {
  return {
    id,
    number: '01',
    title: id,
    subtitle: '',
    summary: '',
    failure: '',
    items: Array.from({ length: count }, (_, index) => ({
      id: `${id}-${index}`,
      title: '',
      level: '基础',
      why: '',
      how: '',
      accept: '',
    })),
  }
}

function topic(slug: string, actions: number): Topic {
  return {
    slug,
    order: 1,
    category: '可靠性',
    title: slug,
    subtitle: '',
    level: '实战',
    minutes: 20,
    summary: '',
    scenario: '',
    outcomes: [],
    sections: [],
    checklist: Array.from({ length: actions }, (_, index) => ({
      title: `action ${index}`,
      detail: '',
    })),
    pitfalls: [],
    references: [],
    relatedLessons: [],
  }
}

describe('topic progress', () => {
  it('toggles topic actions and keeps them sorted', () => {
    let state = createEmptyProgress()
    state = toggleTopicAction(state, 'slo-observability', 3)
    state = toggleTopicAction(state, 'slo-observability', 1)
    state = toggleTopicAction(state, 'slo-observability', 3)
    expect(state.topics['slo-observability']).toEqual([1])
    expect(topicProgress(state, 'slo-observability', 5)).toEqual({
      completed: 1,
      total: 5,
      percent: 20,
    })
    state = toggleTopicAction(state, 'slo-observability', 0)
    state = toggleTopicAction(state, 'slo-observability', 4)
    expect(state.topics['slo-observability']).toEqual([0, 1, 4])
    expect(topicProgress(state, 'missing', 4)).toEqual({ completed: 0, total: 4, percent: 0 })
  })

  it('summarizes valid action indexes across topics', () => {
    const topics = [topic('slo', 3), topic('postgres', 2)]
    expect(
      topicsSummary(topics, {
        slo: [0, 2, 9, -1],
        postgres: [1, 1],
      }),
    ).toEqual({ completed: 3, total: 5, percent: 60 })
    expect(topicsSummary(topics, {})).toEqual({ completed: 0, total: 5, percent: 0 })
    expect(topicsSummary([], {})).toEqual({ completed: 0, total: 0, percent: 0 })
  })

  it('restores topic progress from storage and drops malformed entries', () => {
    const state = parseProgress(
      JSON.stringify({
        topics: { slo: [1, 1, 2], postgres: 'nope', platform: [0, -1, 1.5, '2'] },
      }),
    )
    expect(state.topics?.slo).toEqual([1, 2])
    expect(state.topics?.platform).toEqual([0])
    expect(state.topics?.postgres).toBeUndefined()
  })
})

describe('ops progress', () => {
  it('toggles ops items per layer and keeps them sorted', () => {
    let state = createEmptyProgress()
    state = toggleOpsItem(state, 'dns', 2)
    state = toggleOpsItem(state, 'dns', 0)
    state = toggleOpsItem(state, 'dns', 2)
    expect(state.ops?.dns).toEqual([0])
    expect(opsLayerProgress(state, 'dns', 5)).toEqual({ completed: 1, total: 5, percent: 20 })
    state = toggleOpsItem(state, 'dns', 4)
    state = toggleOpsItem(state, 'dns', 1)
    expect(state.ops?.dns).toEqual([0, 1, 4])
    expect(opsLayerProgress(state, 'missing', 4)).toEqual({ completed: 0, total: 4, percent: 0 })
  })

  it('summarizes valid indexes across layers', () => {
    const layers = [opsLayer('dns', 3), opsLayer('https', 2)]
    expect(
      opsSummary(layers, {
        dns: [0, 2, 9, -1],
        https: [1, 1],
      }),
    ).toEqual({ completed: 3, total: 5, percent: 60 })
    expect(opsSummary(layers, {})).toEqual({ completed: 0, total: 5, percent: 0 })
    expect(opsSummary([], {})).toEqual({ completed: 0, total: 0, percent: 0 })
  })

  it('restores ops progress from storage and drops malformed entries', () => {
    const state = parseProgress(
      JSON.stringify({ ops: { dns: [1, 1, 2], https: 'nope', network: [0, -1, 1.5, '2'] } }),
    )
    expect(state.ops?.dns).toEqual([1, 2])
    expect(state.ops?.network).toEqual([0])
    expect(state.ops?.https).toBeUndefined()
  })
})
