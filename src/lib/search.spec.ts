import { describe, expect, it } from 'vitest'
import { highlightParts, searchItems, searchItemsDetailed } from './search'
import type { SearchItem } from '@/types/content'

const items: SearchItem[] = [
  {
    type: 'lesson',
    title: '缓存击穿与缓存穿透',
    subtitle: '场景设计 · 12 分钟',
    href: '/learn/cache',
    keywords: '缓存 击穿 穿透 布隆过滤器 互斥锁',
  },
  {
    type: 'project',
    title: '商品详情缓存层',
    subtitle: '4 小时 · Redis',
    href: '/projects/cache',
    keywords: 'cache-aside TTL singleflight 缓存',
  },
  {
    type: 'command',
    title: 'SET',
    subtitle: 'String 与 Key · 写入字符串',
    href: '/commands?q=SET',
    keywords: 'set key value ex nx xx',
  },
  {
    type: 'lesson',
    title: 'SET 命令详解',
    subtitle: '基础 · 8 分钟',
    href: '/learn/set',
    keywords: '字符串 过期 NX',
  },
]

describe('searchItems', () => {
  it('returns nothing for empty or whitespace queries', () => {
    expect(searchItems(items, '')).toEqual([])
    expect(searchItems(items, '   ')).toEqual([])
  })

  it('matches title, subtitle and keywords', () => {
    expect(searchItems(items, '击穿').map((item) => item.href)).toEqual(['/learn/cache'])
    expect(searchItems(items, '布隆').map((item) => item.href)).toEqual(['/learn/cache'])
    expect(searchItems(items, 'Redis').map((item) => item.href)).toEqual(['/projects/cache'])
  })

  it('requires every term to match', () => {
    expect(searchItems(items, '缓存 TTL').map((item) => item.href)).toEqual(['/projects/cache'])
    expect(searchItems(items, '缓存 不存在的词')).toEqual([])
  })

  it('ranks an exact command title first', () => {
    const results = searchItems(items, 'SET')
    expect(results[0]?.title).toBe('SET')
    expect(results.map((item) => item.title)).toContain('SET 命令详解')
  })

  it('respects the result limit', () => {
    expect(searchItems(items, '缓存', 1)).toHaveLength(1)
  })
})

describe('full-text search', () => {
  const bodyItems: SearchItem[] = [
    {
      type: 'lesson',
      title: '事件循环',
      subtitle: '异步与流 · 12 分钟',
      href: '/learn/event-loop',
      keywords: '微任务 宏任务',
      body: '事件循环每一轮会先执行调用栈里的同步代码，然后清空微任务队列。process.nextTick 的回调会在 Promise 微任务之前执行。',
    },
    {
      type: 'lesson',
      title: '流与背压',
      subtitle: '异步与流 · 16 分钟',
      href: '/learn/streams',
      keywords: '流 背压',
      body: '当消费者处理速度跟不上生产者时，可写流会返回 false，这就是背压信号。'.repeat(4),
    },
  ]

  it('matches lesson body text that is absent from metadata', () => {
    expect(bodyItems[0]?.keywords).not.toContain('调用栈')
    expect(searchItems(bodyItems, '调用栈').map((item) => item.href)).toEqual([
      '/learn/event-loop',
    ])
  })

  it('returns a bounded snippet around the first body match', () => {
    const [result] = searchItemsDetailed(bodyItems, '背压信号')
    expect(result?.item.href).toBe('/learn/streams')
    expect(result?.snippet).toContain('背压信号')
    expect(result?.snippet.length).toBeLessThanOrEqual(100)
    expect(result?.snippet.endsWith('…')).toBe(true)
  })

  it('falls back to keywords when the body has no match', () => {
    const [result] = searchItemsDetailed(items, '布隆')
    expect(result?.item.href).toBe('/learn/cache')
    expect(result?.snippet).toContain('布隆')
  })
})

describe('highlightParts', () => {
  it('marks repeated matches without losing text', () => {
    const parts = highlightParts('缓存缓存 TTL', '缓存')
    expect(parts.map((part) => part.text).join('')).toBe('缓存缓存 TTL')
    expect(parts.filter((part) => part.match).map((part) => part.text)).toEqual([
      '缓存',
      '缓存',
    ])
  })

  it('is case-insensitive and supports multiple terms', () => {
    const parts = highlightParts('Promise 与 process.nextTick', 'promise nexttick')
    expect(parts.filter((part) => part.match).map((part) => part.text)).toEqual([
      'Promise',
      'nextTick',
    ])
  })

  it('treats regular expression characters as literal text', () => {
    const parts = highlightParts('C++ 与 C#', 'C++')
    expect(parts.filter((part) => part.match).map((part) => part.text)).toEqual(['C++'])
  })
})
