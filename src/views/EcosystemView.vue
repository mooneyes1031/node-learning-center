<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  ecosystemCategories,
  ecosystemGoals,
  ecosystemItems,
  type EcosystemCategory,
  type EcosystemGoalId,
  type EcosystemMaturity,
} from '@/data/ecosystem'
import {
  ecosystemCategoryCounts,
  filterEcosystemItems,
} from '@/lib/ecosystem'

const activeGoal = ref<EcosystemGoalId | null>(null)
const activeCategory = ref<EcosystemCategory | '全部'>('全部')
const query = ref('')

const currentGoal = computed(
  () => ecosystemGoals.find((goal) => goal.id === activeGoal.value) ?? null,
)
const filteredItems = computed(() =>
  filterEcosystemItems(ecosystemItems, {
    goal: activeGoal.value,
    category: activeCategory.value,
    query: query.value,
  }),
)
const categoryCounts = computed(() => ecosystemCategoryCounts(ecosystemItems))
const relatedLinkCount = ecosystemItems.reduce(
  (sum, item) => sum + item.related.length,
  0,
)

function goalCount(goal: EcosystemGoalId): number {
  return ecosystemItems.filter((item) => item.goals.includes(goal)).length
}

function toggleGoal(goal: EcosystemGoalId) {
  activeGoal.value = activeGoal.value === goal ? null : goal
}

function resetFilters() {
  activeGoal.value = null
  activeCategory.value = '全部'
  query.value = ''
}

function maturityKey(maturity: EcosystemMaturity): string {
  if (maturity === '主流') return 'main'
  if (maturity === '上升') return 'rising'
  return 'watch'
}
</script>

<template>
  <div class="ecosystem-page">
    <section class="page-hero page-hero--ecosystem">
      <div class="container page-hero__grid eco-hero__grid">
        <div>
          <p class="eyebrow"><span class="eyebrow__dot" /> ECOSYSTEM RADAR / 生态雷达</p>
          <h1>别追每一个新库，<br /><em>先看清它在系统里的位置</em></h1>
          <p class="page-hero__lede">
            这里不按 GitHub 星数排名，而是按“解决什么问题”整理 Node 生态里常被提到的项目。
            每个条目都写清定位、边界和本站对应入口，先判断要不要学，再决定学哪一层。
          </p>
          <div class="page-hero__actions">
            <a class="btn btn--primary" href="#ecosystem-picker">
              按目标选型 <span aria-hidden="true">↓</span>
            </a>
            <RouterLink class="btn btn--outline" to="/topics/mcp-tools">
              先看 MCP 工具专题
            </RouterLink>
          </div>
          <p class="page-hero__meta">
            {{ ecosystemItems.length }} 个项目 · {{ ecosystemCategories.length }} 个类别 ·
            {{ relatedLinkCount }} 条站内对应链接
          </p>
        </div>

        <aside class="eco-hero__panel" aria-labelledby="eco-howto-title">
          <span class="eyebrow">HOW TO READ / 怎么用</span>
          <h2 id="eco-howto-title">三步，不把时间花在收藏夹里</h2>
          <ol class="eco-hero__steps">
            <li>
              <span>01</span>
              <div>
                <strong>先选目标</strong>
                <p>做 API、AI 工具、实时服务、后台任务，推荐组合不同。</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>再看边界</strong>
                <p>每条都写“为什么值得看”和“边界与代价”，避免把工具当答案。</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>回到站内</strong>
                <p>用对应课程或项目把概念跑一遍，再决定是否引入生产。</p>
              </div>
            </li>
          </ol>
          <p class="eco-hero__note">
            “主流 / 上升 / 关注”是编辑判断，不是下载量或性能排名。选型仍要结合团队、版本和运维成本。
          </p>
        </aside>
      </div>
    </section>

    <section id="ecosystem-picker" class="section section--anchor eco-picker">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">PICK A GOAL / 按目标选型</p>
            <h2>你现在的目标，决定该看哪几个</h2>
          </div>
          <p>
            同一个项目在不同目标里的重要性完全不同。先选目标，再往下看清单；选中后可以再次点击取消。
          </p>
        </header>

        <div class="eco-goals" role="group" aria-label="按目标筛选生态项目">
          <button
            v-for="goal in ecosystemGoals"
            :key="goal.id"
            type="button"
            class="eco-goal"
            :class="{ 'is-active': activeGoal === goal.id }"
            :aria-pressed="activeGoal === goal.id"
            @click="toggleGoal(goal.id)"
          >
            <span class="eco-goal__top">
              <strong>{{ goal.label }}</strong>
              <small>{{ goalCount(goal.id) }} 个条目</small>
            </span>
            <span class="eco-goal__summary">{{ goal.summary }}</span>
          </button>
        </div>

        <div aria-live="polite">
          <div v-if="currentGoal" class="eco-guide">
            <div class="eco-guide__copy">
              <span class="eyebrow">RECOMMENDED / 推荐组合</span>
              <h3>{{ currentGoal.label }}：先搭这条线</h3>
              <p>{{ currentGoal.detail }}</p>
              <RouterLink class="text-link" :to="currentGoal.first.to">
                {{ currentGoal.first.label }} <span aria-hidden="true">→</span>
              </RouterLink>
            </div>
            <ol class="eco-guide__stack">
              <li v-for="(entry, index) in currentGoal.stack" :key="entry.name">
                <span>{{ String(index + 1).padStart(2, '0') }}</span>
                <strong>{{ entry.name }}</strong>
                <small>{{ entry.role }}</small>
              </li>
            </ol>
          </div>
          <div v-else class="eco-guide eco-guide--empty">
            <p>
              <strong>先选一个目标。</strong>
              选“生产 API”和选“AI 工具”，推荐组合会变化。不选也可以直接往下翻完整清单。
            </p>
          </div>
        </div>
      </div>
    </section>

    <section id="ecosystem-list" class="section section--muted eco-list">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">THE RADAR / 生态清单</p>
            <h2>{{ ecosystemItems.length }} 个项目，按用途而不是热度排</h2>
          </div>
          <p>
            用关键词、类别和目标交叉筛选。每个条目都给出站内入口，先读一节课或做一个项目，再判断要不要引入。
          </p>
        </header>

        <div class="eco-toolbar">
          <div class="eco-search">
            <input
              v-model="query"
              type="search"
              aria-label="搜索生态项目"
              placeholder="搜索项目、用途或标签，例如 Prisma"
            />
            <button
              v-if="query"
              type="button"
              class="eco-search__clear"
              aria-label="清除搜索关键词"
              @click="query = ''"
            >
              清除
            </button>
          </div>
          <div class="eco-filters" role="group" aria-label="按类别筛选生态项目">
            <button
              v-for="entry in categoryCounts"
              :key="entry.category"
              type="button"
              :class="{ 'is-active': activeCategory === entry.category }"
              :aria-pressed="activeCategory === entry.category"
              @click="activeCategory = entry.category"
            >
              {{ entry.category }}
              <small>{{ entry.count }}</small>
            </button>
          </div>
          <span class="eco-count" role="status" aria-live="polite">
            显示 {{ filteredItems.length }} / {{ ecosystemItems.length }}
          </span>
        </div>

        <div v-if="filteredItems.length" class="eco-grid">
          <article v-for="item in filteredItems" :key="item.name" class="eco-card">
            <div class="eco-card__top">
              <span class="eco-card__category">{{ item.category }}</span>
              <span class="eco-card__signal" :class="`eco-card__signal--${maturityKey(item.maturity)}`">
                {{ item.maturity }}
              </span>
            </div>
            <h3>{{ item.name }}</h3>
            <p class="eco-card__tagline">{{ item.tagline }}</p>
            <p class="eco-card__what">{{ item.what }}</p>
            <p class="eco-card__why"><strong>为什么值得看</strong>{{ item.why }}</p>
            <ul class="eco-card__tags">
              <li v-for="tag in item.tags" :key="tag">{{ tag }}</li>
            </ul>
            <div class="eco-card__related">
              <span class="eyebrow">IN THIS SITE / 站内对应</span>
              <RouterLink v-for="link in item.related" :key="link.to" :to="link.to">
                {{ link.label }} <span aria-hidden="true">→</span>
              </RouterLink>
            </div>
            <a
              class="eco-card__site"
              :href="item.website"
              target="_blank"
              rel="noreferrer noopener"
            >
              官网 / 仓库 <span aria-hidden="true">↗</span>
            </a>
          </article>
        </div>
        <div v-else class="eco-empty">
          <p>没有匹配的项目。换个关键词，或清除目标和类别筛选。</p>
          <button class="btn btn--outline btn--small" type="button" @click="resetFilters">
            重置筛选
          </button>
        </div>
      </div>
    </section>

    <section class="eco-final">
      <div class="container eco-final__inner">
        <div>
          <p class="eyebrow eyebrow--light">USE IT / 下一步</p>
          <h2>把清单，<br />变成一次真实改造。</h2>
          <p>
            选一个项目，回到 node-lab 或站内项目课，把它接进一条真实链路：
            加一个工具、换一个队列、补一条遥测，或者写一次选型对比。能验收，才算学会。
          </p>
        </div>
        <div class="eco-final__actions">
          <RouterLink class="btn btn--light" to="/projects">
            挑一个项目实战 <span aria-hidden="true">→</span>
          </RouterLink>
          <RouterLink class="btn btn--ghost" to="/topics/mcp-tools">
            打开 MCP 专题
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
