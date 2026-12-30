import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { CourseModule, Lesson, Project, QuizAttempt } from '@/types/content'
import { allLessons, courseModules, totalLessonMinutes } from '@/data/courses'
import { jsLabTasks } from '@/data/jsLabs'
import { opsLayers } from '@/data/opsHandbook'
import { engineeringTopics } from '@/data/topics'
import {
  addQuizAttempt,
  checklistProgress,
  completeJsLab,
  completeLesson,
  courseProgress,
  createEmptyProgress,
  exerciseProgress,
  jsLabSummary,
  moduleProgress,
  nextIncompleteLesson,
  opsLayerProgress,
  opsSummary,
  mergeProgress,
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
  type ProgressState,
} from '@/lib/progress'

export const PROGRESS_STORAGE_KEY = 'node-learning-center-progress-v1'

function readInitial(): ProgressState {
  try {
    return parseProgress(localStorage.getItem(PROGRESS_STORAGE_KEY))
  } catch {
    return createEmptyProgress()
  }
}

export const useProgressStore = defineStore('progress', () => {
  const state = ref<ProgressState>(readInitial())

  const completedSet = computed(() => new Set(state.value.completedLessons))
  const favoriteLessons = computed(() =>
    allLessons.filter((lesson) => (state.value.favorites ?? []).includes(lesson.slug)),
  )
  const course = computed(() => courseProgress(state.value.completedLessons, allLessons))
  const nextLesson = computed(() => nextIncompleteLesson(allLessons, state.value.completedLessons))
  const quiz = computed(() => quizSummary(state.value.quizAttempts))
  const quizReview = computed(() => quizReviewRecords(state.value))
  const quizReviewCount = computed(() => quizReview.value.length)
  const practice = computed(() =>
    practiceProgress(allLessons, state.value.checklist ?? {}, state.value.exercises ?? {}),
  )
  const ops = computed(() => opsSummary(opsLayers, state.value.ops ?? {}))
  const topics = computed(() =>
    topicsSummary(engineeringTopics, state.value.topics ?? {}),
  )
  const jsLabs = computed(() => jsLabSummary(state.value, jsLabTasks))
  const remainingMinutes = computed(() =>
    Math.max(0, totalLessonMinutes - state.value.completedLessons.reduce((sum, slug) => {
      const lesson = allLessons.find((item) => item.slug === slug)
      return sum + (lesson?.minutes ?? 0)
    }, 0)),
  )

  function moduleStats(module: CourseModule) {
    return moduleProgress(state.value.completedLessons, module.lessons)
  }

  function isLessonDone(slug: string): boolean {
    return completedSet.value.has(slug)
  }

  function toggleLessonDone(slug: string) {
    state.value = toggleLesson(state.value, slug)
  }

  function markLessonDone(slug: string) {
    state.value = completeLesson(state.value, slug)
  }

  function isFavorite(slug: string): boolean {
    return (state.value.favorites ?? []).includes(slug)
  }

  function toggleFavorite(slug: string) {
    state.value = toggleFavoriteLesson(state.value, slug)
  }

  function noteFor(slug: string): string {
    return state.value.notes?.[slug] ?? ''
  }

  function saveNote(slug: string, text: string) {
    state.value = setLessonNote(state.value, slug, text)
  }

  function projectStats(project: Project) {
    return projectProgress(state.value, project.slug, project.steps.length)
  }

  function toggleStep(projectSlug: string, stepIndex: number) {
    state.value = toggleProjectStep(state.value, projectSlug, stepIndex)
  }

  function checklistStats(lessonSlug: string, totalItems: number) {
    return checklistProgress(state.value, lessonSlug, totalItems)
  }

  function toggleChecklist(lessonSlug: string, itemIndex: number) {
    state.value = toggleChecklistItem(state.value, lessonSlug, itemIndex)
  }

  function clearChecklist(lessonSlug: string) {
    const next = { ...(state.value.checklist ?? {}) }
    delete next[lessonSlug]
    state.value = { ...state.value, checklist: next }
  }

  function exerciseStats(lessonSlug: string, totalExercises: number) {
    return exerciseProgress(state.value, lessonSlug, totalExercises)
  }

  function toggleExercise(lessonSlug: string, exerciseIndex: number) {
    state.value = toggleExerciseMastery(state.value, lessonSlug, exerciseIndex)
  }

  function isJsLabPassed(taskId: string): boolean {
    return (state.value.jsLabs ?? []).includes(taskId)
  }

  function markJsLabPassed(taskId: string) {
    state.value = completeJsLab(state.value, taskId)
  }

  function opsLayerStats(layerId: string, totalItems: number) {
    return opsLayerProgress(state.value, layerId, totalItems)
  }

  function toggleOps(layerId: string, itemIndex: number) {
    state.value = toggleOpsItem(state.value, layerId, itemIndex)
  }

  function clearOps(layerId: string) {
    const next = { ...(state.value.ops ?? {}) }
    delete next[layerId]
    state.value = { ...state.value, ops: next }
  }

  function topicStats(topicSlug: string, totalActions: number) {
    return topicProgress(state.value, topicSlug, totalActions)
  }

  function toggleTopic(topicSlug: string, actionIndex: number) {
    state.value = toggleTopicAction(state.value, topicSlug, actionIndex)
  }

  function clearTopic(topicSlug: string) {
    const next = { ...(state.value.topics ?? {}) }
    delete next[topicSlug]
    state.value = { ...state.value, topics: next }
  }

  function recordQuizAttempt(attempt: QuizAttempt) {
    state.value = addQuizAttempt(state.value, attempt)
  }

  function recordReviewAnswer(input: {
    questionId: string
    setId: string
    correct: boolean
  }) {
    state.value = recordQuizAnswer(state.value, input)
  }

  function resolveReview(questionId: string) {
    state.value = resolveQuizReview(state.value, questionId)
  }

  function clearReview() {
    state.value = { ...state.value, quizReview: {} }
  }

  function exportProgress(): string {
    return serializeProgress(state.value)
  }

  function importProgress(raw: string, mode: 'replace' | 'merge' = 'replace'): ProgressState {
    const next = parseProgressExport(raw)
    state.value = mode === 'merge' ? mergeProgress(state.value, next) : next
    return state.value
  }

  function reset() {
    state.value = createEmptyProgress()
  }

  function lastLessons(limit = 4): Lesson[] {
    const completed = new Set(state.value.completedLessons)
    return allLessons.filter((lesson) => completed.has(lesson.slug)).slice(-limit).reverse()
  }

  watch(
    state,
    (value) => {
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(value))
      } catch {
        // 存储不可用时仍保留当前会话内的进度。
      }
    },
    { deep: true },
  )

  return {
    state,
    completedSet,
    favoriteLessons,
    course,
    nextLesson,
    quiz,
    practice,
    ops,
    topics,
    jsLabs,
    quizReview,
    quizReviewCount,
    remainingMinutes,
    moduleStats,
    isLessonDone,
    toggleLessonDone,
    markLessonDone,
    isFavorite,
    toggleFavorite,
    noteFor,
    saveNote,
    projectStats,
    toggleStep,
    checklistStats,
    toggleChecklist,
    clearChecklist,
    exerciseStats,
    toggleExercise,
    isJsLabPassed,
    markJsLabPassed,
    opsLayerStats,
    toggleOps,
    clearOps,
    topicStats,
    toggleTopic,
    clearTopic,
    recordQuizAttempt,
    recordReviewAnswer,
    resolveReview,
    clearReview,
    exportProgress,
    importProgress,
    reset,
    lastLessons,
    modules: courseModules,
  }
})
