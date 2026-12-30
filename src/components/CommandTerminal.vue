<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { createLabState, executeLabCommand } from '@/lib/lab'

type LineKind = 'note' | 'command' | 'output' | 'error'
type TerminalLine = { id: number; kind: LineKind; text: string }

const lab = ref(createLabState())
const input = ref('')
const history = ref<string[]>([])
const historyIndex = ref(-1)
const resetArmed = ref(false)
const logRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
let lineId = 0
let resetTimer: ReturnType<typeof setTimeout> | undefined

const suggestions = ['node --version', 'npm ci', 'npm run dev', 'curl -i http://127.0.0.1:3000/health', 'kill -TERM 4242']

const lines = ref<TerminalLine[]>([
  { id: lineId++, kind: 'note', text: 'Node.js 24 / npm 10 模拟环境 · 数据只存在当前页面' },
  { id: lineId++, kind: 'note', text: '输入 HELP 查看支持的命令，使用 ↑ / ↓ 翻阅历史。' },
])

function append(kind: LineKind, text: string) {
  lines.value.push({ id: lineId++, kind, text })
}

async function scrollToBottom() {
  await nextTick()
  if (logRef.value) logRef.value.scrollTop = logRef.value.scrollHeight
}

function run() {
  const command = input.value.trim()
  if (!command) return
  if (history.value[history.value.length - 1] !== command) history.value.push(command)
  historyIndex.value = -1
  append('command', command)

  const result = executeLabCommand(lab.value, command)
  lab.value = result.state
  if (result.output) append(result.ok ? 'output' : 'error', result.output)
  input.value = ''
  void scrollToBottom()
}

function clearScreen() {
  lines.value = [
    { id: lineId++, kind: 'note', text: '屏幕已清空，模拟数据仍然保留。' },
  ]
  inputRef.value?.focus()
}

function resetData() {
  if (!resetArmed.value) {
    resetArmed.value = true
    if (resetTimer) clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      resetArmed.value = false
    }, 3000)
    return
  }
  lab.value = createLabState()
  resetArmed.value = false
  lines.value = []
  append('note', '模拟数据已恢复到初始状态。')
  inputRef.value?.focus()
}

function useSuggestion(command: string) {
  input.value = command
  inputRef.value?.focus()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (history.value.length === 0) return
    historyIndex.value =
      historyIndex.value === -1 ? history.value.length - 1 : Math.max(0, historyIndex.value - 1)
    input.value = history.value[historyIndex.value] ?? ''
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (historyIndex.value === -1) return
    historyIndex.value += 1
    if (historyIndex.value >= history.value.length) {
      historyIndex.value = -1
      input.value = ''
    } else {
      input.value = history.value[historyIndex.value] ?? ''
    }
  }
}
</script>

<template>
  <section class="terminal" aria-labelledby="terminal-title">
    <div class="terminal__bar">
      <div class="terminal__dots" aria-hidden="true"><i /><i /><i /></div>
      <strong id="terminal-title">node-lab · 浏览器实验台</strong>
      <span class="terminal__status"><i aria-hidden="true" /> SIMULATED</span>
    </div>

    <div ref="logRef" class="terminal__log" role="log" aria-live="polite" aria-label="命令输出记录">
      <div v-for="line in lines" :key="line.id" class="terminal__line" :class="`is-${line.kind}`">
        <span v-if="line.kind === 'command'" class="terminal__prompt" aria-hidden="true">node-lab:~$</span>
        <pre v-if="line.kind === 'command'">{{ line.text }}</pre>
        <pre v-else>{{ line.text }}</pre>
      </div>
    </div>

    <form class="terminal__input-row" @submit.prevent="run">
      <label class="sr-only" for="terminal-input">输入 Node 或 npm 命令</label>
      <span class="terminal__prompt" aria-hidden="true">node-lab:~$</span>
      <input
        id="terminal-input"
        ref="inputRef"
        v-model="input"
        type="text"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        placeholder="输入命令，例如 npm run dev"
        @keydown="onKeydown"
      />
      <button class="terminal__run" type="submit">执行</button>
    </form>

    <div class="terminal__foot">
      <div class="terminal__suggestions" aria-label="示例命令">
        <button v-for="command in suggestions" :key="command" type="button" @click="useSuggestion(command)">
          {{ command }}
        </button>
      </div>
      <div class="terminal__actions">
        <button type="button" @click="clearScreen">清屏</button>
        <button type="button" :class="{ 'is-armed': resetArmed }" @click="resetData">
          {{ resetArmed ? '再点一次确认' : '重置数据' }}
        </button>
      </div>
    </div>
  </section>
</template>
