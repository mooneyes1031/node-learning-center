import type { JsLabTask, Lesson, OpsLayer, QuizAttempt, QuizReviewRecord, Topic } from '@/types/content'

export const PROGRESS_VERSION = 1
export const PROGRESS_EXPORT_APP = 'node-learning-center'
export const NOTE_MAX_LENGTH = 2000

export interface ProgressState {
  version: number
  completedLessons: string[]
  projectSteps: Record<string, number[]>
  checklist: Record<string, number[]>
  exercises: Record<string, number[]>
  ops: Record<string, number[]>
  topics: Record<string, number[]>
  jsLabs: string[]
  favorites: string[]
  notes: Record<string, string>
  quizAttempts: QuizAttempt[]
  quizReview: Record<string, QuizReviewRecord>
}

export function createEmptyProgress(): ProgressState {
  return {
    version: PROGRESS_VERSION,
    completedLessons: [],
    projectSteps: {},
    checklist: {},
    exercises: {},
    ops: {},
    topics: {},
    jsLabs: [],
    favorites: [],
    notes: {},
    quizAttempts: [],
    quizReview: {},
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isQuizAttempt(value: unknown): value is QuizAttempt {
  if (!value || typeof value !== 'object') return false
  const attempt = value as Record<string, unknown>
  return (
    typeof attempt.setId === 'string' &&
    typeof attempt.score === 'number' &&
    typeof attempt.total === 'number' &&
    typeof attempt.at === 'string' &&
    attempt.score >= 0 &&
    attempt.total > 0 &&
    attempt.score <= attempt.total
  )
}

function parseIndexMap(value: unknown): Record<string, number[]> {
  const map: Record<string, number[]> = {}
  if (!value || typeof value !== 'object') return map
  for (const [slug, items] of Object.entries(value)) {
    if (isStringArray(items)) continue
    if (Array.isArray(items)) {
      map[slug] = [
        ...new Set(items.filter((item): item is number => Number.isInteger(item) && item >= 0)),
      ]
    }
  }
  return map
}

function parseQuizReview(value: unknown): Record<string, QuizReviewRecord> {
  const review: Record<string, QuizReviewRecord> = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return review
  for (const item of Object.values(value)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const record = item as Record<string, unknown>
    const questionId = record.questionId
    const setId = record.setId
    const wrongAt = record.wrongAt
    const attempts = record.attempts
    if (typeof questionId !== 'string' || questionId.length === 0) continue
    if (typeof setId !== 'string' || setId.length === 0) continue
    if (typeof wrongAt !== 'string' || Number.isNaN(Date.parse(wrongAt))) continue
    if (typeof attempts !== 'number' || !Number.isInteger(attempts) || attempts < 1) continue
    review[questionId] = { questionId, setId, wrongAt, attempts }
  }
  return review
}

function parseNotes(value: unknown): Record<string, string> {
  const notes: Record<string, string> = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return notes
  for (const [slug, text] of Object.entries(value)) {
    if (typeof text !== 'string') continue
    const trimmed = text.trim()
    if (!trimmed) continue
    notes[slug] = trimmed.slice(0, NOTE_MAX_LENGTH)
  }
  return notes
}

export function parseProgress(raw: string | null): ProgressState {
  if (!raw) return createEmptyProgress()
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return createEmptyProgress()
    const record = parsed as Record<string, unknown>
    const completedLessons = isStringArray(record.completedLessons)
      ? [...new Set(record.completedLessons)]
      : []
    const favorites = Array.isArray(record.favorites)
      ? [
          ...new Set(
            record.favorites.filter(
              (slug): slug is string => typeof slug === 'string' && slug.length > 0,
            ),
          ),
        ]
      : []
    const quizAttempts = Array.isArray(record.quizAttempts)
      ? record.quizAttempts.filter(isQuizAttempt).slice(-50)
      : []
    const projectSteps = parseIndexMap(record.projectSteps)
    const checklist = parseIndexMap(record.checklist)
    const exercises = parseIndexMap(record.exercises)
    const ops = parseIndexMap(record.ops)
    const topics = parseIndexMap(record.topics)
    const jsLabs = Array.isArray(record.jsLabs)
      ? [
          ...new Set(
            record.jsLabs.filter(
              (id): id is string => typeof id === 'string' && id.length > 0,
            ),
          ),
        ]
      : []
    const quizReview = parseQuizReview(record.quizReview)
    return {
      version: PROGRESS_VERSION,
      completedLessons,
      projectSteps,
      checklist,
      exercises,
      ops,
      topics,
      jsLabs,
      favorites,
      notes: parseNotes(record.notes),
      quizAttempts,
      quizReview,
    }
  } catch {
    return createEmptyProgress()
  }
}

export function toggleLesson(state: ProgressState, slug: string): ProgressState {
  const exists = state.completedLessons.includes(slug)
  return {
    ...state,
    completedLessons: exists
      ? state.completedLessons.filter((item) => item !== slug)
      : [...state.completedLessons, slug],
  }
}

export function completeLesson(state: ProgressState, slug: string): ProgressState {
  if (state.completedLessons.includes(slug)) return state
  return { ...state, completedLessons: [...state.completedLessons, slug] }
}

export function toggleProjectStep(
  state: ProgressState,
  projectSlug: string,
  stepIndex: number,
): ProgressState {
  const steps = state.projectSteps[projectSlug] ?? []
  const next = steps.includes(stepIndex)
    ? steps.filter((step) => step !== stepIndex)
    : [...steps, stepIndex].sort((a, b) => a - b)
  return {
    ...state,
    projectSteps: { ...state.projectSteps, [projectSlug]: next },
  }
}

export function toggleChecklistItem(
  state: ProgressState,
  lessonSlug: string,
  itemIndex: number,
): ProgressState {
  const items = state.checklist[lessonSlug] ?? []
  const next = items.includes(itemIndex)
    ? items.filter((item) => item !== itemIndex)
    : [...items, itemIndex].sort((a, b) => a - b)
  return {
    ...state,
    checklist: { ...state.checklist, [lessonSlug]: next },
  }
}

export function toggleExerciseMastery(
  state: ProgressState,
  lessonSlug: string,
  exerciseIndex: number,
): ProgressState {
  const exercises = state.exercises?.[lessonSlug] ?? []
  const next = exercises.includes(exerciseIndex)
    ? exercises.filter((item) => item !== exerciseIndex)
    : [...exercises, exerciseIndex].sort((a, b) => a - b)
  return {
    ...state,
    exercises: { ...(state.exercises ?? {}), [lessonSlug]: next },
  }
}

export function toggleOpsItem(
  state: ProgressState,
  layerId: string,
  itemIndex: number,
): ProgressState {
  const items = state.ops?.[layerId] ?? []
  const next = items.includes(itemIndex)
    ? items.filter((item) => item !== itemIndex)
    : [...items, itemIndex].sort((a, b) => a - b)
  return {
    ...state,
    ops: { ...(state.ops ?? {}), [layerId]: next },
  }
}

export function toggleTopicAction(
  state: ProgressState,
  topicSlug: string,
  actionIndex: number,
): ProgressState {
  const items = state.topics?.[topicSlug] ?? []
  const next = items.includes(actionIndex)
    ? items.filter((item) => item !== actionIndex)
    : [...items, actionIndex].sort((a, b) => a - b)
  return {
    ...state,
    topics: { ...(state.topics ?? {}), [topicSlug]: next },
  }
}

export function completeJsLab(state: ProgressState, taskId: string): ProgressState {
  const current = state.jsLabs ?? []
  if (current.includes(taskId)) return state
  return { ...state, jsLabs: [...current, taskId] }
}

export function jsLabSummary(
  state: ProgressState,
  tasks: readonly JsLabTask[],
): { completed: number; total: number; percent: number } {
  const done = new Set(state.jsLabs ?? [])
  const total = tasks.length
  const completed = tasks.filter((task) => done.has(task.id)).length
  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}

export function toggleFavoriteLesson(state: ProgressState, slug: string): ProgressState {
  const favorites = state.favorites ?? []
  const exists = favorites.includes(slug)
  return {
    ...state,
    favorites: exists
      ? favorites.filter((item) => item !== slug)
      : [...favorites, slug],
  }
}

export function setLessonNote(state: ProgressState, slug: string, text: string): ProgressState {
  const notes = { ...(state.notes ?? {}) }
  const trimmed = text.trim().slice(0, NOTE_MAX_LENGTH)
  if (!trimmed) {
    delete notes[slug]
  } else {
    notes[slug] = trimmed
  }
  return { ...state, notes }
}

export function addQuizAttempt(state: ProgressState, attempt: QuizAttempt): ProgressState {
  return {
    ...state,
    quizAttempts: [...state.quizAttempts, attempt].slice(-50),
  }
}

export function recordQuizAnswer(
  state: ProgressState,
  input: { questionId: string; setId: string; correct: boolean; at?: string },
): ProgressState {
  const existing = state.quizReview[input.questionId]
  if (input.correct) {
    if (!existing) return state
    const review = { ...state.quizReview }
    delete review[input.questionId]
    return { ...state, quizReview: review }
  }
  return {
    ...state,
    quizReview: {
      ...state.quizReview,
      [input.questionId]: {
        questionId: input.questionId,
        setId: input.setId,
        wrongAt: input.at ?? new Date().toISOString(),
        attempts: (existing?.attempts ?? 0) + 1,
      },
    },
  }
}

export function resolveQuizReview(state: ProgressState, questionId: string): ProgressState {
  if (!state.quizReview[questionId]) return state
  const review = { ...state.quizReview }
  delete review[questionId]
  return { ...state, quizReview: review }
}

export function quizReviewRecords(state: ProgressState): QuizReviewRecord[] {
  return Object.values(state.quizReview).sort((left, right) =>
    right.wrongAt.localeCompare(left.wrongAt),
  )
}

export function serializeProgress(state: ProgressState, at = new Date()): string {
  return JSON.stringify(
    {
      app: PROGRESS_EXPORT_APP,
      version: PROGRESS_VERSION,
      exportedAt: at.toISOString(),
      progress: state,
    },
    null,
    2,
  )
}

export function parseProgressExport(raw: string): ProgressState {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('文件不是有效的 JSON')
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('进度文件格式不正确')
  }
  const record = parsed as Record<string, unknown>
  const payload = record.app === PROGRESS_EXPORT_APP ? record.progress : record
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('文件里没有可导入的进度')
  }
  if ((payload as Record<string, unknown>).version !== PROGRESS_VERSION) {
    throw new Error('进度文件版本不兼容')
  }
  return parseProgress(JSON.stringify(payload))
}

function mergeIndexMap(
  base: Record<string, number[]>,
  incoming: Record<string, number[]>,
): Record<string, number[]> {
  const merged: Record<string, number[]> = { ...base }
  for (const [key, values] of Object.entries(incoming)) {
    merged[key] = [...new Set([...(merged[key] ?? []), ...values])].sort((a, b) => a - b)
  }
  return merged
}

function mergeNotes(base: Record<string, string>, incoming: Record<string, string>): Record<string, string> {
  const merged: Record<string, string> = { ...base }
  for (const [slug, text] of Object.entries(incoming)) {
    const current = merged[slug]
    if (!current) {
      merged[slug] = text
    } else if (current.includes(text)) {
      merged[slug] = current
    } else if (text.includes(current)) {
      merged[slug] = text
    } else {
      merged[slug] = `${current}\n\n${text}`.slice(0, NOTE_MAX_LENGTH)
    }
  }
  return merged
}

function mergeQuizAttempts(base: readonly QuizAttempt[], incoming: readonly QuizAttempt[]): QuizAttempt[] {
  const seen = new Set<string>()
  return [...base, ...incoming]
    .filter((attempt) => {
      const key = `${attempt.setId}|${attempt.at}|${attempt.score}/${attempt.total}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((left, right) => left.at.localeCompare(right.at))
    .slice(-50)
}

function mergeQuizReview(
  base: Record<string, QuizReviewRecord>,
  incoming: Record<string, QuizReviewRecord>,
): Record<string, QuizReviewRecord> {
  const merged: Record<string, QuizReviewRecord> = { ...base }
  for (const [questionId, record] of Object.entries(incoming)) {
    const current = merged[questionId]
    if (!current) {
      merged[questionId] = record
      continue
    }
    const latest =
      Date.parse(record.wrongAt) >= Date.parse(current.wrongAt) ? record : current
    merged[questionId] = {
      ...latest,
      attempts: Math.max(current.attempts, record.attempts),
    }
  }
  return merged
}

/** 合并两份进度：保留两边独有的记录，冲突时取更完整或更新的版本。 */
export function mergeProgress(base: ProgressState, incoming: ProgressState): ProgressState {
  return {
    version: PROGRESS_VERSION,
    completedLessons: [...new Set([...base.completedLessons, ...incoming.completedLessons])],
    projectSteps: mergeIndexMap(base.projectSteps ?? {}, incoming.projectSteps ?? {}),
    checklist: mergeIndexMap(base.checklist ?? {}, incoming.checklist ?? {}),
    exercises: mergeIndexMap(base.exercises ?? {}, incoming.exercises ?? {}),
    ops: mergeIndexMap(base.ops ?? {}, incoming.ops ?? {}),
    topics: mergeIndexMap(base.topics ?? {}, incoming.topics ?? {}),
    jsLabs: [...new Set([...(base.jsLabs ?? []), ...(incoming.jsLabs ?? [])])],
    favorites: [...new Set([...(base.favorites ?? []), ...(incoming.favorites ?? [])])],
    notes: mergeNotes(base.notes ?? {}, incoming.notes ?? {}),
    quizAttempts: mergeQuizAttempts(base.quizAttempts ?? [], incoming.quizAttempts ?? []),
    quizReview: mergeQuizReview(base.quizReview ?? {}, incoming.quizReview ?? {}),
  }
}

export function courseProgress(completed: readonly string[], lessons: readonly Lesson[]) {
  const done = lessons.filter((lesson) => completed.includes(lesson.slug))
  const percent = lessons.length === 0 ? 0 : Math.round((done.length / lessons.length) * 100)
  return {
    completed: done.length,
    total: lessons.length,
    percent,
    minutes: done.reduce((sum, lesson) => sum + lesson.minutes, 0),
  }
}

export function moduleProgress(
  completed: readonly string[],
  lessons: readonly Lesson[],
): { completed: number; total: number; percent: number } {
  const done = lessons.filter((lesson) => completed.includes(lesson.slug)).length
  return {
    completed: done,
    total: lessons.length,
    percent: lessons.length === 0 ? 0 : Math.round((done / lessons.length) * 100),
  }
}

export function nextIncompleteLesson(
  lessons: readonly Lesson[],
  completed: readonly string[],
): Lesson | null {
  return lessons.find((lesson) => !completed.includes(lesson.slug)) ?? null
}

function countValidIndexes(indexes: readonly number[] | undefined, total: number): number {
  const valid = (indexes ?? []).filter(
    (index) => Number.isInteger(index) && index >= 0 && index < total,
  )
  return new Set(valid).size
}

function countIndexProgress(
  indexes: readonly number[] | undefined,
  total: number,
): { completed: number; total: number; percent: number } {
  const completed = countValidIndexes(indexes, total)
  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}

export function projectProgress(
  state: ProgressState,
  projectSlug: string,
  totalSteps: number,
): { completed: number; total: number; percent: number } {
  return countIndexProgress(state.projectSteps[projectSlug], totalSteps)
}

export function checklistProgress(
  state: ProgressState,
  lessonSlug: string,
  totalItems: number,
): { completed: number; total: number; percent: number } {
  return countIndexProgress(state.checklist?.[lessonSlug], totalItems)
}

export function exerciseProgress(
  state: ProgressState,
  lessonSlug: string,
  totalExercises: number,
): { completed: number; total: number; percent: number } {
  return countIndexProgress(state.exercises?.[lessonSlug], totalExercises)
}

export function opsLayerProgress(
  state: ProgressState,
  layerId: string,
  totalItems: number,
): { completed: number; total: number; percent: number } {
  return countIndexProgress(state.ops?.[layerId], totalItems)
}

export function opsSummary(
  layers: readonly OpsLayer[],
  ops: Record<string, number[]> | undefined,
): { completed: number; total: number; percent: number } {
  let completed = 0
  let total = 0
  for (const layer of layers) {
    total += layer.items.length
    completed += countValidIndexes(ops?.[layer.id], layer.items.length)
  }
  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}

export function topicProgress(
  state: ProgressState,
  topicSlug: string,
  totalActions: number,
): { completed: number; total: number; percent: number } {
  return countIndexProgress(state.topics?.[topicSlug], totalActions)
}

export function topicsSummary(
  topics: readonly Topic[],
  completed: Record<string, number[]> | undefined,
): { completed: number; total: number; percent: number } {
  let done = 0
  let total = 0
  for (const topic of topics) {
    total += topic.checklist.length
    done += countValidIndexes(completed?.[topic.slug], topic.checklist.length)
  }
  return {
    completed: done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

export function practiceProgress(
  lessons: readonly Lesson[],
  checklist: Record<string, number[]>,
  exercises: Record<string, number[]>,
): {
  checklist: { completed: number; total: number; percent: number }
  exercises: { completed: number; total: number; percent: number }
} {
  let checklistDone = 0
  let checklistTotal = 0
  let exerciseDone = 0
  let exerciseTotal = 0

  for (const lesson of lessons) {
    const checklistCount = lesson.deepDive?.checklist.length ?? 0
    const exerciseCount = 1 + (lesson.deepDive?.exercises.length ?? 0)
    checklistTotal += checklistCount
    exerciseTotal += exerciseCount
    checklistDone += countValidIndexes(checklist[lesson.slug], checklistCount)
    exerciseDone += countValidIndexes(exercises[lesson.slug], exerciseCount)
  }

  return {
    checklist: {
      completed: checklistDone,
      total: checklistTotal,
      percent: checklistTotal === 0 ? 0 : Math.round((checklistDone / checklistTotal) * 100),
    },
    exercises: {
      completed: exerciseDone,
      total: exerciseTotal,
      percent: exerciseTotal === 0 ? 0 : Math.round((exerciseDone / exerciseTotal) * 100),
    },
  }
}

export function quizSummary(attempts: readonly QuizAttempt[]) {
  if (attempts.length === 0) {
    return { attempts: 0, average: 0, best: 0, lastAt: null as string | null }
  }
  const percentages = attempts.map((attempt) =>
    attempt.total === 0 ? 0 : Math.round((attempt.score / attempt.total) * 100),
  )
  return {
    attempts: attempts.length,
    average: Math.round(percentages.reduce((sum, value) => sum + value, 0) / percentages.length),
    best: Math.max(...percentages),
    lastAt: attempts[attempts.length - 1]?.at ?? null,
  }
}
