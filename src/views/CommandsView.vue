<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { allCommands, cheatCategories } from '@/data/commands'
import CommandCard from '@/components/CommandCard.vue'
import CommandTerminal from '@/components/CommandTerminal.vue'

const route = useRoute()
const router = useRouter()
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const activeCategory = ref('all')

const groups = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return cheatCategories
    .filter((category) => activeCategory.value === 'all' || category.id === activeCategory.value)
    .map((category) => ({
      category,
      commands: category.commands.filter((command) => {
        if (!keyword) return true
        return [command.command, command.syntax, command.description, command.example]
          .join(' ')
          .toLowerCase()
          .includes(keyword)
      }),
    }))
    .filter((group) => group.commands.length > 0)
})

const resultCount = computed(() => groups.value.reduce((sum, group) => sum + group.commands.length, 0))

watch(
  () => route.query.q,
  (value) => {
    if (typeof value === 'string') query.value = value
  },
)

function setCategory(id: string) {
  activeCategory.value = id
}

function clearSearch() {
  query.value = ''
  void router.replace({ name: 'commands' })
}

onMounted(async () => {
  if (route.hash) {
    await nextTick()
    document.querySelector(route.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
})
</script>

<template>
  <div class="commands-page">
    <section class="page-hero page-hero--commands">
      <div class="container page-hero__grid">
        <div>
          <p class="eyebrow">COMMAND DESK / 命令台</p>
          <h1>查命令，<br /><em>也亲手跑一遍</em></h1>
          <p class="page-hero__lede">
            常用 Node、npm、npx 和诊断命令速查，加上一个浏览器内的虚拟项目。安装依赖、启动服务、请求健康检查、看构建失败，比背参数更有用。
          </p>
          <div class="page-hero__actions">
            <a class="btn btn--primary" href="#lab">打开实验台 <span aria-hidden="true">↓</span></a>
            <a class="btn btn--outline" href="#manual">浏览命令速查</a>
          </div>
        </div>
        <div class="command-hero-note">
          <span class="eyebrow">SIMULATED PROJECT</span>
          <div class="command-hero-note__row"><span>支持</span><strong>Node CLI · npm · npx · 健康检查 · 关闭</strong></div>
          <div class="command-hero-note__row"><span>环境</span><strong>浏览器内存，不连接真实进程</strong></div>
          <div class="command-hero-note__row"><span>数据</span><strong>刷新页面即恢复，适合放心试错</strong></div>
          <p>实验台只模拟常见项目操作，真实行为以本机 Node.js 和 npm 为准。</p>
        </div>
      </div>
    </section>

    <section id="lab" class="section section--lab section--anchor">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">PLAYGROUND / 项目实验台</p>
            <h2>在这里犯错，不花钱</h2>
          </div>
          <p>输入 HELP 查看完整支持列表。试试 <code>npm ci</code>、<code>npm run dev</code>，再用 <code>curl</code> 请求健康检查。</p>
        </header>
        <div class="lab-grid">
          <aside class="lab-guide">
            <span class="eyebrow">QUICK START</span>
            <h3>四条建议</h3>
            <ol class="lab-guide__list">
              <li><span>01</span><p>先执行 <code>npm ci</code>，观察锁文件安装。</p></li>
              <li><span>02</span><p>执行 <code>npm run dev</code>，启动虚拟服务。</p></li>
              <li><span>03</span><p>用 <code>curl -i http://127.0.0.1:3000/health</code> 检查响应。</p></li>
              <li><span>04</span><p>执行 <code>kill -TERM 4242</code>，练习优雅关闭。</p></li>
            </ol>
            <div class="lab-guide__note">
              <strong>这不是真实 Node 进程</strong>
              <p>实验台只模拟依赖、脚本、构建产物和健康检查，不处理真实网络、文件系统、数据库和并发。生产行为仍以真实运行为准。</p>
            </div>
          </aside>
          <CommandTerminal />
        </div>
      </div>
    </section>

    <section id="manual" class="section section--anchor">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">CHEAT SHEET / 命令速查</p>
            <h2>{{ allCommands.length }} 条常用命令</h2>
          </div>
          <p>按 Node CLI、npm、脚本、TypeScript、运行时 API、调试、质量和部署分组。每条都给出语法、示例和预期输出，可以直接复制到实验台运行。</p>
        </header>

        <p class="command-note">示例输出是演示值，实际结果取决于 Node 版本、依赖状态和当前项目。复制示例到实验台即可验证。</p>

        <div class="command-toolbar">
          <label class="search-field">
            <span class="sr-only">搜索命令</span>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.2" fill="none" stroke="currentColor" stroke-width="1.6" />
              <path d="m12.4 12.4 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
            <input v-model="query" type="search" placeholder="搜索 npm ci、watch、诊断、Docker…" autocomplete="off" />
          </label>
          <div class="command-toolbar__count">{{ resultCount }} 条结果</div>
          <button v-if="query || activeCategory !== 'all'" class="command-toolbar__clear" type="button" @click="clearSearch">
            清除搜索
          </button>
        </div>

        <div class="category-tabs" role="group" aria-label="按命令分类筛选">
          <button
            type="button"
            :class="{ 'is-active': activeCategory === 'all' }"
            :aria-pressed="activeCategory === 'all'"
            @click="setCategory('all')"
          >
            全部 <span>{{ allCommands.length }}</span>
          </button>
          <button
            v-for="category in cheatCategories"
            :key="category.id"
            type="button"
            :class="{ 'is-active': activeCategory === category.id }"
            :aria-pressed="activeCategory === category.id"
            @click="setCategory(category.id)"
          >
            {{ category.name }} <span>{{ category.commands.length }}</span>
          </button>
        </div>

        <div v-if="groups.length === 0" class="empty-state">
          <span class="empty-state__code">0 COMMANDS</span>
          <h2>没有匹配的命令</h2>
          <p>试试「npm ci」「watch」「诊断」这样的关键词，或者切换分类。</p>
          <button class="btn btn--outline" type="button" @click="clearSearch">清除筛选</button>
        </div>

        <section v-for="group in groups" :key="group.category.id" class="command-group">
          <header class="command-group__head">
            <div>
              <span class="eyebrow">{{ group.category.id.toUpperCase() }}</span>
              <h2>{{ group.category.name }}</h2>
              <p>{{ group.category.description }}</p>
            </div>
            <span>{{ group.commands.length }} 条</span>
          </header>
          <div class="command-grid">
            <CommandCard
              v-for="command in group.commands"
              :key="command.command"
              :command="command"
              :category-name="group.category.name"
            />
          </div>
        </section>
      </div>
    </section>
  </div>
</template>
