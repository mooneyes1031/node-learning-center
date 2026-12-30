<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import SearchDialog from '@/components/SearchDialog.vue'
import { loadSearchIndex } from '@/lib/searchLoader'

// 页脚依赖题库、生态等数据，放到首屏之后再加载，避免拉长首屏关键路径。
const AppFooter = defineAsyncComponent(() => import('@/components/AppFooter.vue'))

const router = useRouter()
const searchOpen = ref(false)

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  )
}

function onDocumentKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchOpen.value = true
    return
  }
  if (event.key === '/' && !isTypingTarget(event.target) && !searchOpen.value) {
    event.preventDefault()
    searchOpen.value = true
  }
}

onMounted(() => {
  document.addEventListener('keydown', onDocumentKeydown)
  void router.isReady()

  // 空闲时预取搜索索引：不占用首屏，打开搜索时基本已就绪。
  const prefetch = () => {
    void loadSearchIndex().catch(() => {})
  }
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(prefetch, { timeout: 3000 })
  } else {
    window.setTimeout(prefetch, 1500)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onDocumentKeydown)
})
</script>

<template>
  <a class="skip-link" href="#main-content">跳到主要内容</a>
  <AppHeader @search="searchOpen = true" />
  <main id="main-content" tabindex="-1">
    <RouterView v-slot="{ Component, route }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </main>
  <AppFooter />
  <SearchDialog :open="searchOpen" @close="searchOpen = false" />
</template>
