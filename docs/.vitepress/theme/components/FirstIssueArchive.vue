<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as story } from '../../data/story.data.mjs'
import { data as site } from '../../data/site.data.mjs'
import { data as world } from '../../data/world.data.mjs'
import StoryImage from './StoryImage.vue'

const episode = computed(() => story.episodesById.ep01)

const allCharactersById = computed(() => ({
  ...Object.fromEntries(site.roster.map((entry) => [entry.id, entry])),
  ...Object.fromEntries(site.majorCast.map((entry) => [entry.id, entry])),
}))

const npcsById = computed(() =>
  Object.fromEntries((world.storyCast?.standardCards ?? []).map((card) => [card.id, card])),
)

type ReaderMode = 'spread' | 'scroll'
const readerMode = ref<ReaderMode>('spread')
const currentSpreadIndex = ref(0)

/** Group pages into L->R spreads: cover P01 solo or paired cleanly so wide spreads stand alone. */
const spreads = computed(() => {
  const list: Array<{ index: number; actId: string; label: string; items: typeof episode.value.pages }> = []
  const pages = episode.value.pages
  let i = 0
  while (i < pages.length) {
    const first = pages[i]
    if (first.spread) {
      list.push({ index: list.length, actId: first.actId, label: first.pageLabel, items: [first] })
      i += 1
    } else if (i + 1 < pages.length && !pages[i + 1].spread && pages[i + 1].actId === first.actId) {
      const second = pages[i + 1]
      list.push({
        index: list.length,
        actId: first.actId,
        label: `${first.pageLabel} · ${second.pageLabel}`,
        items: [first, second],
      })
      i += 2
    } else {
      list.push({ index: list.length, actId: first.actId, label: first.pageLabel, items: [first] })
      i += 1
    }
  }
  return list
})

const activeSpread = computed(() => spreads.value[currentSpreadIndex.value] ?? spreads.value[0])
const activeActId = computed(() => activeSpread.value?.actId ?? episode.value.acts[0]?.id ?? '')

function stepSpread(delta: number) {
  const next = Math.max(0, Math.min(spreads.value.length - 1, currentSpreadIndex.value + delta))
  currentSpreadIndex.value = next
}

function jumpToAct(actId: string) {
  if (readerMode.value === 'scroll') {
    currentSpreadIndex.value = spreads.value.findIndex(sp => sp.actId === actId)
    document.getElementById(`story-act-${actId}`)?.scrollIntoView({ block: 'start' })
    return
  }
  const idx = spreads.value.findIndex((sp) => sp.items.some((item) => item.actId === actId))
  if (idx >= 0) currentSpreadIndex.value = idx
}

function onKeydown(event: KeyboardEvent) {
  if (readerMode.value !== 'spread') return
  if (document.querySelector('dialog[open]')) return
  const target = event.target as HTMLElement | null
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    stepSpread(1)
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    stepSpread(-1)
  }
}

async function openActBookmark() {
  const act = episode.value.acts.find(item => location.hash === '#story-act-' + item.id)
  if (!act) return
  readerMode.value = 'scroll'
  await nextTick()
  requestAnimationFrame(() => jumpToAct(act.id))
}
onMounted(() => {
  openActBookmark()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('hashchange', openActBookmark)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('hashchange', openActBookmark)
})
</script>

<template>
  <div class="story-page story-page--episode">
    <div class="bunny-page__body">
      <header class="story-reader-head">
        <div>
          <p class="story-reader-crumb">{{ episode.number }} · {{ episode.updated }} · 归档刊本</p>
          <p class="story-reader-meta">{{ episode.pageCountLabel }} · {{ episode.readingDirection }} · 支持键盘左右键翻页与点击放大原图</p>
        </div>
        <div class="story-mode-toggle" role="group" aria-label="阅读模式切换">
          <button
            type="button"
            :aria-pressed="readerMode === 'spread'"
            :class="{ 'is-active': readerMode === 'spread' }"
            @click="readerMode = 'spread'"
          >画册跨页模式</button>
          <button
            type="button"
            :aria-pressed="readerMode === 'scroll'"
            :class="{ 'is-active': readerMode === 'scroll' }"
            @click="readerMode = 'scroll'"
          >竖屏条漫模式</button>
        </div>
      </header>

      <nav class="story-act-bar" aria-label="分幕快速跳转">
        <button
          v-for="act in episode.acts"
          :key="act.id"
          type="button"
          class="story-act-btn"
          :class="{ 'is-active': activeActId === act.id }"
          @click="jumpToAct(act.id)"
        >
          <small>{{ act.code }} · {{ act.range }}</small>
          <b>{{ act.title }}</b>
        </button>
      </nav>

      <!-- Spread Mode Stage -->
      <section class="story-spread-stage" :hidden="readerMode !== 'spread'" aria-label="画册跨页阅读台">
        <div class="story-spread-toolbar">
          <button type="button" class="story-step-btn" :disabled="currentSpreadIndex === 0" @click="stepSpread(-1)">
            ← 上一跨页
          </button>
          <div class="story-spread-indicator">
            <b>{{ activeSpread?.label }}</b>
            <span>跨页 {{ currentSpreadIndex + 1 }} / {{ spreads.length }}</span>
          </div>
          <button type="button" class="story-step-btn" :disabled="currentSpreadIndex >= spreads.length - 1" @click="stepSpread(1)">
            下一跨页 →
          </button>
        </div>

        <div
          v-for="sp in spreads"
          :key="sp.index"
          class="story-book-frame"
          :class="sp.items.length === 1 && sp.items[0].spread ? 'story-book-frame--wide' : (sp.items.length === 2 ? 'story-book-frame--pair' : 'story-book-frame--single')"
          :hidden="sp.index !== currentSpreadIndex"
        >
          <div v-for="item in sp.items" :key="item.asset" class="story-book-sheet">
            <StoryImage :id="item.asset" group="ep01-spread" />
          </div>
        </div>

        <div class="story-spread-toolbar story-spread-toolbar--bottom">
          <button type="button" class="story-step-btn" :disabled="currentSpreadIndex === 0" @click="stepSpread(-1)">
            ← 上一跨页
          </button>
          <div class="story-page-dots" role="group" aria-label="跨页进度">
            <button
              v-for="sp in spreads"
              :key="sp.index"
              type="button"
              class="story-page-dot"
              :class="{ 'is-active': sp.index === currentSpreadIndex, 'is-wide': sp.items[0]?.spread }"
              :title="sp.label"
              :aria-pressed="sp.index === currentSpreadIndex"
              @click="currentSpreadIndex = sp.index"
            >{{ sp.label }}</button>
          </div>
          <button type="button" class="story-step-btn" :disabled="currentSpreadIndex >= spreads.length - 1" @click="stepSpread(1)">
            下一跨页 →
          </button>
        </div>
      </section>

      <!-- Vertical Webtoon / Scroll Mode Stage -->
      <section class="story-scroll-stage" :hidden="readerMode !== 'scroll'" aria-label="竖屏条漫连续阅读">
        <div
          v-for="item in episode.pages"
          :id="episode.pages.findIndex((p) => p.actId === item.actId) === episode.pages.indexOf(item) ? `story-act-${item.actId}` : undefined"
          :key="item.asset"
          class="story-scroll-sheet"
          :class="{ 'story-scroll-sheet--wide': item.spread }"
        >
          <div class="story-scroll-sheet__bar">
            <b>{{ item.pageLabel }}</b>
            <span>{{ item.title }}</span>
          </div>
          <StoryImage :id="item.asset" group="ep01-scroll" />
        </div>
      </section>

      <p class="first-print">
        这里展示增订本。早期的 34 页初刊可在
        <a href="https://github.com/OhGamersLabs/design/tree/0710887bd4f6311351bd39ffd025492ea9a7e1fa/docs/public/characters/story" target="_blank" rel="noopener">初刊图稿目录 ↗</a> 中按页码查阅。
      </p>

      <!-- Linked Episode Cast & Lore Footer -->
      <section class="roster-section story-cast-footer" aria-labelledby="ep-cast-heading">
        <div class="roster-section__header">
          <div>
            <p class="roster-section__label">本话登场档案联动</p>
            <h2 id="ep-cast-heading" class="roster-section__title">本刊出场人物 · 对照现行图卡</h2>
            <p class="roster-section__intro">以下链接通往现行设定，人物的初次出场与经历可能已有调整。</p>
          </div>
          <a class="roster-section__more" :href="withBase('/world/cast')">查看完整剧情角色图鉴 <span aria-hidden="true">↗</span></a>
        </div>
        <div class="npc-roster-grid">
          <a
            v-for="cid in episode.featuredCharacters"
            :key="cid"
            class="npc-roster-card npc-roster-card--major"
            :href="withBase(allCharactersById[cid].home)"
            :data-npc-id="cid"
            :data-asset-id="allCharactersById[cid].portrait.asset"
          >
            <div class="npc-roster-card__picture">
              <img
                :src="withBase(allCharactersById[cid].portrait.path)"
                :width="allCharactersById[cid].portrait.width"
                :height="allCharactersById[cid].portrait.height"
                alt=""
                loading="lazy"
                decoding="async"
              >
              <span class="npc-roster-card__badge npc-roster-card__badge--major">重点角色 · 全衣层拆解</span>
            </div>
            <div class="npc-roster-card__copy">
              <div class="npc-roster-card__head">
                <h3 class="npc-roster-card__name">{{ allCharactersById[cid].name }}</h3>
                <span class="npc-roster-card__en">{{ world.characters[cid]?.enName }}</span>
              </div>
              <p class="npc-roster-card__faction">{{ allCharactersById[cid].role }}</p>
              <p class="npc-roster-card__summary">{{ world.characters[cid]?.tagline }}</p>
            </div>
          </a>
          <a
            v-for="nid in episode.featuredNpcs"
            :key="nid"
            class="npc-roster-card"
            :href="withBase(`/world/cast#${nid}`)"
            :data-npc-id="nid"
            :data-asset-id="npcsById[nid]?.portrait?.asset"
          >
            <div v-if="npcsById[nid]?.portrait" class="npc-roster-card__picture">
              <img
                :src="withBase(npcsById[nid].portrait.path)"
                :width="npcsById[nid].portrait.width"
                :height="npcsById[nid].portrait.height"
                alt=""
                loading="lazy"
                decoding="async"
              >
              <span class="npc-roster-card__badge">第 01 话登场</span>
            </div>
            <div class="npc-roster-card__copy">
              <div class="npc-roster-card__head">
                <h3 class="npc-roster-card__name">{{ npcsById[nid]?.name }}</h3>
                <span class="npc-roster-card__en">{{ npcsById[nid]?.enName }}</span>
              </div>
              <p class="npc-roster-card__faction">{{ npcsById[nid]?.faction }}</p>
              <p class="npc-roster-card__summary">{{ npcsById[nid]?.tagline }}</p>
            </div>
          </a>
        </div>
      </section>

    </div>
  </div>
</template>

<style scoped>
.first-print { margin-top: 22px; font-size: 14px; color: var(--vp-c-text-2); }
.first-print a { color: var(--vp-c-brand-1); }
.story-page [hidden] { display: none !important; }
@media (max-width: 640px) {
  .story-spread-stage { padding: 12px 8px; }
  .story-spread-toolbar { gap: 5px; }
  .story-step-btn { padding: 10px 8px; font-size: 13px; }
  .story-spread-indicator b { font-size: 14px; }
  .story-spread-toolbar--bottom { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .story-page-dots { grid-column: 1 / -1; grid-row: 2; }
  .story-page-dot { min-height: 36px; }
}
</style>
