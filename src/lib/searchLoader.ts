import type { SearchItem } from '@/types/content'

let pending: Promise<SearchItem[]> | null = null

/**
 * 全局搜索索引体积较大（课程正文、题库、命令等 238 条），
 * 这里用动态导入把它移出首屏关键路径，打开搜索或空闲时再加载。
 */
export function loadSearchIndex(): Promise<SearchItem[]> {
  if (!pending) {
    pending = import('./searchIndex').then((module) => module.searchIndex)
  }
  return pending
}
