<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { projects } from '@/data/projects'
import { useProgressStore } from '@/stores/progress'

const progress = useProgressStore()
const nextProject = computed(
  () => projects.find((project) => progress.projectStats(project).percent < 100) ?? projects[0],
)

function stats(project: (typeof projects)[number]) {
  return progress.projectStats(project)
}
</script>

<template>
  <div class="projects-page">
    <section class="page-hero page-hero--projects">
      <div class="container page-hero__grid">
        <div>
          <p class="eyebrow">PROJECT LAB / 项目实战</p>
          <h1>用四个项目，<br /><em>证明你真的会了</em></h1>
          <p class="page-hero__lede">
            每个项目都从一个真实业务问题开始：多租户任务 API、实时聊天、文件服务、后台任务。按步骤实现、用清单验收，最后留下测试、日志、压测和取舍说明。
          </p>
          <div class="page-hero__actions">
            <RouterLink v-if="nextProject" class="btn btn--primary" :to="`/projects/${nextProject.slug}`">
              开始 {{ nextProject.title }} <span aria-hidden="true">→</span>
            </RouterLink>
            <RouterLink class="btn btn--outline" to="/commands">先看命令速查</RouterLink>
          </div>
        </div>
        <div class="project-hero-note">
          <span class="eyebrow">WHAT YOU'LL BUILD</span>
          <ul>
            <li>带认证、授权、幂等与集成测试的任务 API</li>
            <li>支持房间、在线状态与断线重连的 WebSocket 聊天</li>
            <li>分片上传、断点续传与签名下载的文件服务</li>
            <li>可重试、可观测、幂等的后台任务队列</li>
          </ul>
          <small>所有业务、用户和订单数据均为教学场景虚构，不代表真实客户项目。</small>
        </div>
      </div>
    </section>

    <section class="section section--muted real-lab-section">
      <div class="container project-method">
        <div>
          <p class="eyebrow">RUNNABLE LAB / 可运行仓库</p>
          <h2>把 TaskFlow<br /><em>真正跑起来</em></h2>
        </div>
        <div class="real-lab__body">
          <p>
            TaskFlow 与 JobRunner 不只是一页步骤说明。配套仓库 <code>node-lab</code> 已经实现多租户任务 API、幂等创建、乐观锁、PostgreSQL 作业队列、重试与死信、健康检查、指标和优雅停机，可以直接启动并做黑盒验收。
          </p>
          <div class="real-lab__grid">
            <div><strong>15</strong><span>单元测试</span></div>
            <div><strong>17</strong><span>集成测试</span></div>
            <div><strong>12</strong><span>验收检查</span></div>
            <div><strong>0</strong><span>依赖漏洞</span></div>
          </div>
          <pre class="real-lab__commands"><code>cd node-lab
npm install
cp .env.example .env
npm run migrate
npm run dev     # 终端 A
npm run worker  # 终端 B
npm run acceptance</code></pre>
          <p class="real-lab__note">
            适用于 Node.js 22+ 与 PostgreSQL 15+，本机已在 Node.js 24 / PostgreSQL 19 上通过。完整启动、API 与验收记录见仓库根目录 <code>README.md</code>。
          </p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">CHOOSE A PROJECT / 选择项目</p>
            <h2>建议按顺序做，也可以直接挑感兴趣的</h2>
          </div>
          <p>项目之间不共享代码，但共享同一套方法：先定义边界，再写测试，最后做故障演练。</p>
        </header>

        <div class="project-list">
          <RouterLink
            v-for="(project, index) in projects"
            :key="project.slug"
            class="project-feature"
            :class="{ 'is-complete': stats(project).percent === 100 }"
            :to="`/projects/${project.slug}`"
          >
            <div class="project-feature__index">
              <span>{{ String(index + 1).padStart(2, '0') }}</span>
              <i aria-hidden="true" />
            </div>
            <div class="project-feature__body">
              <div class="project-feature__meta">
                <span>{{ project.level }}</span>
                <span>{{ project.duration }}</span>
                <span>{{ project.steps.length }} 个步骤</span>
                <span
                  class="run-chip"
                  :class="`run-chip--${project.runnable.status}`"
                  :title="project.runnable.detail"
                >{{ project.runnable.label }}</span>
                <span v-if="stats(project).percent === 100" class="done-chip">已完成</span>
              </div>
              <h2>{{ project.title }}</h2>
              <p class="project-feature__subtitle">{{ project.subtitle }}</p>
              <p>{{ project.summary }}</p>
              <p class="project-feature__runnable">{{ project.runnable.detail }}</p>
              <div class="tag-row">
                <span v-for="tech in project.stack" :key="tech">{{ tech }}</span>
              </div>
              <div class="project-feature__progress">
                <div class="progress-bar" aria-hidden="true">
                  <i :style="{ width: `${stats(project).percent}%` }" />
                </div>
                <span>{{ stats(project).completed }} / {{ project.steps.length }} 步 · {{ stats(project).percent }}%</span>
              </div>
            </div>
            <div class="project-feature__cta">
              <span>{{ stats(project).percent === 100 ? '回看项目' : stats(project).completed > 0 ? '继续项目' : '打开项目' }}</span>
              <b aria-hidden="true">↗</b>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="section section--muted">
      <div class="container project-method">
        <div>
          <p class="eyebrow">PRACTICE RULES / 实践方式</p>
          <h2>不要只复制代码</h2>
        </div>
        <div class="project-method__grid">
          <article>
            <span>01</span>
            <h3>先画时序</h3>
            <p>写代码前先画清请求路径、事务边界、失败重试和关闭顺序。画不出来，说明边界还没想清楚。</p>
          </article>
          <article>
            <span>02</span>
            <h3>先写测试</h3>
            <p>把越权访问、重复创建、并发更新、任务重复执行等规则先写成测试，再实现业务逻辑。</p>
          </article>
          <article>
            <span>03</span>
            <h3>再做故障</h3>
            <p>停掉数据库、让 WebSocket 连接断开、让任务重复投递。能解释系统怎么坏，比只展示成功路径更有价值。</p>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>
