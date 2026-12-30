export type Level = '入门' | '进阶' | '实战'

export type BlockTone = 'tip' | 'warn' | 'info'

export type CodeSnippet = {
  lang: string
  title?: string
  code: string
}

export interface PlainTerm {
  term: string
  meaning: string
}

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'code'; snippet: CodeSnippet }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'callout'; tone: BlockTone; title: string; text: string }
  | { type: 'steps'; items: Array<{ title: string; text: string }> }
  | { type: 'quote'; text: string; by?: string }
  | { type: 'plain'; focus: string; text: string; terms: PlainTerm[]; example: string }

export interface LessonExercise {
  question: string
  hint: string
  answer: string
}

export interface TroubleshootingRow {
  symptom: string
  likelyCause: string
  action: string
}

export interface LessonDeepDive {
  extraMinutes: number
  scenario: string
  troubleshooting: TroubleshootingRow[]
  checklist: string[]
  exercises: LessonExercise[]
  references: Array<{ label: string; url: string }>
}

export interface LessonContext {
  /** 一个真实会遇到的场景，先让读者看到问题 */
  scene: string
  /** 为什么值得学：不学它会缺什么判断力 */
  why: string
  /** 一般在什么地方使用 */
  where: string
  /** 它在整条系统链路里承担什么职责 */
  role: string
}

export interface LessonPlainTalk {
  /** 用一句不含术语的话说清这一节到底在讲什么 */
  oneLiner: string
  /** 一个日常类比，把抽象机制映射到熟悉的事物 */
  analogy: string
  /** 初学者最常见的误解，以及正确的理解方式 */
  misconception: string
}

export interface LessonBridge {
  /** 在正文中定位：插入到第一段包含该文本的段落之前 */
  anchor: string
  /** 这段正文在解决什么问题 */
  focus: string
  /** 先说人话：不用术语解释机制 */
  plain: string
  /** 再把术语翻译成人话 */
  terms: PlainTerm[]
  /** 最后放进一个具体例子里 */
  example: string
}

export interface Lesson {
  slug: string
  moduleId: string
  order: number
  title: string
  summary: string
  minutes: number
  level: Level
  tags: string[]
  objectives: string[]
  blocks: Block[]
  exercise: LessonExercise
  deepDive?: LessonDeepDive
}

export interface CourseModule {
  id: string
  order: number
  label: string
  title: string
  description: string
  accent: string
  lessons: Lesson[]
}

export interface QuizOption {
  id: string
  text: string
}

export interface QuizQuestion {
  id: string
  moduleId: string
  type: 'single' | 'multiple'
  difficulty: Level
  prompt: string
  code?: string
  options: QuizOption[]
  correct: string[]
  explanation: string
}

export interface QuizSet {
  id: string
  title: string
  description: string
  moduleIds: string[]
  count: number
  level: Level
  accent: string
}

export interface QuizAttempt {
  setId: string
  score: number
  total: number
  at: string
}

export interface QuizReviewRecord {
  questionId: string
  setId: string
  wrongAt: string
  attempts: number
}

export interface DataModelRow {
  name: string
  kind: string
  example: string
  purpose: string
}

export interface ProjectStep {
  title: string
  text: string
  code?: CodeSnippet
}

export interface ProjectRunnable {
  status: 'ready' | 'spec'
  label: string
  detail: string
}

export interface Project {
  slug: string
  title: string
  subtitle: string
  level: Level
  duration: string
  stack: string[]
  runnable: ProjectRunnable
  summary: string
  outcomes: string[]
  architecture: string[]
  dataModel: DataModelRow[]
  steps: ProjectStep[]
  checklist: string[]
  pitfalls: string[]
  extensions: string[]
}

export interface CheatCommand {
  command: string
  syntax: string
  description: string
  example: string
  output: string
}

export interface CheatCategory {
  id: string
  name: string
  description: string
  commands: CheatCommand[]
}

export type OpsLevel = '基础' | '关键' | '持续'

export interface OpsItem {
  id: string
  title: string
  level: OpsLevel
  /** 不做会出什么问题 */
  why: string
  /** 具体怎么做 */
  how: string
  /** 怎么证明已经做到 */
  accept: string
}

export interface OpsLayer {
  id: string
  number: string
  title: string
  subtitle: string
  summary: string
  /** 这一层缺位时，线上通常会怎么表现 */
  failure: string
  items: OpsItem[]
}

export type TopicCategory = '工程化' | '可靠性' | '数据' | '安全' | '架构' | '平台'

export interface TopicSection {
  id: string
  title: string
  /** 不做会出什么问题，或为什么这件事值得单独讲 */
  why: string
  /** 具体做法，按顺序阅读 */
  how: string[]
  /** 怎么证明已经做到 */
  accept: string
  code?: CodeSnippet
}

export interface TopicAction {
  title: string
  detail: string
}

export interface Topic {
  slug: string
  order: number
  category: TopicCategory
  title: string
  subtitle: string
  level: Level
  minutes: number
  summary: string
  /** 一个真实场景，先让读者看到问题 */
  scenario: string
  outcomes: string[]
  sections: TopicSection[]
  /** 可勾选的关键动作 */
  checklist: TopicAction[]
  pitfalls: string[]
  references: Array<{ label: string; url: string }>
  relatedLessons: string[]
}

export interface JsLabTest {
  name: string
  /** 在 async 函数体中执行，可调用 entry（你写的函数），返回值与 expected 比较 */
  code: string
  expected: unknown
}

export interface JsLabTask {
  id: string
  packId: string
  lessonSlug: string
  title: string
  level: Level
  minutes: number
  prompt: string
  requirements: string[]
  /** 题目要求定义的函数或类名，测试会按这个名字取入口 */
  entry: string
  starter: string
  hint: string
  solution: string
  explanation: string
  tests: JsLabTest[]
}

export interface JsLabPack {
  id: string
  label: string
  title: string
  description: string
  accent: string
  lessonSlugs: string[]
}

export interface SearchItem {
  type: 'lesson' | 'project' | 'command' | 'handbook' | 'ops' | 'topic' | 'quiz' | 'ecosystem' | 'practice'
  title: string
  subtitle: string
  href: string
  keywords: string
  /** 课程正文、代码示例等完整可检索文本，用于正文命中与结果片段。 */
  body?: string
}
