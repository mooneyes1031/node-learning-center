<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { allLessons } from '@/data/courses'
import { projects } from '@/data/projects'
import { quizQuestions } from '@/data/quizzes'
import { engineeringTopics } from '@/data/topics'
import { ecosystemItemCount } from '@/data/ecosystem'
import BrandMark from './BrandMark.vue'
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__top">
      <div class="site-footer__brand">
        <RouterLink class="brand brand--footer" to="/">
          <BrandMark />
          <span class="brand__text">
            <span class="brand__name">Node.js 学习中心</span>
            <span class="brand__sub">从运行时到生产服务</span>
          </span>
        </RouterLink>
        <p>一套中文、可交互、面向真实业务场景的 Node.js 自学路线。先理解，再动手，最后用项目证明。</p>
      </div>

      <nav class="site-footer__col" aria-label="学习链接">
        <h2>学习</h2>
        <RouterLink to="/handbook">实操手册</RouterLink>
        <RouterLink to="/ops">上线运维手册</RouterLink>
        <RouterLink to="/topics">工程专题</RouterLink>
        <RouterLink to="/ecosystem">生态雷达</RouterLink>
        <RouterLink to="/learn">全部课程</RouterLink>
        <RouterLink to="/quiz">测验与答案</RouterLink>
        <RouterLink to="/projects">项目实战</RouterLink>
        <RouterLink to="/progress">学习进度</RouterLink>
      </nav>

      <nav class="site-footer__col" aria-label="工具链接">
        <h2>工具</h2>
        <RouterLink to="/commands">命令速查</RouterLink>
        <RouterLink to="/commands#lab">项目实验台</RouterLink>
        <RouterLink to="/handbook">从哪里开始</RouterLink>
      </nav>

      <div class="site-footer__col site-footer__note">
        <h2>说明</h2>
        <p>项目实验台在浏览器内模拟 Node 与 npm 的常见行为，不连接真实进程，也不会保存命令数据。</p>
        <p>非官方学习项目，与 Node.js 项目及 OpenJS Foundation 无关联。Node.js 是其权利人的商标。</p>
      </div>
    </div>
    <div class="site-footer__bottom">
      <span>© 2026 Node.js 学习中心 · 独立学习项目</span>
      <span>{{ allLessons.length }} 节课 · {{ quizQuestions.length }} 道题 · {{ projects.length }} 个实战项目 · {{ engineeringTopics.length }} 个工程专题 · {{ ecosystemItemCount }} 个生态项目 · 84 项运维检查</span>
    </div>
  </footer>
</template>
