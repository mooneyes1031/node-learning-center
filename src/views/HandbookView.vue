<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import CodeBlock from '@/components/CodeBlock.vue'
import { inlineMarkdown } from '@/lib/markdown'
import {
  handbookPhases,
  handbookRoutes,
  handbookTroubles,
  handbookWeek,
} from '@/data/handbook'

const route = useRoute()

const totalSteps = computed(() =>
  handbookPhases.reduce((count, phase) => count + phase.steps.length, 0),
)

let hashTimer: ReturnType<typeof setTimeout> | undefined

function scrollToHash() {
  if (!route.hash) return
  if (hashTimer) clearTimeout(hashTimer)
  // 页面切换有 240ms 的进入动画；等目标节点和布局都稳定后再滚动。
  hashTimer = setTimeout(async () => {
    await nextTick()
    document.querySelector(route.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, 320)
}

onMounted(scrollToHash)
watch(() => route.hash, scrollToHash)

onBeforeUnmount(() => {
  if (hashTimer) clearTimeout(hashTimer)
})
</script>

<template>
  <div class="handbook-page">
    <section class="page-hero page-hero--handbook">
      <div class="container page-hero__grid handbook-hero__grid">
        <div>
          <p class="eyebrow"><span class="eyebrow__dot" /> FIELD MANUAL / 实操手册</p>
          <h1>从第 0 步，<br /><em>跑到一条真实业务线</em></h1>
          <p class="page-hero__lede">
            这不是目录的另一种写法。零基础先完成路线 0 的 JS 前置，再按“现在打开终端做什么”排序：
            先确认环境，再启动 API 与 worker，然后用真实请求走通 TaskFlow、JobRunner 和 Pulse，最后用验收脚本证明它确实能跑。
          </p>
          <div class="page-hero__actions">
            <a class="btn btn--primary" href="#phase-1">
              从环境准备开始 <span aria-hidden="true">↓</span>
            </a>
            <a class="btn btn--outline" href="#routes">先选一条路线</a>
          </div>
          <p class="page-hero__meta">
            {{ handbookPhases.length }} 个阶段 · {{ totalSteps }} 个可执行步骤 · 约 2.5 小时 · 每个阶段都有检查点
          </p>
        </div>

        <aside class="handbook-start" aria-labelledby="handbook-start-title">
          <span class="handbook-start__label">START HERE / 30 秒</span>
          <h2 id="handbook-start-title">现在只做这三步</h2>
          <ol class="handbook-start__list">
            <li>
              <span>01</span>
              <div>
                <strong>确认 Node 可用</strong>
                <code>node -v</code>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>确认 PostgreSQL 可用</strong>
                <code>psql --version</code>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>进入第 1 阶段</strong>
                <a href="#phase-1">一步步准备环境 →</a>
              </div>
            </li>
          </ol>
          <p>
            不要先读完全部课程，也不要同时开四条路线。零基础先完成路线 0 的 JS 前置；准备进入 Node 后，
            先完成第 1 阶段，看到 <code>/health/ready</code> 返回 200，再决定下一步。
          </p>
        </aside>
      </div>
    </section>

    <section id="routes" class="section section--anchor">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">CHOOSE A ROUTE / 先做选择</p>
            <h2>{{ handbookRoutes.length }} 条路线，各自的第一脚</h2>
          </div>
          <p>
            路线只决定顺序，不改变内容。零基础先完成路线 0 的 JS 前置；已有 JavaScript 基础、想先建立后端手感，可以再按路线 B 用真实项目推进。
          </p>
        </header>

        <div class="handbook-routes">
          <article
            v-for="item in handbookRoutes"
            :key="item.id"
            class="handbook-route"
            :class="`handbook-route--${item.id}`"
          >
            <div class="handbook-route__top">
              <span>{{ item.label }}</span>
              <span v-if="item.id === 'foundation'" class="handbook-route__badge">零基础</span>
              <span v-else-if="item.id === 'builder'" class="handbook-route__badge">最常用</span>
              <span v-else>ROUTE</span>
            </div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.description }}</p>
            <dl>
              <dt>适合</dt>
              <dd>{{ item.bestFor }}</dd>
            </dl>
            <div class="handbook-route__actions">
              <a class="text-link" :href="item.anchor">进入对应阶段 →</a>
              <RouterLink v-if="item.secondary" class="handbook-route__secondary" :to="item.secondary.to">
                {{ item.secondary.label }} ↗
              </RouterLink>
              <RouterLink v-if="item.lab" class="handbook-route__lab" :to="item.lab.to">
                {{ item.lab.label }} ↗
              </RouterLink>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--muted handbook-week-section">
      <div class="container handbook-week-layout">
        <div>
          <p class="eyebrow">7-DAY SPRINT / 七天推进</p>
          <h2>把“学 Node.js”拆成每天一个交付物</h2>
          <p>
            每天只要求一个可验证结果，不追求一次看懂所有实现。某一天卡住时，停在那一格，不要继续往后堆。
          </p>
          <RouterLink class="btn btn--dark" to="/progress">记录我的进度 <span aria-hidden="true">→</span></RouterLink>
        </div>
        <ol class="handbook-week">
          <li v-for="item in handbookWeek" :key="item.day">
            <span>{{ item.day }}</span>
            <strong>{{ item.focus }}</strong>
            <p>{{ item.deliverable }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section id="phases" class="section section--anchor handbook-phases-section">
      <div class="container">
        <header class="section-head">
          <div>
            <p class="eyebrow">RUNBOOK / 按顺序执行</p>
            <h2>八个阶段，每一步都给出预期输出</h2>
          </div>
          <p>
            命令默认在 <code>D:\itpy\node-lab</code> 下执行。Windows PowerShell 中统一使用
            <code>curl.exe</code>，不要使用被别名覆盖的 <code>curl</code>。
          </p>
        </header>

        <div class="handbook-timeline">
          <article
            v-for="phase in handbookPhases"
            :id="phase.id"
            :key="phase.id"
            class="handbook-phase"
          >
            <header class="handbook-phase__head">
              <span class="handbook-phase__number">{{ phase.number }}</span>
              <div>
                <span class="eyebrow">PHASE {{ phase.number }} · {{ phase.minutes }}</span>
                <h2>{{ phase.title }}</h2>
              </div>
              <span class="handbook-phase__output">{{ phase.output }}</span>
            </header>

            <div class="handbook-phase__brief">
              <div>
                <span>GOAL / 目标</span>
                <p v-html="inlineMarkdown(phase.goal)" />
              </div>
              <div>
                <span>OUTPUT / 本阶段产出</span>
                <p v-html="inlineMarkdown(phase.output)" />
              </div>
              <div>
                <span>TIME / 预计用时</span>
                <strong>{{ phase.minutes }}</strong>
              </div>
            </div>

            <ol class="handbook-steps">
              <li v-for="(step, index) in phase.steps" :key="step.title" class="handbook-step">
                <span class="handbook-step__index">{{ String(index + 1).padStart(2, '0') }}</span>
                <div class="handbook-step__body">
                  <h3>{{ step.title }}</h3>
                  <p v-html="inlineMarkdown(step.detail)" />
                  <CodeBlock
                    v-if="step.code"
                    :code="step.code"
                    :lang="step.lang ?? 'bash'"
                    :title="step.codeTitle ?? ''"
                  />
                  <div v-if="step.expected" class="handbook-expected">
                    <span>EXPECTED / 预期看到</span>
                    <pre>{{ step.expected }}</pre>
                  </div>
                </div>
              </li>
            </ol>

            <div class="handbook-checkpoint">
              <span>CHECKPOINT / 检查点</span>
              <p v-html="inlineMarkdown(phase.checkpoint)" />
            </div>

            <footer v-if="phase.links?.length" class="handbook-phase__links">
              <span>接着看</span>
              <RouterLink v-for="link in phase.links" :key="link.to" :to="link.to">
                {{ link.label }} ↗
              </RouterLink>
            </footer>
          </article>
        </div>
      </div>
    </section>

    <section id="troubleshooting" class="section section--muted section--anchor">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">WHEN IT BREAKS / 卡住时先看这里</p>
            <h2>最常见的八个启动问题</h2>
          </div>
          <p>
            排障顺序永远是：先确认进程活着，再确认端口和数据库，最后才怀疑业务代码。一次只改一个变量。
          </p>
        </header>

        <div class="handbook-troubles">
          <article v-for="item in handbookTroubles" :key="item.symptom" class="handbook-trouble">
            <code>{{ item.symptom }}</code>
            <dl>
              <div>
                <dt>常见原因</dt>
                <dd v-html="inlineMarkdown(item.likelyCause)" />
              </div>
              <div>
                <dt>先做什么</dt>
                <dd v-html="inlineMarkdown(item.action)" />
              </div>
            </dl>
          </article>
        </div>
      </div>
    </section>

    <section class="handbook-final">
      <div class="container handbook-final__inner">
        <div>
          <p class="eyebrow eyebrow--light">YOU ARE READY / 开始动手</p>
          <h2>先让一个请求成功，<br />再让一套系统可证明。</h2>
          <p>
            站点负责解释，仓库负责运行。完整命令、验收记录和排障说明同步在
            <code>node-lab/HANDBOOK.md</code>。
          </p>
        </div>
        <div class="handbook-final__actions">
          <RouterLink class="btn btn--light" to="/projects/taskflow-api">
            打开 TaskFlow 项目 <span aria-hidden="true">→</span>
          </RouterLink>
          <RouterLink class="btn btn--ghost" to="/commands">查看命令速查</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
