<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ProgressRing from '@/components/ProgressRing.vue'
import { opsLayers, opsItemCount } from '@/data/opsHandbook'
import { useProgressStore } from '@/stores/progress'
import type { OpsLayer } from '@/types/content'

const progress = useProgressStore()
const hideDone = ref(false)
const openAll = ref(false)

const nextLayer = computed(
  () =>
    opsLayers.find((layer) => progress.opsLayerStats(layer.id, layer.items.length).percent < 100) ??
    opsLayers[0],
)
const visibleTotal = computed(() => {
  if (!hideDone.value) return opsItemCount
  return opsItemCount - progress.ops.completed
})

function layerStats(layer: OpsLayer) {
  return progress.opsLayerStats(layer.id, layer.items.length)
}

function doneSet(layerId: string): Set<number> {
  return new Set(progress.state.ops?.[layerId] ?? [])
}

function isDone(layerId: string, index: number): boolean {
  return doneSet(layerId).has(index)
}

function visibleItems(layer: OpsLayer) {
  const all = layer.items.map((item, index) => ({ item, index }))
  if (!hideDone.value) return all
  const done = doneSet(layer.id)
  return all.filter(({ index }) => !done.has(index))
}

function resetLayer(layer: OpsLayer) {
  progress.clearOps(layer.id)
}

async function toggleAllDetails() {
  openAll.value = !openAll.value
  await nextTick()
  document.querySelectorAll<HTMLDetailsElement>('.ops-item__details').forEach((element) => {
    element.open = openAll.value
  })
}
</script>

<template>
  <div class="ops-page">
    <section class="page-hero page-hero--ops">
      <div class="container page-hero__grid ops-hero__grid">
        <div>
          <p class="eyebrow"><span class="eyebrow__dot" /> OPS RUNBOOK / 上线运维</p>
          <h1>把系统送上线，<br /><em>再让它扛得住</em></h1>
          <p class="page-hero__lede">
            从域名解析、HTTPS、网络和防火墙，到发布、监控、安全与容灾。12 层、{{ opsItemCount }}
            项检查，每一项都写清：不做会怎样、具体怎么做、怎么证明已经做到。
          </p>
          <div class="page-hero__actions">
            <a class="btn btn--primary" href="#layer-dns">
              从 DNS 开始 <span aria-hidden="true">↓</span>
            </a>
            <a class="btn btn--outline" href="#path">先看上线顺序</a>
          </div>
          <p class="page-hero__meta">
            {{ opsLayers.length }} 层 · {{ opsItemCount }} 项 · 每项都有验收标准 · 进度只保存在本机
          </p>
        </div>

        <aside class="ops-hero__panel" aria-labelledby="ops-progress-title">
          <div class="ops-hero__ring">
            <ProgressRing :value="progress.ops.percent" :size="116" />
            <div>
              <span class="eyebrow">OPS READY</span>
              <strong id="ops-progress-title">{{ progress.ops.percent }}%</strong>
              <p>{{ progress.ops.completed }} / {{ progress.ops.total }} 项已确认</p>
            </div>
          </div>
          <div class="ops-hero__next">
            <span class="eyebrow">NEXT / 下一层</span>
            <strong>{{ nextLayer?.title ?? '全部确认' }}</strong>
            <p>{{ nextLayer?.subtitle }}</p>
            <a v-if="nextLayer" class="text-link" :href="`#${nextLayer.id}`">继续这一层 →</a>
          </div>
          <p class="ops-hero__note">
            不要一次勾完。先按顺序把每一层的“为什么”读一遍，再去处理你的真实环境。
          </p>
        </aside>
      </div>
    </section>

    <section id="path" class="section section--anchor ops-path-section">
      <div class="container">
        <header class="section-head section-head--split">
          <div>
            <p class="eyebrow">THE PATH / 上线顺序</p>
            <h2>一个请求从公网进来，先经过谁</h2>
          </div>
          <p>
            顺序不是绝对的，但依赖关系是：没有域名就没有证书，没有网络边界就谈不上防火墙。先把入口打通，再逐层往里收。
          </p>
        </header>

        <ol class="ops-path">
          <li v-for="layer in opsLayers" :key="layer.id">
            <a :href="`#${layer.id}`">
              <span class="ops-path__number">{{ layer.number }}</span>
              <span class="ops-path__copy">
                <strong>{{ layer.title }}</strong>
                <small>{{ layer.subtitle }}</small>
              </span>
              <span class="ops-path__count">
                {{ layerStats(layer).completed }} / {{ layer.items.length }}
              </span>
              <span class="ops-path__bar" aria-hidden="true">
                <i :style="{ width: `${layerStats(layer).percent}%` }" />
              </span>
            </a>
          </li>
        </ol>
      </div>
    </section>

    <section class="section section--muted ops-principles-section">
      <div class="container">
        <header class="section-head">
          <div>
            <p class="eyebrow">THREE RULES / 三条底线</p>
            <h2>记不住清单时，先记住这三句</h2>
          </div>
          <p>所有具体项都可以按这三条推导出来；反过来说，违反其中任何一条，清单勾满也不代表安全。</p>
        </header>
        <div class="ops-principles">
          <article>
            <span>01</span>
            <h3>默认拒绝</h3>
            <p>网络、权限、出站、管理入口都先关掉，再按需要开。不要用“先全开，回头再收”上线。</p>
          </article>
          <article>
            <span>02</span>
            <h3>最小权限</h3>
            <p>应用、数据库、人员、CI 都只拿完成当前任务所需的最小权限，并且能随时收回。</p>
          </article>
          <article>
            <span>03</span>
            <h3>能回滚</h3>
            <p>每次变更前先问：镜像、配置、数据库、DNS 分别怎么退回去？没有答案就不要发。</p>
          </article>
        </div>
      </div>
    </section>

    <section class="ops-layers">
      <div class="container ops-toolbar">
        <div>
          <span class="eyebrow">CHECKLIST / 可勾选清单</span>
          <p>勾选表示“已经在当前环境确认”，不是“读过了”。每项展开后都有做法和验收标准。</p>
        </div>
        <div class="ops-toolbar__actions">
          <label class="ops-switch">
            <input v-model="hideDone" type="checkbox" />
            <span>只看未完成</span>
            <small>{{ visibleTotal }} 项</small>
          </label>
          <button class="btn btn--ghost btn--small" type="button" @click="toggleAllDetails">
            {{ openAll ? '收起全部做法' : '展开全部做法' }}
          </button>
        </div>
      </div>

      <section
        v-for="layer in opsLayers"
        :id="layer.id"
        :key="layer.id"
        class="ops-layer"
        :class="{ 'is-complete': layerStats(layer).percent === 100 }"
      >
        <div class="container ops-layer__inner">
          <aside class="ops-layer__aside">
            <span class="ops-layer__number">{{ layer.number }}</span>
            <span class="eyebrow">LAYER {{ layer.number }}</span>
            <h2>{{ layer.title }}</h2>
            <p class="ops-layer__subtitle">{{ layer.subtitle }}</p>

            <div class="ops-layer__meter">
              <div>
                <strong>{{ layerStats(layer).completed }} / {{ layer.items.length }}</strong>
                <span>{{ layerStats(layer).percent === 100 ? '本层已确认' : `还差 ${layer.items.length - layerStats(layer).completed} 项` }}</span>
              </div>
              <div
                class="ops-layer__bar"
                role="progressbar"
                :aria-valuenow="layerStats(layer).percent"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-label="`${layer.title}完成度`"
              >
                <i :style="{ width: `${layerStats(layer).percent}%` }" />
              </div>
              <button
                v-if="layerStats(layer).completed > 0"
                class="ops-layer__reset"
                type="button"
                @click="resetLayer(layer)"
              >
                重置本层
              </button>
            </div>

            <div class="ops-layer__failure">
              <span>这一层缺位时</span>
              <p>{{ layer.failure }}</p>
            </div>
          </aside>

          <div class="ops-layer__main">
            <p class="ops-layer__summary">{{ layer.summary }}</p>

            <p v-if="hideDone && visibleItems(layer).length === 0" class="ops-layer__empty">
              这一层已经全部确认。取消“只看未完成”可以回看做法和验收标准。
            </p>

            <ol v-else class="ops-list">
              <li
                v-for="{ item, index } in visibleItems(layer)"
                :key="item.id"
                class="ops-item"
                :class="{ 'is-done': isDone(layer.id, index) }"
              >
                <div class="ops-item__check">
                  <input
                    :id="`ops-${layer.id}-${item.id}`"
                    type="checkbox"
                    :checked="isDone(layer.id, index)"
                    @change="progress.toggleOps(layer.id, index)"
                  />
                </div>
                <div class="ops-item__body">
                  <div class="ops-item__head">
                    <label :for="`ops-${layer.id}-${item.id}`" class="ops-item__title">
                      {{ item.title }}
                    </label>
                    <span class="ops-item__level" :class="`ops-item__level--${item.level}`">
                      {{ item.level }}
                    </span>
                  </div>
                  <p class="ops-item__why"><span>为什么</span>{{ item.why }}</p>
                  <details class="ops-item__details" :open="openAll">
                    <summary>怎么做 · 怎么验收</summary>
                    <dl class="ops-item__grid">
                      <div>
                        <dt>怎么做</dt>
                        <dd>{{ item.how }}</dd>
                      </div>
                      <div>
                        <dt>怎么验收</dt>
                        <dd>{{ item.accept }}</dd>
                      </div>
                    </dl>
                  </details>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>
    </section>

    <section class="ops-final">
      <div class="container ops-final__inner">
        <div>
          <p class="eyebrow eyebrow--light">AFTER THE CHECKLIST / 下一步</p>
          <h2>清单是地图，<br />演练才是路。</h2>
          <p>
            把这份清单接进你的发布流程：每次上线前挑出受影响层，逐项确认；每季度做一次恢复和回滚演练。
            需要先跑通本地服务，去实操手册。
          </p>
        </div>
        <div class="ops-final__actions">
          <RouterLink class="btn btn--light" to="/handbook">打开实操手册 <span aria-hidden="true">→</span></RouterLink>
          <RouterLink class="btn btn--ghost" to="/learn/deploy">复习部署课程</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
