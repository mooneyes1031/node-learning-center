<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { allLessons, courseModules } from '@/data/courses'
import { projects } from '@/data/projects'
import { quizQuestions, quizSets } from '@/data/quizzes'
import { jsLabTasks } from '@/data/jsLabs'
import { useProgressStore } from '@/stores/progress'
import { formatDateTime, formatMinutes } from '@/lib/format'
import { parseProgressExport, mergeProgress, type ProgressState } from '@/lib/progress'
import ProgressRing from '@/components/ProgressRing.vue'

const progress = useProgressStore()
const confirmReset = ref(false)
const confirmClearReview = ref(false)
const importFileInput = ref<HTMLInputElement | null>(null)
const pendingImport = ref<{ name: string; raw: string; state: ProgressState } | null>(null)
const importFeedback = ref<{ tone: 'ok' | 'error'; message: string } | null>(null)

const completedLessons = computed(() =>
  allLessons.filter((lesson) => progress.state.completedLessons.includes(lesson.slug)),
)
const recentAttempts = computed(() =>
  [...progress.state.quizAttempts]
    .reverse()
    .slice(0, 10)
    .map((attempt) => ({
      ...attempt,
      set: quizSets.find((set) => set.id === attempt.setId),
      percent: attempt.total === 0 ? 0 : Math.round((attempt.score / attempt.total) * 100),
    })),
)
const nextProject = computed(
  () => projects.find((project) => progress.projectStats(project).percent < 100) ?? projects[0],
)
const learnedMinutes = computed(() =>
  completedLessons.value.reduce((sum, lesson) => sum + lesson.minutes, 0),
)
const firstLessonPath = computed(() => (allLessons[0] ? `/learn/${allLessons[0].slug}` : '/learn'))

const reviewItems = computed(() =>
  progress.quizReview.flatMap((record) => {
    const question = quizQuestions.find((item) => item.id === record.questionId)
    return question
      ? [{ record, question, set: quizSets.find((set) => set.id === record.setId) }]
      : []
  }),
)
const savedLessons = computed(() =>
  allLessons
    .map((lesson) => ({
      lesson,
      favorite: (progress.state.favorites ?? []).includes(lesson.slug),
      note: progress.state.notes?.[lesson.slug] ?? '',
    }))
    .filter((entry) => entry.favorite || entry.note),
)
const pendingMerged = computed(() =>
  pendingImport.value ? mergeProgress(progress.state, pendingImport.value.state) : null,
)

function reset() {
  progress.reset()
  confirmReset.value = false
}

function clearReview() {
  progress.clearReview()
  confirmClearReview.value = false
}

function exportProgress() {
  const text = progress.exportProgress()
  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const now = new Date()
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const link = document.createElement('a')
  link.href = url
  link.download = `node-learning-center-progress-${date}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  importFeedback.value = { tone: 'ok', message: '进度文件已导出，请保存到安全的位置。' }
}

function openImportPicker() {
  importFileInput.value?.click()
}

async function onImportFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    const raw = await file.text()
    const state = parseProgressExport(raw)
    pendingImport.value = { name: file.name, raw, state }
    importFeedback.value = null
  } catch (error) {
    pendingImport.value = null
    importFeedback.value = {
      tone: 'error',
      message: error instanceof Error ? error.message : '导入失败，请确认文件是本站导出的进度 JSON。',
    }
  }
}

function importSummary(state: ProgressState) {
  return `${state.completedLessons.length} 节课程 · ${state.quizAttempts.length} 条测验记录 · ${Object.keys(state.quizReview).length} 道错题 · ${Object.keys(state.notes ?? {}).length} 条笔记 · ${(state.jsLabs ?? []).length} 道 JS 练习`
}

function confirmImport(mode: 'merge' | 'replace') {
  if (!pendingImport.value) return
  const applied = progress.importProgress(pendingImport.value.raw, mode)
  importFeedback.value = {
    tone: 'ok',
    message: `${mode === 'merge' ? '已合并导入' : '已覆盖导入'}：${importSummary(applied)}。`,
  }
  pendingImport.value = null
}

function cancelImport() {
  pendingImport.value = null
}
</script>

<template>
  <div class="progress-page">
    <section class="page-hero page-hero--progress">
      <div class="container page-hero__grid">
        <div>
          <p class="eyebrow">YOUR PROGRESS / 学习进度</p>
          <h1>学习不是打卡，<br /><em>是留下证据</em></h1>
          <p class="page-hero__lede">
            这里记录你读完的课程、做过的测验、错题和项目步骤。数据只保存在当前浏览器，不会上传到服务器；换设备前可以导出 JSON 备份。
          </p>
          <div class="page-hero__actions">
            <RouterLink v-if="progress.nextLesson" class="btn btn--primary" :to="`/learn/${progress.nextLesson.slug}`">
              继续下一节 <span aria-hidden="true">→</span>
            </RouterLink>
            <RouterLink v-else class="btn btn--primary" to="/quiz">去做综合测验 <span aria-hidden="true">→</span></RouterLink>
            <RouterLink class="btn btn--outline" to="/projects">查看项目</RouterLink>
          </div>
        </div>
        <div class="progress-hero-card">
          <ProgressRing :value="progress.course.percent" :size="112" />
          <div>
            <span class="eyebrow">COURSE COMPLETE</span>
            <strong>{{ progress.course.percent }}%</strong>
            <p>{{ progress.course.completed }} / {{ progress.course.total }} 节 · {{ formatMinutes(learnedMinutes) }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="progress-stats">
          <article>
            <span class="eyebrow">LESSONS</span>
            <strong>{{ progress.course.completed }}</strong>
            <p>已完成课程</p>
          </article>
          <article>
            <span class="eyebrow">LEARNING TIME</span>
            <strong>{{ learnedMinutes }}<small> min</small></strong>
            <p>课程阅读时长</p>
          </article>
          <article>
            <span class="eyebrow">QUIZ BEST</span>
            <strong>{{ progress.quiz.best }}<small>%</small></strong>
            <p>{{ progress.quiz.attempts }} 次测验</p>
          </article>
          <article>
            <span class="eyebrow">REMAINING</span>
            <strong>{{ progress.remainingMinutes }}<small> min</small></strong>
            <p>预计剩余阅读</p>
          </article>
        </div>

        <div class="progress-layout">
          <div class="progress-main">
            <section class="progress-panel">
              <div class="progress-panel__head">
                <div>
                  <span class="eyebrow">MODULES / 模块进度</span>
                  <h2>{{ courseModules.length }} 个模块完成到哪里</h2>
                </div>
                <RouterLink class="text-link" to="/learn">全部课程 →</RouterLink>
              </div>
              <div class="module-progress-list">
                <RouterLink
                  v-for="module in courseModules"
                  :key="module.id"
                  class="module-progress-row"
                  :to="{ path: '/learn', query: { module: module.id } }"
                  :style="{ '--module-accent': module.accent }"
                >
                  <span class="module-progress-row__label">{{ module.label }}</span>
                  <div class="module-progress-row__copy">
                    <strong>{{ module.title }}</strong>
                    <div class="progress-bar" aria-hidden="true">
                      <i :style="{ width: `${progress.moduleStats(module).percent}%` }" />
                    </div>
                  </div>
                  <span class="module-progress-row__count">{{ progress.moduleStats(module).completed }} / {{ module.lessons.length }}</span>
                </RouterLink>
              </div>
            </section>

            <section class="progress-panel">
              <div class="progress-panel__head">
                <div>
                  <span class="eyebrow">COMPLETED / 已完成课程</span>
                  <h2>你的阅读记录</h2>
                </div>
              </div>
              <ul v-if="completedLessons.length" class="completed-lessons">
                <li v-for="lesson in completedLessons" :key="lesson.slug">
                  <span class="completed-lessons__check" aria-hidden="true">✓</span>
                  <RouterLink :to="`/learn/${lesson.slug}`">{{ lesson.title }}</RouterLink>
                  <span>{{ lesson.minutes }} 分钟</span>
                </li>
              </ul>
              <div v-else class="inline-empty">
                <p>还没有标记完成的课程。打开第一节，读完后点「标记为已学完」。</p>
                <RouterLink class="text-link" :to="firstLessonPath">从第一课开始 →</RouterLink>
              </div>
            </section>

            <section class="progress-panel">
              <div class="progress-panel__head">
                <div>
                  <span class="eyebrow">BOOKMARKS &amp; NOTES / 收藏与笔记</span>
                  <h2>{{ savedLessons.length ? `${savedLessons.length} 节课程留下了记号` : '收藏和笔记会汇总到这里' }}</h2>
                </div>
                <RouterLink class="text-link" to="/learn">去课程页 →</RouterLink>
              </div>
              <ul v-if="savedLessons.length" class="saved-lessons">
                <li v-for="entry in savedLessons" :key="entry.lesson.slug">
                  <div>
                    <RouterLink :to="`/learn/${entry.lesson.slug}`">
                      <span v-if="entry.favorite" class="saved-lessons__star" aria-label="已收藏">★</span>
                      {{ entry.lesson.title }}
                    </RouterLink>
                    <p v-if="entry.note">{{ entry.note.length > 120 ? `${entry.note.slice(0, 120)}…` : entry.note }}</p>
                    <span v-else>已收藏，还没有写笔记</span>
                  </div>
                  <RouterLink class="text-link" :to="`/learn/${entry.lesson.slug}`">打开 →</RouterLink>
                </li>
              </ul>
              <div v-else class="inline-empty">
                <p>在课程页点「收藏本节」或写一条笔记，这里会汇总成复习清单。</p>
                <RouterLink class="text-link" to="/learn">去挑一节课程 →</RouterLink>
              </div>
            </section>

            <section class="progress-panel">
              <div class="progress-panel__head">
                <div>
                  <span class="eyebrow">QUIZ HISTORY / 测验记录</span>
                  <h2>最近 10 次作答</h2>
                </div>
                <RouterLink class="text-link" to="/quiz">去测验 →</RouterLink>
              </div>
              <div v-if="recentAttempts.length" class="history-table-wrap">
                <table class="history-table">
                  <caption class="sr-only">最近测验成绩</caption>
                  <thead>
                    <tr><th scope="col">题组</th><th scope="col">成绩</th><th scope="col">正确率</th><th scope="col">时间</th></tr>
                  </thead>
                  <tbody>
                    <tr v-for="attempt in recentAttempts" :key="`${attempt.at}-${attempt.setId}`">
                      <td>{{ attempt.set?.title ?? attempt.setId }}</td>
                      <td>{{ attempt.score }} / {{ attempt.total }}</td>
                      <td><span :class="{ 'is-pass': attempt.percent >= 80 }">{{ attempt.percent }}%</span></td>
                      <td>{{ formatDateTime(attempt.at) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="inline-empty">
                <p>还没有测验记录。做一组测验，看看哪些概念只是“看着眼熟”。</p>
                <RouterLink class="text-link" to="/quiz">选择一组测验 →</RouterLink>
              </div>
            </section>

            <section class="progress-panel">
              <div class="progress-panel__head">
                <div>
                  <span class="eyebrow">MISTAKE LOG / 错题本</span>
                  <h2>{{ reviewItems.length ? `${reviewItems.length} 道题还欠一次解释` : '答错的题会出现在这里' }}</h2>
                </div>
                <RouterLink v-if="reviewItems.length" class="text-link" to="/quiz/review">重练错题 →</RouterLink>
              </div>
              <ul v-if="reviewItems.length" class="review-records">
                <li v-for="item in reviewItems.slice(0, 8)" :key="item.record.questionId">
                  <div>
                    <strong>{{ item.question.prompt }}</strong>
                    <span>
                      {{ item.set?.title ?? item.record.setId }} · 答错 {{ item.record.attempts }} 次 · {{ formatDateTime(item.record.wrongAt) }}
                    </span>
                  </div>
                  <button
                    class="btn btn--ghost btn--small"
                    type="button"
                    @click="progress.resolveReview(item.record.questionId)"
                  >
                    已掌握
                  </button>
                </li>
              </ul>
              <div v-else class="inline-empty">
                <p>还没有错题。做测验时答错的题会自动收进来，在任意测验里答对同一道题会自动移除。</p>
                <RouterLink class="text-link" to="/quiz">去做一组测验 →</RouterLink>
              </div>
              <div v-if="reviewItems.length" class="review-records__foot">
                <p v-if="reviewItems.length > 8">还有 {{ reviewItems.length - 8 }} 道错题未展开，可以在重练时处理。</p>
                <div class="review-records__clear">
                  <button
                    v-if="!confirmClearReview"
                    class="btn btn--ghost btn--small"
                    type="button"
                    @click="confirmClearReview = true"
                  >
                    清空错题本
                  </button>
                  <div v-else class="reset-confirm">
                    <span>清空后无法恢复，确定吗？</span>
                    <button class="btn btn--danger btn--small" type="button" @click="clearReview">确认清空</button>
                    <button class="btn btn--ghost btn--small" type="button" @click="confirmClearReview = false">取消</button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside class="progress-aside">
            <div class="progress-next">
              <span class="eyebrow">NEXT / 下一步</span>
              <h2>{{ progress.nextLesson?.title ?? '课程已完成' }}</h2>
              <p v-if="progress.nextLesson">{{ progress.nextLesson.summary }}</p>
              <p v-else>去做综合测验，或者挑一个项目完整实现。</p>
              <RouterLink v-if="progress.nextLesson" class="btn btn--primary btn--block" :to="`/learn/${progress.nextLesson.slug}`">
                继续学习 →
              </RouterLink>
              <RouterLink v-else class="btn btn--primary btn--block" to="/quiz/mixed">挑战综合测验 →</RouterLink>
            </div>

            <div class="progress-practice">
              <span class="eyebrow">PRACTICE / 练习与自查</span>
              <div class="practice-meter">
                <div>
                  <span>上线检查</span>
                  <b>{{ progress.practice.checklist.completed }} / {{ progress.practice.checklist.total }}</b>
                </div>
                <div
                  class="progress-bar"
                  role="progressbar"
                  :aria-valuenow="progress.practice.checklist.percent"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label="上线检查完成度"
                >
                  <i :style="{ width: `${progress.practice.checklist.percent}%` }" />
                </div>
              </div>
              <div class="practice-meter practice-meter--exercise">
                <div>
                  <span>练习自评</span>
                  <b>{{ progress.practice.exercises.completed }} / {{ progress.practice.exercises.total }}</b>
                </div>
                <div
                  class="progress-bar"
                  role="progressbar"
                  :aria-valuenow="progress.practice.exercises.percent"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label="练习自评完成度"
                >
                  <i :style="{ width: `${progress.practice.exercises.percent}%` }" />
                </div>
              </div>
              <div class="practice-meter practice-meter--labs">
                <div>
                  <span>JS 练习场</span>
                  <b>{{ progress.jsLabs.completed }} / {{ jsLabTasks.length }}</b>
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
              <div class="practice-meter practice-meter--ops">
                <div>
                  <span>上线运维</span>
                  <b>{{ progress.ops.completed }} / {{ progress.ops.total }}</b>
                </div>
                <div
                  class="progress-bar"
                  role="progressbar"
                  :aria-valuenow="progress.ops.percent"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label="上线运维完成度"
                >
                  <i :style="{ width: `${progress.ops.percent}%` }" />
                </div>
              </div>
              <div class="practice-meter practice-meter--topics">
                <div>
                  <span>工程专题动作</span>
                  <b>{{ progress.topics.completed }} / {{ progress.topics.total }}</b>
                </div>
                <div
                  class="progress-bar"
                  role="progressbar"
                  :aria-valuenow="progress.topics.percent"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label="工程专题关键动作完成度"
                >
                  <i :style="{ width: `${progress.topics.percent}%` }" />
                </div>
              </div>
              <p>在课程页勾选上线检查、标记“这题我会了”，在运维手册和工程专题确认动作，这里会自动汇总。</p>
              <RouterLink class="practice-link" to="/practice">打开 JS 练习场 →</RouterLink>
              <RouterLink class="practice-link" to="/topics">打开工程专题 →</RouterLink>
              <RouterLink class="practice-link" to="/ops">打开上线运维手册 →</RouterLink>
            </div>

            <div class="progress-projects">
              <span class="eyebrow">PROJECTS / 项目进度</span>
              <RouterLink v-for="project in projects" :key="project.slug" :to="`/projects/${project.slug}`">
                <span>{{ project.title }}</span>
                <b>{{ progress.projectStats(project).percent }}%</b>
              </RouterLink>
            </div>

            <div v-if="nextProject" class="progress-project-cta">
              <span>推荐项目</span>
              <strong>{{ nextProject.title }}</strong>
              <RouterLink class="text-link" :to="`/projects/${nextProject.slug}`">打开项目 →</RouterLink>
            </div>

            <div class="progress-transfer">
              <span class="eyebrow">BACKUP / 备份与恢复</span>
              <p>进度只存在当前浏览器。导出 JSON 后可以换电脑或换浏览器继续；导入时可以选择合并或覆盖。</p>
              <div class="progress-transfer__actions">
                <button class="btn btn--outline btn--small" type="button" @click="exportProgress">
                  导出进度 JSON
                </button>
                <button class="btn btn--ghost btn--small" type="button" @click="openImportPicker">
                  导入进度文件
                </button>
                <input
                  ref="importFileInput"
                  class="sr-only"
                  type="file"
                  accept="application/json,.json"
                  aria-label="选择进度文件导入"
                  tabindex="-1"
                  @change="onImportFile"
                />
              </div>
              <div v-if="pendingImport" class="progress-transfer__preview">
                <strong>{{ pendingImport.name }}</strong>
                <span>文件里：{{ importSummary(pendingImport.state) }}</span>
                <span v-if="pendingMerged">合并后：{{ importSummary(pendingMerged) }}</span>
                <div class="reset-confirm">
                  <span>合并会保留两边独有的课程、错题和笔记；覆盖会替换当前全部进度。</span>
                  <button class="btn btn--primary btn--small" type="button" @click="confirmImport('merge')">合并导入</button>
                  <button class="btn btn--danger btn--small" type="button" @click="confirmImport('replace')">覆盖导入</button>
                  <button class="btn btn--ghost btn--small" type="button" @click="cancelImport">取消</button>
                </div>
              </div>
              <p
                v-if="importFeedback"
                class="progress-transfer__feedback"
                :class="`is-${importFeedback.tone}`"
                role="status"
              >
                {{ importFeedback.message }}
              </p>
            </div>

            <div class="progress-reset">
              <span class="eyebrow">RESET</span>
              <p>清除当前浏览器里的课程、测验、JS 练习和项目进度。项目实验台的数据本来就不会保存；重置前建议先导出备份。</p>
              <button v-if="!confirmReset" class="btn btn--ghost btn--small" type="button" @click="confirmReset = true">
                重置学习进度
              </button>
              <div v-else class="reset-confirm">
                <span>确定要清空吗？</span>
                <button class="btn btn--danger btn--small" type="button" @click="reset">确认重置</button>
                <button class="btn btn--ghost btn--small" type="button" @click="confirmReset = false">取消</button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  </div>
</template>
