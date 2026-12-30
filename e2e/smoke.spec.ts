import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { quizQuestions } from '../src/data/quizzes'

const STORAGE_KEY = 'node-learning-center-progress-v1'

const sampleProgress = {
  version: 1,
  completedLessons: ['what-is-node', 'event-loop'],
  projectSteps: {},
  checklist: {},
  exercises: {},
  ops: {},
  topics: { 'slo-observability': [0, 1] },
  quizAttempts: [{ setId: 'runtime', score: 9, total: 10, at: '2026-12-01T00:00:00.000Z' }],
  quizReview: {
    r8: {
      questionId: 'r8',
      setId: 'runtime',
      wrongAt: '2026-12-01T00:00:00.000Z',
      attempts: 2,
    },
    r9: {
      questionId: 'r9',
      setId: 'runtime',
      wrongAt: '2026-12-02T00:00:00.000Z',
      attempts: 1,
    },
  },
}

const primaryRoutes = [
  '/',
  '/learn',
  '/learn/js-values',
  '/learn/what-is-node',
  '/learn/observability',
  '/practice',
  '/quiz',
  '/quiz/javascript',
  '/quiz/runtime',
  '/projects',
  '/projects/taskflow-api',
  '/commands',
  '/handbook',
  '/ops',
  '/topics',
  '/topics/slo-observability',
  '/topics/mcp-tools',
  '/ecosystem',
  '/progress',
]

function trackPageErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  return errors
}

function findQuestion(prompt: string) {
  const question = quizQuestions.find((item) => item.prompt === prompt)
  if (!question) throw new Error(`Unknown quiz prompt: ${prompt.slice(0, 60)}`)
  return question
}

async function answerCurrentQuestion(page: Page, mode: 'correct' | 'wrong') {
  const prompt = (await page.locator('.question-card h2').innerText()).trim()
  const question = findQuestion(prompt)
  const correctTexts = question.correct.map(
    (id) => question.options.find((option) => option.id === id)?.text ?? '',
  )
  const labels = page.locator('.quiz-option')
  const count = await labels.count()
  let clicked = 0

  for (let index = 0; index < count; index += 1) {
    const label = labels.nth(index)
    const text = (await label.locator('.quiz-option__text').innerText()).trim()
    const isCorrect = correctTexts.includes(text)
    if (mode === 'correct' && isCorrect) {
      await label.click()
      clicked += 1
    }
    if (mode === 'wrong' && !isCorrect) {
      await label.click()
      clicked += 1
      break
    }
  }

  expect(clicked, `answered ${mode} for ${question.id}`).toBeGreaterThan(0)
  await page.getByRole('button', { name: '提交答案' }).click()
  const feedback = page.locator('.quiz-feedback')
  await expect(feedback).toBeVisible()
  await expect(feedback).toHaveClass(mode === 'correct' ? /is-correct/ : /is-wrong/)

  const action = page.locator('.question-card button[type="submit"]')
  const label = (await action.innerText()).trim()
  await action.click()
  if (label.includes('查看结果')) {
    await expect(page.locator('.result-card')).toBeVisible()
    return true
  }
  await expect(page.locator('.quiz-feedback')).toHaveCount(0)
  return false
}

async function completeQuiz(page: Page, mode: 'correct' | 'wrong') {
  await page.getByRole('button', { name: mode === 'correct' ? '开始重练' : '开始答题' }).click()
  await expect(page.locator('.question-card')).toBeVisible()
  for (let index = 0; index < 40; index += 1) {
    const finished = await answerCurrentQuestion(page, mode)
    if (finished) return
  }
  throw new Error('Quiz did not reach the result screen')
}

async function readStoredProgress(page: Page) {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Record<string, unknown>) : null
  }, STORAGE_KEY)
}

test('primary routes render without console or runtime errors', async ({ page }) => {
  const errors = trackPageErrors(page)
  for (const route of primaryRoutes) {
    await page.goto(route)
    await expect(page.locator('h1').first(), `${route} should render a heading`).toBeVisible()
    await expect(page.locator('body')).not.toContainText('404 /')
  }
  expect(errors).toEqual([])
})

test('JavaScript foundation module closes the loop from lessons to checklist, notes, search and quiz', async ({ page }) => {
  const errors = trackPageErrors(page)

  await page.goto('/handbook')
  const foundation = page.locator('.handbook-route').first()
  await expect(foundation).toContainText('路线 0')
  await expect(foundation).toContainText('先补 JavaScript 前置')
  await expect(foundation.getByRole('link', { name: /打开 JS 前置课程/ })).toHaveAttribute(
    'href',
    '/learn/js-values',
  )

  await page.goto('/learn?module=javascript')
  await expect(page.locator('.module-filter').nth(1)).toContainText('JavaScript 前置')
  await expect(page.locator('.module-filter').nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.lesson-group')).toHaveCount(1)
  await expect(page.locator('.lesson-group h2')).toHaveText('JavaScript 前置')
  await expect(page.locator('.lesson-row')).toHaveCount(10)
  await expect(page.locator('.lesson-row').first()).toContainText('变量、类型与相等')

  await page.goto('/learn/js-values')
  await expect(page.locator('h1').first()).toContainText('变量、类型与相等')
  await expect(page.locator('.lesson-plain__one-liner')).toContainText('原始值和对象')
  await expect(page.locator('.lesson-context__scene')).toContainText('minPrice')
  await expect(page.locator('.plain-block').first()).toContainText('空值合并 ??')
  await expect(page.locator('.plain-block').first()).toContainText('0 元包邮')
  await expect(page.locator('.trouble-card__plain').first()).toContainText('默认值覆盖')
  await expect(page.locator('.check-item__note').first()).toContainText('合法假值')
  await expect(page.locator('.exercise')).toHaveCount(3)

  await page.getByRole('button', { name: '收藏本节' }).click()
  await expect(page.getByRole('button', { name: /已收藏/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByLabel('本节笔记').fill('0 和空字符串是合法值，默认值只在 null/undefined 时生效。')
  await page.getByRole('button', { name: '保存笔记' }).click()
  await expect(page.locator('.lesson-notes').getByRole('status')).toContainText('笔记已保存')

  const firstCheck = page.locator('.check-item').first()
  await firstCheck.locator('label').click()
  await expect(firstCheck.locator('input[type="checkbox"]')).toBeChecked()
  await expect(page.locator('.lesson-checklist__meter strong')).toHaveText('1 / 6')

  const firstExercise = page.locator('.exercise').first()
  await firstExercise.getByRole('button', { name: '给我一点提示' }).click()
  await expect(firstExercise.locator('.exercise__panel--hint')).toBeVisible()
  await firstExercise.getByRole('button', { name: '我写好了，对答案' }).click()
  await expect(firstExercise.locator('.exercise__panel--answer')).toBeVisible()
  await firstExercise.getByRole('button', { name: '这题我会了' }).click()
  await expect(firstExercise.locator('.exercise__status')).toContainText('已掌握')

  const secondExercise = page.locator('.exercise').nth(1)
  await secondExercise.getByRole('button', { name: '我写好了，对答案' }).click()
  await secondExercise.getByRole('button', { name: '还是直接看答案' }).click()
  await expect(secondExercise.locator('.exercise__panel--answer')).toBeVisible()

  await page.reload()
  await expect(page.getByRole('button', { name: /已收藏/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByLabel('本节笔记')).toHaveValue(
    '0 和空字符串是合法值，默认值只在 null/undefined 时生效。',
  )
  await expect(page.locator('.check-item').first().locator('input[type="checkbox"]')).toBeChecked()
  await expect(page.locator('.lesson-checklist__meter strong')).toHaveText('1 / 6')
  await expect(page.locator('.exercise').first().locator('.exercise__status')).toContainText('已掌握')

  await page.goto('/progress')
  await expect(page.locator('.saved-lessons li')).toContainText('变量、类型与相等')
  await expect(page.locator('.saved-lessons li')).toContainText('0 和空字符串是合法值')
  await expect(page.locator('.practice-meter--exercise')).toContainText('1 / 114')

  await page.goto('/')
  await page.keyboard.press('Control+K')
  const search = page.getByRole('searchbox', { name: '搜索全部内容' })
  await search.fill('一荣俱荣')
  const firstResult = page.locator('.search-result').first()
  await expect(firstResult).toContainText('Promise')
  await firstResult.click()
  await expect(page).toHaveURL(/\/learn\/js-promises$/)

  await page.goto('/quiz/javascript')
  await completeQuiz(page, 'wrong')
  const stateAfterWrong = await readStoredProgress(page)
  const reviewAfterWrong = (stateAfterWrong?.quizReview ?? {}) as Record<string, unknown>
  const wrongCount = Object.keys(reviewAfterWrong).length
  expect(wrongCount).toBeGreaterThan(0)
  const attempts = (stateAfterWrong?.quizAttempts ?? []) as Array<{ setId: string; total: number }>
  expect(attempts.at(-1)?.setId).toBe('javascript')
  expect(attempts.at(-1)?.total).toBe(10)

  await page.goto('/quiz/review')
  await completeQuiz(page, 'correct')
  await expect(page.locator('.result-card__copy')).toContainText('错题本已经清空')
  const stateAfterReview = await readStoredProgress(page)
  expect(Object.keys((stateAfterReview?.quizReview ?? {}) as Record<string, unknown>)).toHaveLength(0)

  expect(errors).toEqual([])
})

test('JS practice lab runs tests, records passed tasks and links across the site', async ({ page }) => {
  const errors = trackPageErrors(page)

  await page.goto('/practice?task=describe-value')
  await expect(page.locator('h1').first()).toContainText('看懂不算会')
  await expect(page.locator('.practice-workspace h2')).toHaveText('给任意值起对名字')
  await expect(page.locator('.practice-pack')).toHaveCount(7)
  await expect(page.locator('.practice-task')).toHaveCount(36)

  await page.getByRole('button', { name: '运行测试' }).click()
  await expect(page.locator('.practice-banner--warn')).toContainText('0 / 5 项通过')
  await expect(page.locator('.practice-test-list li.is-failed')).toHaveCount(5)
  await expect(page.locator('.practice-workspace .done-chip')).toHaveCount(0)
  const beforePass = await readStoredProgress(page)
  expect((beforePass?.jsLabs as string[] | undefined) ?? []).toEqual([])

  await page.getByRole('button', { name: '看提示' }).click()
  await expect(page.locator('.practice-note--hint')).toContainText('Array.isArray')
  await page.getByRole('button', { name: '收起提示' }).click()
  await page.getByRole('button', { name: '查看参考答案' }).click()
  await expect(page.locator('.practice-note--solution')).toContainText('Number.isNaN')
  await page.getByRole('button', { name: '填入参考代码并运行' }).click()

  await expect(page.locator('.practice-banner--ok')).toContainText('全部 5 项测试通过', {
    timeout: 10_000,
  })
  await expect(page.locator('.practice-test-list li.is-passed')).toHaveCount(5)
  await expect(page.locator('.practice-workspace .done-chip')).toHaveText('已通过')
  await expect
    .poll(async () => {
      const state = await readStoredProgress(page)
      return (state?.jsLabs as string[] | undefined) ?? []
    })
    .toContain('describe-value')

  await page.reload()
  await expect(page.locator('.practice-workspace .done-chip')).toHaveText('已通过')
  await expect(page.getByLabel('练习代码编辑器')).toHaveValue(/Number\.isNaN/)

  await page.locator('.practice-pack').filter({ hasText: 'Promise 与异步控制' }).click()
  await expect(page).toHaveURL(/pack=promises-async/)
  await expect(page.locator('.practice-sidebar .practice-task')).toHaveCount(6)
  await expect(page.locator('.practice-workspace h2')).toContainText('delay')

  await page.locator('.practice-pack').filter({ hasText: 'JS 进阶加餐' }).click()
  await expect(page).toHaveURL(/pack=js-advanced/)
  await expect(page.locator('.practice-sidebar .practice-task')).toHaveCount(6)
  await expect(page.locator('.practice-workspace h2')).toContainText('lazyTake')
  await page.getByRole('button', { name: '运行测试' }).click()
  await expect(page.locator('.practice-banner--warn')).toContainText('0 / 5 项通过')

  await page.goto('/')
  await page.keyboard.press('Control+K')
  const search = page.getByRole('searchbox', { name: '搜索全部内容' })
  await search.fill('JS 练习：防抖')
  const practiceResult = page.locator('.search-result').filter({ hasText: 'JS 练习：防抖' }).first()
  await expect(practiceResult).toContainText('练习')
  await expect(practiceResult).toContainText('事件循环与综合挑战')
  await practiceResult.click()
  await expect(page).toHaveURL(/\/practice\?task=debounce$/)
  await expect(page.locator('.practice-workspace h2')).toContainText('防抖')

  await page.goto('/progress')
  await expect(page.locator('.practice-meter--labs')).toContainText('1 / 36')

  await page.goto('/learn?module=javascript')
  await expect(page.locator('.learn-aside__lab')).toContainText('1 / 36')
  await expect(page.locator('.lesson-group__progress .text-link')).toContainText('JS 练习场 1/36')

  await page.goto('/learn/js-values')
  await expect(page.locator('.lesson-aside__labs')).toContainText('已通过 ✓')
  await expect(page.locator('.lesson-aside__labs a').first()).toHaveAttribute(
    'href',
    '/practice?task=describe-value',
  )

  await page.goto('/handbook')
  await expect(
    page.locator('.handbook-route').first().getByRole('link', { name: /去 JS 练习场/ }),
  ).toHaveAttribute('href', '/practice')

  await page.goto('/')
  await expect(page.locator('.home-practice')).toContainText('1 / 36')
  expect(errors).toEqual([])
})

test('wrong answers enter the mistake notebook and a correct review clears it', async ({ page }) => {
  const errors = trackPageErrors(page)
  await page.goto('/quiz/runtime')
  await completeQuiz(page, 'wrong')

  const stateAfterWrong = await readStoredProgress(page)
  const reviewAfterWrong = (stateAfterWrong?.quizReview ?? {}) as Record<string, unknown>
  const wrongCount = Object.keys(reviewAfterWrong).length
  expect(wrongCount).toBeGreaterThan(0)
  expect((stateAfterWrong?.quizAttempts as unknown[]).length).toBe(1)
  await expect(page.getByRole('link', { name: /重练 \d+ 道错题/ })).toBeVisible()

  await page.goto('/quiz')
  await expect(page.locator('.review-notebook__intro h2')).toContainText('道题还没真正弄懂')
  await expect(page.locator('.review-notebook__list li').first()).toBeVisible()
  await page.getByRole('link', { name: /重练错题/ }).click()

  await expect(page).toHaveURL(/\/quiz\/review$/)
  await expect(page.locator('h1').first()).toHaveText('错题重练')
  await completeQuiz(page, 'correct')
  await expect(page.locator('.result-card__copy')).toContainText('错题本已经清空')
  await expect(page.locator('.result-card__copy')).toContainText(`${wrongCount} / ${wrongCount}`)

  const stateAfterReview = await readStoredProgress(page)
  expect(Object.keys((stateAfterReview?.quizReview ?? {}) as Record<string, unknown>)).toHaveLength(0)
  expect((stateAfterReview?.quizAttempts as unknown[]).length).toBe(1)

  await page.goto('/quiz/review')
  await expect(page.locator('h1').first()).toHaveText('没有待重练的错题')
  expect(errors).toEqual([])
})

test('progress can be exported, reset, imported, and invalid files are rejected', async ({ page }) => {
  const errors = trackPageErrors(page)
  await page.goto('/')
  await page.evaluate(
    ({ key, state }) => localStorage.setItem(key, JSON.stringify(state)),
    { key: STORAGE_KEY, state: sampleProgress },
  )
  await page.goto('/progress')

  const lessonCount = page.locator('.progress-stats article').first().locator('strong')
  await expect(lessonCount).toHaveText('2')
  await expect(page.locator('.review-records li')).toHaveCount(2)

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出进度 JSON' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(
    /^node-learning-center-progress-\d{4}-\d{2}-\d{2}\.json$/,
  )
  const downloadPath = await download.path()
  expect(downloadPath).toBeTruthy()
  const exported = JSON.parse(await readFile(downloadPath!, 'utf8')) as {
    app: string
    version: number
    progress: { completedLessons: string[] }
  }
  expect(exported.app).toBe('node-learning-center')
  expect(exported.version).toBe(1)
  expect(exported.progress.completedLessons).toEqual(['what-is-node', 'event-loop'])
  await expect(page.locator('.progress-transfer__feedback')).toContainText('进度文件已导出')

  await page.getByRole('button', { name: '重置学习进度' }).click()
  await page.getByRole('button', { name: '确认重置' }).click()
  await expect(lessonCount).toHaveText('0')
  await expect(page.locator('.review-records li')).toHaveCount(0)

  const fileInput = page.locator('input[type="file"]')
  await page.evaluate(
    ({ key, state }) => {
      localStorage.setItem(
        key,
        JSON.stringify({
          ...state,
          completedLessons: ['streams'],
          favorites: ['streams'],
          notes: { streams: '我自己的笔记' },
          quizAttempts: [],
          quizReview: {},
        }),
      )
    },
    { key: STORAGE_KEY, state: sampleProgress },
  )
  await page.reload()
  await expect(lessonCount).toHaveText('1')

  await fileInput.setInputFiles(downloadPath!)
  await expect(page.locator('.progress-transfer__preview')).toContainText(
    '2 节课程 · 1 条测验记录 · 2 道错题',
  )
  await expect(page.locator('.progress-transfer__preview')).toContainText('合并后：3 节课程')
  await page.getByRole('button', { name: '合并导入' }).click()
  await expect(page.locator('.progress-transfer__feedback')).toContainText('已合并导入')
  await expect(lessonCount).toHaveText('3')
  await expect(page.locator('.review-records li')).toHaveCount(2)
  await expect(page.locator('.saved-lessons li')).toHaveCount(1)
  await expect(page.locator('.saved-lessons li')).toContainText('我自己的笔记')

  await page.getByRole('button', { name: '重置学习进度' }).click()
  await page.getByRole('button', { name: '确认重置' }).click()
  await expect(lessonCount).toHaveText('0')
  await fileInput.setInputFiles(downloadPath!)
  await page.getByRole('button', { name: '覆盖导入' }).click()
  await expect(page.locator('.progress-transfer__feedback')).toContainText('已覆盖导入')
  await expect(lessonCount).toHaveText('2')
  await expect(page.locator('.review-records li')).toHaveCount(2)

  await fileInput.setInputFiles({
    name: 'bad-progress.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 2, completedLessons: [] })),
  })
  await expect(page.locator('.progress-transfer__feedback')).toContainText('进度文件版本不兼容')
  await expect(page.locator('.progress-transfer__preview')).toHaveCount(0)
  await expect(lessonCount).toHaveText('2')

  await page.getByRole('button', { name: '已掌握' }).first().click()
  await expect(page.locator('.review-records li')).toHaveCount(1)
  await page.getByRole('button', { name: '清空错题本' }).click()
  await page.getByRole('button', { name: '确认清空' }).click()
  await expect(page.locator('.review-records li')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('topic actions persist across reloads and can be cleared', async ({ page }) => {
  const errors = trackPageErrors(page)
  await page.goto('/topics/slo-observability')
  const firstItem = page.locator('.topic-action-list li').first()
  const checkbox = firstItem.locator('input[type="checkbox"]')
  await expect(checkbox).not.toBeChecked()
  await firstItem.locator('label').click()
  await expect(checkbox).toBeChecked()

  await page.reload()
  await expect(page.locator('.topic-action-list li').first().locator('input[type="checkbox"]')).toBeChecked()
  await page.getByRole('button', { name: '清空本专题勾选' }).click()
  await expect(page.locator('.topic-action-list li').first().locator('input[type="checkbox"]')).not.toBeChecked()
  expect(errors).toEqual([])
})

test('lesson favorites and notes persist and appear on the progress page', async ({ page }) => {
  const errors = trackPageErrors(page)
  await page.goto('/learn/what-is-node')

  await page.getByRole('button', { name: '收藏本节' }).click()
  const favorite = page.getByRole('button', { name: /已收藏/ })
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')

  const note = page.getByLabel('本节笔记')
  await note.fill('事件循环负责调度回调，libuv 负责 I/O。')
  await page.getByRole('button', { name: '保存笔记' }).click()
  await expect(page.locator('.lesson-notes').getByRole('status')).toContainText('笔记已保存')

  await page.reload()
  await expect(page.getByRole('button', { name: /已收藏/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByLabel('本节笔记')).toHaveValue('事件循环负责调度回调，libuv 负责 I/O。')

  await page.goto('/progress')
  const saved = page.locator('.saved-lessons li')
  await expect(saved).toHaveCount(1)
  await expect(saved).toContainText('Node')
  await expect(saved).toContainText('事件循环负责调度回调')

  await page.goto('/learn/what-is-node')
  await page.getByRole('button', { name: '删除笔记' }).click()
  await expect(page.locator('.lesson-notes').getByRole('status')).toContainText('笔记已删除')
  await expect(page.getByLabel('本节笔记')).toHaveValue('')
  expect(errors).toEqual([])
})

test('ecosystem radar filters by goal, category and keyword', async ({ page }) => {
  const errors = trackPageErrors(page)
  await page.goto('/ecosystem')
  const cards = page.locator('.eco-card')
  await expect(page.locator('h1')).toContainText('先看清它在系统里的位置')
  await expect(page.locator('.page-hero .eyebrow').first()).toContainText('ECOSYSTEM RADAR')
  await expect(cards).toHaveCount(33)

  const aiGoal = page.getByRole('button', { name: /AI 工具/ })
  await aiGoal.click()
  await expect(aiGoal).toHaveAttribute('aria-pressed', 'true')
  await expect(cards).toHaveCount(8)
  await expect(page.locator('.eco-guide')).toContainText('MCP TypeScript SDK')

  await aiGoal.click()
  await expect(aiGoal).toHaveAttribute('aria-pressed', 'false')
  await expect(cards).toHaveCount(33)

  const search = page.getByRole('searchbox', { name: '搜索生态项目' })
  await search.fill('Prisma')
  await expect(cards).toHaveCount(2)
  await expect(cards.first()).toContainText('Prisma')
  await expect(
    cards.first().getByRole('link', { name: /PostgreSQL 与 SQL/ }),
  ).toHaveAttribute('href', '/learn/postgres-sql')

  await page.getByRole('button', { name: /Web 框架/ }).click()
  await expect(cards).toHaveCount(0)
  await expect(page.locator('.eco-empty')).toBeVisible()
  await page.getByRole('button', { name: '重置筛选' }).click()
  await expect(cards).toHaveCount(33)
  expect(errors).toEqual([])
})

test('global search covers lesson bodies and highlights matches', async ({ page }) => {
  const errors = trackPageErrors(page)
  await page.goto('/')
  await page.keyboard.press('Control+K')

  const input = page.getByRole('searchbox', { name: '搜索全部内容' })
  await expect(input).toBeVisible()
  await input.fill('Scavenge')

  const firstResult = page.locator('.search-result').first()
  await expect(firstResult).toContainText('V8 内存')
  await expect(firstResult.locator('mark').first()).toHaveText('Scavenge')
  await firstResult.click()

  await expect(page).toHaveURL(/\/learn\/v8-memory$/)
  await expect(page.locator('h1').first()).toContainText('V8')
  expect(errors).toEqual([])
})

test('internal links from the main sections all resolve', async ({ page }) => {
  const errors = trackPageErrors(page)
  const queue = [
    '/',
    '/handbook',
    '/ops',
    '/topics',
    '/learn',
    '/quiz',
    '/projects',
    '/commands',
    '/progress',
  ]
  const seen = new Set<string>()
  const broken: string[] = []

  while (queue.length > 0 && seen.size < 120) {
    const route = queue.shift()
    if (!route || seen.has(route)) continue
    seen.add(route)

    const response = await page.goto(route)
    if (!response || response.status() >= 400) {
      broken.push(`${route} · HTTP ${response?.status() ?? 'no response'}`)
      continue
    }
    await page.locator('h1').first().waitFor({ state: 'visible', timeout: 5_000 }).catch(() => null)
    const missingHeading = (await page.locator('h1').count()) === 0
    const notFound = (await page.locator('.empty-state__code', { hasText: '404 / NOT FOUND' }).count()) > 0
    if (missingHeading || notFound) {
      broken.push(`${route} · did not render`)
      continue
    }

    const hrefs = await page.locator('a[href^="/"]').evaluateAll((anchors) =>
      anchors.map((anchor) => anchor.getAttribute('href') ?? ''),
    )
    for (const href of hrefs) {
      const path = href.split('#')[0]?.split('?')[0]
      if (path && !seen.has(path) && !queue.includes(path)) queue.push(path)
    }
  }

  expect(seen.size).toBeGreaterThan(50)
  expect(broken).toEqual([])
  expect(errors).toEqual([])
})

test('key pages have no horizontal overflow at desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript(
    ({ key, state }) => localStorage.setItem(key, JSON.stringify(state)),
    { key: STORAGE_KEY, state: sampleProgress },
  )
  const desktopRoutes = [
    '/',
    '/learn?module=javascript',
    '/learn/js-values',
    '/learn/js-promises',
    '/practice',
    '/practice?task=debounce',
    '/practice?task=parse-log-line',
    '/quiz',
    '/quiz/javascript',
    '/progress',
    '/handbook',
    '/ecosystem',
    '/ops',
    '/topics',
  ]
  for (const route of desktopRoutes) {
    await page.goto(route)
    await expect(page.locator('h1').first()).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, `${route} should not overflow horizontally`).toBeLessThanOrEqual(1)
  }
})

test('header and practice layout have no horizontal overflow around the header breakpoint', async ({
  page,
}) => {
  const routes = ['/', '/practice', '/practice?task=parse-log-line']
  for (const width of [1041, 1101, 1150, 1201]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of routes) {
      await page.goto(route)
      await expect(page.locator('h1').first()).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${route} should not overflow horizontally at ${width}px`).toBeLessThanOrEqual(
        1,
      )
    }
  }
})

test('key pages have no horizontal overflow at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(
    ({ key, state }) => localStorage.setItem(key, JSON.stringify(state)),
    { key: STORAGE_KEY, state: sampleProgress },
  )
  const mobileRoutes = [
    '/',
    '/learn/js-values',
    '/learn/what-is-node',
    '/learn/observability',
    '/practice',
    '/practice?task=debounce',
    '/practice?task=parse-log-line',
    '/quiz',
    '/quiz/javascript',
    '/quiz/runtime',
    '/progress',
    '/topics',
    '/topics/slo-observability',
    '/topics/mcp-tools',
    '/ecosystem',
    '/ops',
    '/handbook',
  ]
  for (const route of mobileRoutes) {
    await page.goto(route)
    await expect(page.locator('h1').first()).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, `${route} should not overflow horizontally`).toBeLessThanOrEqual(1)
  }
})
