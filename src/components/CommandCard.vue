<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { CheatCommand } from '@/types/content'

const props = defineProps<{
  command: CheatCommand
  categoryName: string
}>()

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.command.example)
    copied.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    copied.value = false
  }
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <article :id="`command-${command.command}`" class="command-card">
    <div class="command-card__head">
      <div>
        <span class="command-card__category">{{ categoryName }}</span>
        <h3>{{ command.command }}</h3>
      </div>
      <button class="command-card__copy" type="button" @click="copy">
        {{ copied ? '已复制' : '复制示例' }}
      </button>
    </div>
    <code class="command-card__syntax">{{ command.syntax }}</code>
    <p>{{ command.description }}</p>
    <div class="command-card__example">
      <span>示例</span>
      <pre><code>{{ command.example }}</code></pre>
    </div>
    <div class="command-card__output">
      <span>输出</span>
      <pre>{{ command.output }}</pre>
    </div>
  </article>
</template>
