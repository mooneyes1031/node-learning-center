<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { allLessons, courseModules, totalLessonMinutes } from '@/data/courses'
import { quizQuestions } from '@/data/quizzes'
import { projects } from '@/data/projects'
import { engineeringTopics, topicActionCount } from '@/data/topics'
import { jsLabPacks, jsLabTasks, tasksForPack } from '@/data/jsLabs'
import { useProgressStore } from '@/stores/progress'
import ModuleCard from '@/components/ModuleCard.vue'
import CommandTerminal from '@/components/CommandTerminal.vue'
import ProgressRing from '@/components/ProgressRing.vue'

const progress = useProgressStore()

const startLesson = computed(() => progress.nextLesson ?? allLessons[0])
const startLink = computed(() => (startLesson.value ? `/learn/${startLesson.value.slug}` : '/learn'))
const startLabel = computed(() => {
  if (progress.course.completed === 0) return '从第一课开始'
  if (progress.nextLesson) return '继续下一节'
  return '回到课程复习'
})
const hours = computed(() => Math.round(totalLessonMinutes / 60))
const moduleCount = computed(() => String(courseModules.length).padStart(2, '0'))
const projectCount = computed(() => String(projects.length).padStart(2, '0'))

const questionCount = quizQuestions.length
const samplePool = quizQuestions.filter((question) => question.type === 'single')
const sampleIndex = ref(0)
const sample = computed(() => samplePool[sampleIndex.value] ?? quizQuestions[0])
const sampleChoice = ref('')
const sampleRevealed = ref(false)

function chooseSample(optionId: string) {
  if (sampleRevealed.value) return
  sampleChoice.value = optionId
  sampleRevealed.value = true
}

function nextSample() {
  sampleIndex.value = (sampleIndex.value + 1) % samplePool.length
  sampleChoice.value = ''
  sampleRevealed.value = false
}

function sampleOptionClass(optionId: string) {
  if (!sampleRevealed.value) return ''
  if (sample.value?.correct.includes(optionId)) return 'is-correct'
  if (sampleChoice.value === optionId) return 'is-wrong'
  return 'is-muted'
}

function projectStats(project: (typeof projects)[number]) {
  return progress.projectStats(project)
}

const labPassed = computed(() => jsLabTasks.filter((task) => progress.isJsLabPassed(task.id)).length)
const firstLabLink = computed(() => {
  const next = jsLabTasks.find((task) => !progress.isJsLabPassed(task.id)) ?? jsLabTasks[0]
  return next ? `/practice?task=${next.id}` : '/practice'
})
const labStartLabel = computed(() => {
  if (labPassed.value === 0) return '开始第一道练习'
  if (labPassed.value === jsLabTasks.length) return '回到练习场复习'
  return '继续未通过的题'
})

function packLabStats(packId: string) {
  const tasks = tasksForPack(packId)
  return { done: tasks.filter((task) => progress.isJsLabPassed(task.id)).length, total: tasks.length }
}
</script>

<template>
  <div class="home">
    <section class="home-hero">
      <div class="container home-hero__grid">
        <div class="home-hero__copy">
          <p class="eyebrow"><span class="eyebrow__dot" /> 非官方 · 中文 Node.js 学习中心</p>
          <h1>把 Node.js 学成<br /><em>可交付的工程能力</em></h1>
          <p class="home-hero__lede">
            不只背 API。先完成 JavaScript 前置，把值、函数、闭包、Promise 和事件循环补牢；再从 Node.js 运行时出发，走过 HTTP、数据库、认证、测试与可观测性，最后在真实业务项目里做出能解释取舍的服务。
          </p>
          <div class="home-hero__cta">
            <RouterLink class="btn btn--primary" :to="startLink">
              {{ startLabel }}
              <span aria-hidden="true">→</span>
            </RouterLink>
            <RouterLink class="btn btn--outline" to="/handbook">从第 0 步开始</RouterLink>
          </div>

          <RouterLink class="resume-strip" to="/progress">
            <ProgressRing :value="progress.course.percent" :size="42" />
            <span class="resume-strip__copy">
              <span>{{ progress.course.completed === 0 ? '你的学习路线' : '当前进度' }}</span>
              <strong>{{ progress.nextLesson?.title ?? `${allLessons.length} 节课程已全部完成` }}</strong>
            </span>
            <span class="resume-strip__meta">
              {{ progress.course.completed }} / {{ progress.course.total }} 节
              <span aria-hidden="true">↗</span>
            </span>
          </RouterLink>
        </div>

        <div class="home-hero__visual" aria-label="Node.js 项目命令示例">
          <div class="hero-orbit" aria-hidden="true">
            <span>ESM</span><span>STREAM</span><span>FASTIFY</span><span>WORKER</span>
          </div>
          <div class="hero-terminal">
            <div class="hero-terminal__bar">
              <span class="hero-terminal__dots" aria-hidden="true"><i /><i /><i /></span>
              <span>node-lab — ~/workspace</span>
              <span class="hero-terminal__live"><i /> LIVE</span>
            </div>
            <pre class="hero-terminal__code"><span class="hero-terminal__prompt">$</span> npm install
<span class="tok-ok">added 84 packages in 2s</span>
<span class="hero-terminal__prompt">$</span> npm run dev
<span class="tok-ok">Server listening at http://127.0.0.1:3000</span>
<span class="hero-terminal__prompt">$</span> curl -i http://127.0.0.1:3000/health
<span class="tok-string">HTTP/1.1 200 OK</span>
<span class="tok-string">content-type: application/json</span>

<span class="tok-string">{"ok":true,"uptime":12}</span>
<span class="hero-terminal__cursor" aria-hidden="true">▍</span></pre>
            <div class="hero-terminal__foot">
              <span>模拟项目 ≈ 浏览器内运行</span>
              <span>SIMULATED ENV</span>
            </div>
          </div>
          <div class="hero-note">
            <span class="hero-note__index">01</span>
            <p><strong>不是背 API。</strong><br />是知道什么时候用它、什么时候别用。</p>
          </div>
        </div>
      </div>

      <div class="container home-stats">
        <div><strong>{{ moduleCount }}</strong><span>学习模块</span></div>
        <div><strong>{{ allLessons.length }}</strong><span>节系统课程</span></div>
        <div><strong>{{ questionCount }}</strong><span>道带解析习题</span></div>
        <div><strong>{{ projectCount }}</strong><span>个业务实战</span></div>
        <div><strong>{{ hours }}h</strong><span>预计学习时长</span></div>
      </div>
    </section>

    <section class="home-handbook">
      <div class="container">
        <RouterLink class="home-handbook__link" to="/handbook">
          <span class="home-handbook__stamp">FIELD<br />MANUAL</span>
          <span class="home-handbook__copy">
            <span class="eyebrow">START HERE / 第一次跑 node-lab</span>
            <strong>不知道先补 JS 还是先启动 API？</strong>
            <span>路线 0 先用 10 节补齐 JavaScript 前置，再走 8 个阶段：从版本检查到 17 项验收，每一步都有命令和预期输出。</span>
          </span>
          <span class="home-handbook__action">打开实操手册 <span aria-hidden="true">→</span></span>
        </RouterLink>
      </div>
    </section>

    <section class="home-handbook home-ops">
      <div class="container">
        <RouterLink class="home-handbook__link" to="/ops">
          <span class="home-handbook__stamp home-ops__stamp">OPS<br />RUNBOOK</span>
          <span class="home-handbook__copy">
            <span class="eyebrow">SHIP IT / 上线运维</span>
            <strong>代码写完了，怎么安全送上线？</strong>
            <span>12 层、84 项检查：从域名和证书到发布回滚、监控告警、安全与容灾。每项都有做法和验收标准。</span>
          </span>
          <span class="home-handbook__action">打开运维手册 <span aria-hidden="true">→</span></span>
        </RouterLink>
      </div>
    </section>

    <section class="section section--path">
      <div class="container">
        <header class="section-head">
          <div>
            <p class="eyebrow">LEARNING PATH / 学习路线</p>
            <h2>从 JavaScript 前置，<br />到一个运行时、一套服务</h2>
          </div>
          <p>先补齐 JS 值、函数、闭包、模块与异步模型，再建立 Node.js 运行时和 HTTP、数据与安全边界，最后把测试、性能和部署连成一条可交付链路。</p>
        </header>
        <div class="module-grid">
          <ModuleCard
            v-for="module in courseModules"
            :key="module.id"
            :module="module"
            :stats="progress.moduleStats(module)"
          />
        </div>
        <div class="section-more">
          <RouterLink class="text-link" to="/learn">查看全部 {{ allLessons.length }} 节课 <span aria-hidden="true">→</span></RouterLink>
          <span>每节包含目标、示例、检查点与一道动手题</span>
        </div>
      </div>
    </section>

    <section class="section section--practice">
      <div class="container home-practice">
        <div class="home-practice__copy">
          <p class="eyebrow">JS LAB / JavaScript 练习场</p>
          <h2>看懂不算会，<br /><em>让测试跑绿。</em></h2>
          <p>
            {{ jsLabTasks.length }} 道可在浏览器直接运行测试的任务，分成 {{ jsLabPacks.length }} 个题包，覆盖 JS 前置全部 10 节；PACK 06 加餐 Generator/迭代器、Proxy/Reflect、WeakMap/WeakSet 与正则进阶。写函数、点运行，Worker 逐条断言并给出期望与实际；全部通过自动记入学习进度。
          </p>
          <div class="home-practice__meter">
            <div>
              <span>JS 练习场通过进度</span>
              <b>{{ labPassed }} / {{ jsLabTasks.length }}</b>
            </div>
            <div
              class="progress-bar"
              role="progressbar"
              :aria-valuenow="progress.jsLabs.percent"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-label="JS 练习场完成度"
            >
              <i :style="{ width: `${progress.jsLabs.percent}%` }" />
            </div>
          </div>
          <div class="home-practice__actions">
            <RouterLink class="btn btn--dark" :to="firstLabLink">
              {{ labStartLabel }} <span aria-hidden="true">→</span>
            </RouterLink>
            <RouterLink class="text-link" to="/practice">全部 {{ jsLabTasks.length }} 题 →</RouterLink>
          </div>
        </div>

        <div class="home-practice__packs">
          <RouterLink
            v-for="pack in jsLabPacks"
            :key="pack.id"
            class="home-practice-pack"
            :style="{ '--pack-accent': pack.accent }"
            :to="`/practice?pack=${pack.id}`"
          >
            <span class="home-practice-pack__label">{{ pack.label }}</span>
            <span class="home-practice-pack__copy">
              <strong>{{ pack.title }}</strong>
              <small>{{ pack.description }}</small>
            </span>
            <span class="home-practice-pack__count">
              <i>{{ packLabStats(pack.id).done }}/{{ packLabStats(pack.id).total }}</i> 已通过
            </span>
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="section section--lab">
      <div class="container lab-promo">
        <div class="lab-promo__copy">
          <p class="eyebrow">PLAYGROUND / 项目实验台</p>
          <h2>先跑起来，<br />再问为什么。</h2>
          <p>
            不需要启动真实服务，也不用担心污染本地项目。在浏览器里操作一个 Node 项目的依赖、脚本、构建、健康检查和关闭流程，立即看到输出与错误。
          </p>
          <ul class="check-list">
            <li>输入 HELP 查看支持的命令</li>
            <li>用 ↑ / ↓ 翻阅命令历史</li>
            <li>模拟文件和依赖只存在当前页面，刷新即恢复</li>
          </ul>
          <RouterLink class="btn btn--dark" to="/commands#lab">打开完整命令台 <span aria-hidden="true">→</span></RouterLink>
        </div>
        <CommandTerminal />
      </div>
    </section>

    <section class="section section--projects">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">PROJECTS / 真实业务场景</p>
            <h2>把知识放进项目里</h2>
          </div>
          <RouterLink class="text-link" to="/projects">全部项目 <span aria-hidden="true">→</span></RouterLink>
        </header>
        <div class="project-grid">
          <RouterLink
            v-for="(project, index) in projects"
            :key="project.slug"
            class="project-card"
            :to="`/projects/${project.slug}`"
          >
            <div class="project-card__top">
              <span>PROJECT {{ String(index + 1).padStart(2, '0') }}</span>
              <span>{{ project.level }} · {{ project.duration }}</span>
            </div>
            <h3>{{ project.title }}</h3>
            <p>{{ project.subtitle }}</p>
            <div class="tag-row">
              <span v-for="tech in project.stack.slice(0, 3)" :key="tech">{{ tech }}</span>
            </div>
            <div class="project-card__progress">
              <span><i :style="{ width: `${projectStats(project).percent}%` }" /></span>
              <small>{{ projectStats(project).completed }} / {{ project.steps.length }} 步</small>
            </div>
            <div class="project-card__foot">
              <span>{{ project.stack.length }} 项技术 · {{ project.outcomes.length }} 个产出</span>
              <span aria-hidden="true">开始实战 ↗</span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="section section--topics">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">ENGINEERING TOPICS / 工程专题</p>
            <h2>课程没讲透的，<br />去生产现场补</h2>
          </div>
          <p>
            {{ engineeringTopics.length }} 个专题，覆盖 TypeScript 工程化、SLO、压测、PostgreSQL 规模化、威胁建模、事件驱动、MCP 工具服务、平台工程和设计文档。
            每个专题都有现场问题、做法和验收标准，合计 {{ topicActionCount }} 项可勾选动作。
          </p>
        </header>
        <div class="home-topics">
          <RouterLink
            v-for="topic in engineeringTopics"
            :key="topic.slug"
            class="home-topic"
            :to="`/topics/${topic.slug}`"
          >
            <span class="home-topic__num">{{ String(topic.order).padStart(2, '0') }}</span>
            <span class="home-topic__copy">
              <span class="home-topic__category">{{ topic.category }} · {{ topic.minutes }} 分钟</span>
              <strong>{{ topic.title }}</strong>
              <small>{{ topic.subtitle }}</small>
            </span>
            <span class="home-topic__arrow" aria-hidden="true">→</span>
          </RouterLink>
        </div>
        <div class="section-more">
          <div class="section-more__links">
            <RouterLink class="text-link" to="/topics">查看全部 {{ engineeringTopics.length }} 个专题 <span aria-hidden="true">→</span></RouterLink>
            <RouterLink class="text-link" to="/ecosystem">打开 Node 生态雷达 <span aria-hidden="true">→</span></RouterLink>
          </div>
          <span>先选和你当前项目最相关的一个，不要一次全读</span>
        </div>
      </div>
    </section>

    <section class="quiz-band">
      <div class="container quiz-band__grid">
        <div class="quiz-band__copy">
          <p class="eyebrow eyebrow--light">CHECK YOURSELF / 自测</p>
          <h2>你以为你懂了，<br />直到选项开始相似。</h2>
          <p>
            {{ questionCount }} 道单选题与多选题，覆盖 JavaScript 前置（值、闭包、Promise、事件循环）到 Node.js 运行时、HTTP、数据一致性、安全、测试、性能、部署和高级工程专题。每题都有解析，错题可以回看。
          </p>
          <div class="quiz-band__stats">
            <div><strong>{{ questionCount }}</strong><span>道题</span></div>
            <div><strong>80%</strong><span>及格线</span></div>
            <div><strong>{{ progress.quiz.attempts }}</strong><span>次已完成</span></div>
          </div>
          <RouterLink class="btn btn--light" to="/quiz">进入测验 <span aria-hidden="true">→</span></RouterLink>
        </div>

        <div v-if="sample" class="quick-question">
          <div class="quick-question__head">
            <span>今日一题 · {{ sample.difficulty }}</span>
            <button type="button" @click="nextSample">换一题 ↻</button>
          </div>
          <h3>{{ sample.prompt }}</h3>
          <div class="quick-question__options">
            <button
              v-for="(option, index) in sample.options"
              :key="option.id"
              type="button"
              :class="sampleOptionClass(option.id)"
              :disabled="sampleRevealed"
              :aria-pressed="sampleChoice === option.id"
              @click="chooseSample(option.id)"
            >
              <span>{{ String.fromCharCode(65 + index) }}</span>
              {{ option.text }}
            </button>
          </div>
          <div v-if="sampleRevealed" class="quick-question__answer" aria-live="polite">
            <strong>{{ sample.correct.includes(sampleChoice) ? '答对了。' : '这次没选对。' }}</strong>
            <p>{{ sample.explanation }}</p>
          </div>
          <p v-else class="quick-question__hint">选择一个答案后立即显示解析。不计入正式测验成绩。</p>
        </div>
      </div>
    </section>

    <section class="section section--method">
      <div class="container">
        <header class="section-head">
          <div>
            <p class="eyebrow">HOW IT WORKS / 怎么学</p>
            <h2>读完，测完，再做出来</h2>
          </div>
          <p>这个站点不是 API 字典。每一层都有明确的输出物，帮你判断自己是真的会了，还是只是看懂了。</p>
        </header>
        <div class="method-grid">
          <article>
            <span>01</span>
            <h3>按路线读</h3>
            <p>{{ allLessons.length }} 节课分成 {{ courseModules.length }} 个模块，JavaScript 前置排在最前。每节先给目标、可运行代码和常见误区，再进入练习。</p>
            <RouterLink class="text-link" to="/learn">开始课程 →</RouterLink>
          </article>
          <article>
            <span>02</span>
            <h3>用测验找盲点</h3>
            <p>每道题都有解析。答错不是结束，重点是能说清为什么其他选项不对；觉得自己会写，就先去 JS 练习场让测试判定。</p>
            <RouterLink class="text-link" to="/quiz">去做题 →</RouterLink>
          </article>
          <article>
            <span>03</span>
            <h3>用项目留证据</h3>
            <p>四个业务场景，从任务 API 到实时聊天、文件服务和后台任务。按步骤完成，用验收清单自查。</p>
            <RouterLink class="text-link" to="/projects">做项目 →</RouterLink>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>
