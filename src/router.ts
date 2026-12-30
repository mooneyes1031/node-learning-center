import { createRouter, createWebHistory } from 'vue-router'

const HomeView = () => import('@/views/HomeView.vue')
const HandbookView = () => import('@/views/HandbookView.vue')
const OpsView = () => import('@/views/OpsView.vue')
const TopicsView = () => import('@/views/TopicsView.vue')
const TopicView = () => import('@/views/TopicView.vue')
const LearnView = () => import('@/views/LearnView.vue')
const LessonView = () => import('@/views/LessonView.vue')
const QuizView = () => import('@/views/QuizView.vue')
const QuizPlayView = () => import('@/views/QuizPlayView.vue')
const PracticeView = () => import('@/views/PracticeView.vue')
const ProjectsView = () => import('@/views/ProjectsView.vue')
const ProjectView = () => import('@/views/ProjectView.vue')
const EcosystemView = () => import('@/views/EcosystemView.vue')
const CommandsView = () => import('@/views/CommandsView.vue')
const ProgressView = () => import('@/views/ProgressView.vue')
const NotFoundView = () => import('@/views/NotFoundView.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: '从运行时到生产服务' },
    },
    {
      path: '/handbook',
      name: 'handbook',
      component: HandbookView,
      meta: { title: '实操手册' },
    },
    {
      path: '/ops',
      name: 'ops',
      component: OpsView,
      meta: { title: '上线运维手册' },
    },
    {
      path: '/topics',
      name: 'topics',
      component: TopicsView,
      meta: { title: '工程专题' },
    },
    {
      path: '/topics/:slug',
      name: 'topic',
      component: TopicView,
      meta: { title: '工程专题' },
    },
    {
      path: '/learn',
      name: 'learn',
      component: LearnView,
      meta: { title: '全部课程' },
    },
    {
      path: '/learn/:slug',
      name: 'lesson',
      component: LessonView,
      meta: { title: '课程' },
    },
    {
      path: '/quiz',
      name: 'quiz',
      component: QuizView,
      meta: { title: '测验' },
    },
    {
      path: '/quiz/:setId',
      name: 'quiz-play',
      component: QuizPlayView,
      meta: { title: '答题' },
    },
    {
      path: '/practice',
      name: 'practice',
      component: PracticeView,
      meta: { title: 'JS 练习场' },
    },
    {
      path: '/projects',
      name: 'projects',
      component: ProjectsView,
      meta: { title: '项目实战' },
    },
    {
      path: '/projects/:slug',
      name: 'project',
      component: ProjectView,
      meta: { title: '项目实战' },
    },
    {
      path: '/ecosystem',
      name: 'ecosystem',
      component: EcosystemView,
      meta: { title: '生态雷达' },
    },
    {
      path: '/commands',
      name: 'commands',
      component: CommandsView,
      meta: { title: '命令台' },
    },
    {
      path: '/progress',
      name: 'progress',
      component: ProgressView,
      meta: { title: '学习进度' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
      meta: { title: '页面不存在' },
    },
  ],
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) {
      return { el: to.hash, top: 96, behavior: 'smooth' }
    }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : ''
  document.title = title ? `${title} · Node.js 学习中心` : 'Node.js 学习中心 · 从运行时到生产服务'
})

export default router
