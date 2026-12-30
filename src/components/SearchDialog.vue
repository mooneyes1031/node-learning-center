<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { highlightParts, searchItemsDetailed } from '@/lib/search'
import { loadSearchIndex } from '@/lib/searchLoader'
import type { SearchItem } from '@/types/content'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const router = useRouter()

const dialogRef = ref<HTMLDialogElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const resultsRef = ref<HTMLElement | null>(null)
const query = ref('')
const selectedIndex = ref(0)

const indexData = shallowRef<SearchItem[] | null>(null)
const indexError = ref(false)

function ensureIndex() {
  if (indexData.value || indexError.value) return
  loadSearchIndex()
    .then((data) => {
      indexData.value = data
    })
    .catch(() => {
      indexError.value = true
    })
}

const results = computed(() => (indexData.value ? searchItemsDetailed(indexData.value, query.value, 9) : []))
const resultParts = computed(() =>
  results.value.map((result) => highlightParts(result.snippet, query.value)),
)
const quickSearches = ['事件循环', '流与背压', '幂等', '优雅关闭', 'Worker']
const typeLabel: Record<SearchItem['type'], string> = {
  lesson: '课程',
  project: '项目',
  command: '命令',
  handbook: '手册',
  ops: '运维',
  topic: '专题',
  quiz: '测验',
  ecosystem: '生态',
  practice: '练习',
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      query.value = ''
      selectedIndex.value = 0
      ensureIndex()
      await nextTick()
      if (dialogRef.value && !dialogRef.value.open) dialogRef.value.showModal()
      inputRef.value?.focus()
    } else if (dialogRef.value?.open) {
      dialogRef.value.close()
    }
  },
)

watch(query, () => {
  selectedIndex.value = 0
})

watch(selectedIndex, async () => {
  await nextTick()
  resultsRef.value
    ?.querySelector<HTMLElement>('[data-selected="true"]')
    ?.scrollIntoView({ block: 'nearest' })
})

function close() {
  dialogRef.value?.close()
}

function onBackdrop(event: MouseEvent) {
  if (event.target === dialogRef.value) close()
}

function choose(result: (typeof results.value)[number] | undefined) {
  if (!result) return
  router.push(result.item.href)
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (results.value.length) selectedIndex.value = (selectedIndex.value + 1) % results.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (results.value.length) {
      selectedIndex.value = (selectedIndex.value - 1 + results.value.length) % results.value.length
    }
  } else if (event.key === 'Enter') {
    event.preventDefault()
    choose(results.value[selectedIndex.value])
  }
}

function useQuick(value: string) {
  query.value = value
  inputRef.value?.focus()
}
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialogRef"
      class="search-dialog"
      aria-labelledby="search-title"
      @close="emit('close')"
      @click="onBackdrop"
    >
      <div class="search-dialog__panel">
        <div class="search-dialog__head">
          <span id="search-title" class="eyebrow">SEARCH / 全局搜索</span>
          <button class="icon-button" type="button" aria-label="关闭搜索" @click="close">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
          </button>
        </div>

        <div class="search-dialog__field">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.2" fill="none" stroke="currentColor" stroke-width="1.6" />
            <path d="m12.4 12.4 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <input
            ref="inputRef"
            v-model="query"
            type="search"
            placeholder="搜索课程、练习、命令或项目…"
            aria-label="搜索全部内容"
            aria-controls="search-results"
            autocomplete="off"
            @keydown="onKeydown"
          />
          <kbd>ESC</kbd>
        </div>

        <div v-if="!query.trim()" class="search-dialog__quick">
          <span>试试搜索</span>
          <button v-for="item in quickSearches" :key="item" type="button" @click="useQuick(item)">
            {{ item }}
          </button>
        </div>

        <div v-if="query.trim()" id="search-results" ref="resultsRef" class="search-dialog__results" aria-live="polite">
          <p v-if="indexError" class="search-dialog__empty">搜索索引加载失败，请检查网络后刷新页面重试。</p>
          <p v-else-if="!indexData" class="search-dialog__empty">正在加载搜索索引…</p>
          <p v-else-if="results.length === 0" class="search-dialog__empty">
            没有找到“{{ query }}”。试试更短的关键词，例如「事件循环」「事务」「npm」。
          </p>
          <button
            v-for="(result, index) in results"
            :key="result.item.href"
            type="button"
            class="search-result"
            :class="{ 'is-selected': index === selectedIndex }"
            :data-selected="index === selectedIndex"
            @mouseenter="selectedIndex = index"
            @click="choose(result)"
          >
            <span class="search-result__type">{{ typeLabel[result.item.type] }}</span>
            <span class="search-result__copy">
              <strong>{{ result.item.title }}</strong>
              <small>{{ result.item.subtitle }}</small>
              <span v-if="result.snippet" class="search-result__snippet">
                <template v-for="(part, partIndex) in resultParts[index]" :key="partIndex">
                  <mark v-if="part.match">{{ part.text }}</mark>
                  <span v-else>{{ part.text }}</span>
                </template>
              </span>
            </span>
            <span class="search-result__arrow" aria-hidden="true">↗</span>
          </button>
        </div>

        <div v-else class="search-dialog__hint">
          <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
          <span><kbd>Enter</kbd> 打开</span>
          <span><kbd>Esc</kbd> 关闭</span>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>
