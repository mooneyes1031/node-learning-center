import { describe, expect, it } from 'vitest'
import {
  ecosystemCategories,
  ecosystemGoals,
  ecosystemItems,
  ecosystemItemCount,
} from './ecosystem'
import { findLesson } from './courses'
import { findTopic } from './topics'
import { findProject } from './projects'
import { findQuizSet } from './quizzes'

function routeExists(to: string): boolean {
  const path = to.split('#')[0] ?? to
  if (path.startsWith('/learn/')) return Boolean(findLesson(path.slice('/learn/'.length)))
  if (path.startsWith('/topics/')) return Boolean(findTopic(path.slice('/topics/'.length)))
  if (path.startsWith('/projects/')) return Boolean(findProject(path.slice('/projects/'.length)))
  if (path.startsWith('/quiz/')) return Boolean(findQuizSet(path.slice('/quiz/'.length)))
  return ['/', '/commands', '/handbook', '/ops', '/progress', '/ecosystem'].includes(path)
}

describe('ecosystem radar data', () => {
  it('keeps a curated, unique list with every category and goal in use', () => {
    expect(ecosystemItemCount).toBeGreaterThanOrEqual(30)
    expect(new Set(ecosystemItems.map((item) => item.name)).size).toBe(ecosystemItems.length)
    expect(new Set(ecosystemItems.map((item) => item.category))).toEqual(
      new Set(ecosystemCategories),
    )

    for (const item of ecosystemItems) {
      expect(item.goals.length, item.name).toBeGreaterThanOrEqual(1)
      expect(item.tags.length, item.name).toBeGreaterThanOrEqual(2)
    }
    for (const goal of ecosystemGoals) {
      expect(
        ecosystemItems.filter((item) => item.goals.includes(goal.id)).length,
        goal.id,
      ).toBeGreaterThanOrEqual(2)
    }
  })

  it('gives every item a concrete explanation, source and site entry', () => {
    for (const item of ecosystemItems) {
      expect(item.tagline.length, item.name).toBeGreaterThan(8)
      expect(item.what.length, item.name).toBeGreaterThan(20)
      expect(item.why.length, item.name).toBeGreaterThan(35)
      expect(item.website.startsWith('https://'), item.name).toBe(true)
      expect(item.related.length, item.name).toBeGreaterThanOrEqual(1)
    }
  })

  it('points every related link at a real page in this site', () => {
    for (const item of ecosystemItems) {
      for (const link of item.related) {
        expect(routeExists(link.to), `${item.name} -> ${link.to}`).toBe(true)
      }
    }
    for (const goal of ecosystemGoals) {
      expect(routeExists(goal.first.to), `${goal.id} -> ${goal.first.to}`).toBe(true)
    }
  })

  it('keeps recommended stacks grounded in listed projects', () => {
    const names = new Set(ecosystemItems.map((item) => item.name))
    for (const goal of ecosystemGoals) {
      expect(goal.stack.length, goal.id).toBeGreaterThanOrEqual(3)
      for (const entry of goal.stack) {
        expect(names.has(entry.name), `${goal.id} -> ${entry.name}`).toBe(true)
        expect(entry.role.length, entry.name).toBeGreaterThan(4)
      }
    }
    expect(new Set(ecosystemGoals.map((goal) => goal.id)).size).toBe(ecosystemGoals.length)
  })
})
