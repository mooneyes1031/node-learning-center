import type {
  EcosystemCategory,
  EcosystemGoalId,
  EcosystemItem,
} from '@/data/ecosystem'

export interface EcosystemFilter {
  goal: EcosystemGoalId | null
  category: EcosystemCategory | '全部'
  query: string
}

export const defaultEcosystemFilter: EcosystemFilter = {
  goal: null,
  category: '全部',
  query: '',
}

function searchableText(item: EcosystemItem): string {
  return [
    item.name,
    item.category,
    item.maturity,
    item.tagline,
    item.what,
    item.why,
    ...item.tags,
    ...item.related.map((link) => link.label),
  ]
    .join(' ')
    .toLowerCase()
}

/** 同时按目标、类别和关键词过滤生态条目，三个条件取交集。 */
export function filterEcosystemItems(
  items: readonly EcosystemItem[],
  filter: EcosystemFilter,
): EcosystemItem[] {
  const query = filter.query.trim().toLowerCase()
  return items.filter((item) => {
    if (filter.goal && !item.goals.includes(filter.goal)) return false
    if (filter.category !== '全部' && item.category !== filter.category) return false
    if (!query) return true
    return searchableText(item).includes(query)
  })
}

export function ecosystemCategoryCounts(
  items: readonly EcosystemItem[],
): Array<{ category: EcosystemCategory | '全部'; count: number }> {
  const counts = new Map<EcosystemCategory, number>()
  for (const item of items) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1)
  }
  return [
    { category: '全部', count: items.length },
    ...[...counts.entries()].map(([category, count]) => ({ category, count })),
  ]
}
