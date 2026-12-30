import { describe, expect, it } from 'vitest'
import { ecosystemItems } from '@/data/ecosystem'
import {
  ecosystemCategoryCounts,
  filterEcosystemItems,
  type EcosystemFilter,
} from './ecosystem'

function filter(overrides: Partial<EcosystemFilter>): EcosystemFilter {
  return { goal: null, category: '全部', query: '', ...overrides }
}

describe('ecosystem filtering', () => {
  it('filters by goal', () => {
    const ai = filterEcosystemItems(ecosystemItems, filter({ goal: 'ai' }))
    expect(ai.length).toBeGreaterThanOrEqual(5)
    expect(ai.every((item) => item.goals.includes('ai'))).toBe(true)
    expect(ai.some((item) => item.name === 'MCP TypeScript SDK')).toBe(true)
  })

  it('filters by category', () => {
    const data = filterEcosystemItems(ecosystemItems, filter({ category: '数据与校验' }))
    expect(data.length).toBeGreaterThanOrEqual(4)
    expect(data.every((item) => item.category === '数据与校验')).toBe(true)
    expect(data.some((item) => item.name === 'Prisma')).toBe(true)
  })

  it('matches names, tags and related lesson labels', () => {
    expect(
      filterEcosystemItems(ecosystemItems, filter({ query: 'Prisma' })).map(
        (item) => item.name,
      ),
    ).toEqual(expect.arrayContaining(['Prisma', 'Drizzle ORM']))
    expect(
      filterEcosystemItems(ecosystemItems, filter({ query: 'WebSocket' })).map(
        (item) => item.name,
      ),
    ).toEqual(expect.arrayContaining(['Socket.IO', 'ws']))
    expect(
      filterEcosystemItems(ecosystemItems, filter({ query: 'MCP 工具服务专题' })).length,
    ).toBeGreaterThanOrEqual(1)
  })

  it('combines goal, category and query as an intersection', () => {
    expect(
      filterEcosystemItems(
        ecosystemItems,
        filter({ goal: 'api', category: '数据与校验', query: 'Prisma' }),
      ).map((item) => item.name),
    ).toEqual(['Prisma', 'Drizzle ORM'])
    expect(
      filterEcosystemItems(
        ecosystemItems,
        filter({ goal: 'api', category: '数据与校验', query: 'Kysely' }),
      ).map((item) => item.name),
    ).toEqual(['Kysely'])
    expect(
      filterEcosystemItems(
        ecosystemItems,
        filter({ goal: 'ai', category: 'Web 框架', query: '' }),
      ).map((item) => item.name),
    ).toEqual(['Fastify'])
    expect(
      filterEcosystemItems(ecosystemItems, filter({ query: 'not-a-real-project' })),
    ).toEqual([])
  })

  it('counts categories including the all entry', () => {
    const counts = ecosystemCategoryCounts(ecosystemItems)
    expect(counts[0]).toEqual({ category: '全部', count: ecosystemItems.length })
    expect(
      counts.slice(1).reduce((sum, entry) => sum + entry.count, 0),
    ).toBe(ecosystemItems.length)
    expect(counts.find((entry) => entry.category === 'AI 与 MCP')?.count).toBeGreaterThanOrEqual(5)
  })
})
