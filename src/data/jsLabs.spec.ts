import { describe, expect, it } from 'vitest'
import { allLessons } from './courses'
import { findJsLabPack, findJsLabTask, jsLabPacks, jsLabTasks, tasksForPack } from './jsLabs'
import { evaluateLabCode } from '@/lib/jsLabHarness'

describe('JavaScript practice lab data', () => {
  it('has six packs and thirty-six unique runnable tasks covering every JS foundation lesson', () => {
    expect(jsLabPacks).toHaveLength(6)
    expect(jsLabTasks).toHaveLength(36)
    expect(new Set(jsLabTasks.map((task) => task.id)).size).toBe(jsLabTasks.length)
    expect(new Set(jsLabPacks.map((pack) => pack.id)).size).toBe(jsLabPacks.length)

    const jsLessons = allLessons.filter((lesson) => lesson.moduleId === 'javascript')
    const jsLessonSlugs = new Set(jsLessons.map((lesson) => lesson.slug))
    const usedLessons = new Set(jsLabTasks.map((task) => task.lessonSlug))
    expect(usedLessons.size).toBe(jsLessons.length)
    for (const lesson of jsLessons) expect(usedLessons.has(lesson.slug), lesson.slug).toBe(true)

    for (const pack of jsLabPacks) {
      expect(pack.label).toMatch(/^PACK \d{2}$/)
      expect(pack.title.length).toBeGreaterThan(0)
      expect(pack.description.length).toBeGreaterThan(20)
      expect(pack.lessonSlugs.length).toBeGreaterThan(0)
      expect(tasksForPack(pack.id).length).toBe(6)
      expect(findJsLabPack(pack.id)).toBe(pack)
      const packTasks = tasksForPack(pack.id)
      for (const slug of pack.lessonSlugs) {
        expect(jsLessonSlugs.has(slug), `${pack.id}: ${slug}`).toBe(true)
        expect(
          packTasks.some((task) => task.lessonSlug === slug),
          `${pack.id} should have a task for ${slug}`,
        ).toBe(true)
      }
    }
  })

  it('gives every task complete teaching copy, starter code and test cases', () => {
    for (const task of jsLabTasks) {
      expect(findJsLabPack(task.packId), task.id).toBeDefined()
      expect(findJsLabTask(task.id)).toBe(task)
      expect(allLessons.some((lesson) => lesson.slug === task.lessonSlug), task.id).toBe(true)
      expect(['入门', '进阶', '实战']).toContain(task.level)
      expect(task.title.length, task.id).toBeGreaterThan(4)
      expect(task.prompt.length, task.id).toBeGreaterThan(30)
      expect(task.requirements.length, task.id).toBeGreaterThanOrEqual(3)
      expect(task.hint.length, task.id).toBeGreaterThan(20)
      expect(task.solution.length, task.id).toBeGreaterThan(20)
      expect(task.explanation.length, task.id).toBeGreaterThan(30)
      expect(task.tests.length, task.id).toBeGreaterThanOrEqual(3)
      expect(task.solution, task.id).not.toBe(task.starter)
      for (const test of task.tests) {
        expect(test.name.length, task.id).toBeGreaterThan(2)
        expect(test.code.length, task.id).toBeGreaterThan(2)
      }
    }
  })

  it('passes every reference solution against its own tests', async () => {
    for (const task of jsLabTasks) {
      const evaluation = await evaluateLabCode(task.solution, task.entry, task.tests)
      expect(evaluation.compileError, task.id).toBeUndefined()
      const failed = evaluation.results.filter((result) => !result.passed).map((result) => result.name)
      expect(failed, `${task.id}: ${failed.join(' / ')}`).toEqual([])
      expect(evaluation.results, task.id).toHaveLength(task.tests.length)
    }
  }, 20_000)

  it('keeps every starter incomplete so the tests actually require work', async () => {
    for (const task of jsLabTasks) {
      const evaluation = await evaluateLabCode(task.starter, task.entry, task.tests)
      expect(evaluation.compileError, task.id).toBeUndefined()
      expect(
        evaluation.results.some((result) => !result.passed),
        `${task.id} starter should not pass every test`,
      ).toBe(true)
    }
  }, 20_000)
})
