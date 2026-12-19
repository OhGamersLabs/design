<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { editions, editionById, findEditions } from '../editions.mjs'

const { page } = useData()
const id = computed(() => page.value.relativePath.slice('history/'.length, -3))
const entry = computed(() => editionById[id.value])
const sections = ['全部', ...new Set(editions.map(item => item.section))]
const section = ref('全部')
const query = ref('')
const visible = computed(() => findEditions(section.value, query.value))
</script>

<template>
  <main data-page-content class="history" :data-edition="id">
    <template v-if="entry">
      <div class="history-bar">
        <a :href="withBase('/history/')">← 往期档案</a>
        <strong>已归档 · {{ entry.edition }}</strong>
        <a :href="withBase(entry.current)">查看现行{{ entry.currentTitle }} ↗</a>
      </div>
      <header class="history-lead">
        <span class="eyebrow">归档于 <time :datetime="entry.archivedOn">{{ entry.archivedOn }}</time></span>
        <h1>{{ entry.title }}</h1>
        <p>{{ entry.summary }}</p>
      </header>
      <Content :key="id" />
      <nav class="history-end" aria-label="离开档案">
        <a :href="withBase('/history/')">← 全部往期档案</a>
        <a v-if="entry.source" :href="'https://github.com/OhGamersLabs/design/' + (entry.source.endsWith('.vue') ? 'blob/' : 'tree/') + entry.source" target="_blank" rel="noopener">查看归档时的源资料 ↗</a>
        <a :href="withBase(entry.current)">现行{{ entry.currentTitle }} →</a>
      </nav>
    </template>
    <template v-else>
      <header class="history-lead">
        <span class="eyebrow">OHGAMERS　/　ARCHIVE</span>
        <h1>往期档案</h1>
        <p>这里收录早期的图稿、原型和故事。每份档案都可以回到相应的现行资料。</p>
      </header>
      <div class="archive-tools">
        <div role="group" aria-label="按主题筛选档案" class="filters">
          <button v-for="name in sections" :key="name" type="button"
                  :aria-pressed="name === section" @click="section = name">{{ name }}</button>
        </div>
        <label class="finder">
          <input v-model="query" type="search" aria-label="查找往期档案" placeholder="在档案中查找刊名、地点或图稿">
          <output aria-live="polite">{{ visible.length }} 份</output>
        </label>
      </div>
      <p v-if="!visible.length" class="empty">
        这一类里没有符合的档案。
        <button type="button" @click="section = '全部'; query = ''">查看全部</button>
      </p>
      <div class="shelves">
        <article v-for="item in visible" :key="item.id">
          <a class="record" :href="withBase(item.path)">
            <figure class="release-image cover" :data-asset-id="item.cover.split('/').pop()?.split('.')[0]">
              <img :src="withBase(item.cover)" alt="" loading="lazy">
            </figure>
            <div class="record-line">
              <span class="eyebrow">{{ item.section }}　/　{{ item.edition }}</span>
              <time :datetime="item.archivedOn">{{ item.archivedOn }} 归档</time>
            </div>
            <h2>{{ item.title }} <span aria-hidden="true">↗</span></h2>
            <p>{{ item.summary }}</p>
          </a>
          <a class="replacement" :href="withBase(item.current)">现行{{ item.currentTitle }} →</a>
        </article>
      </div>
    </template>
  </main>
</template>

<style scoped>
.history { width: min(100% - 2 * var(--bunny-pad), 1280px); margin: 0 auto; padding: 24px 0 80px; }
.history-bar, .history-end { display: flex; align-items: center; gap: 12px; justify-content: space-between; font-size: 14px; line-height: 1.55; }
.history-bar { position: sticky; top: var(--vp-nav-height); z-index: 20; background: #282e34; color: #fffaf0; padding: 12px 20px; }
.history-bar strong { color: #ffcb87; }
.history-bar a:hover, .history-end a:hover, .replacement:hover { text-decoration: underline; text-underline-offset: 4px; }
.history-end { border-top: 1px solid var(--vp-c-divider); padding-top: 24px; margin-top: 60px; }
.history-lead { padding-block: clamp(24px, 4vw, 56px); }
.history-lead h1 { font: 800 clamp(30px, 4.5vw, 56px)/1.35 var(--artbook-serif); letter-spacing: -.03em; margin: 6px 0 12px; }
.eyebrow { display: block; color: #90532a; font: 600 12px/1.6 var(--vp-font-family-base); letter-spacing: .1em; }
.history-lead p, .record p { max-width: 46em; line-height: 1.8; color: var(--vp-c-text-2); }
/* Both named anchors and panels restored by the reader need to clear the archive bar. */
.history[data-edition] { --history-scroll-offset: calc(var(--vp-nav-height) + 72px); }
.history[data-edition] :deep([id]) { scroll-margin-top: var(--history-scroll-offset); }
.archive-tools, .record-line, .finder { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.archive-tools { gap: 16px; padding-bottom: 18px; border-bottom: 1px solid var(--vp-c-divider); }
.record-line time, .finder output { color: var(--bunny-ink-2); font-size: 12px; font-variant-numeric: tabular-nums; }
.finder { width: min(100%, 340px); min-height: 44px; background: var(--bunny-paper); border: 1px solid var(--bunny-rule-strong); padding-inline: 12px; }
.finder:focus-within { outline: 2px solid var(--vp-c-brand-1); }
.finder input { flex: 1; font-size: 14px; min-width: 0; height: 42px; }
.empty { margin: 32px 0; }
.empty button { color: var(--vp-c-brand-1); text-decoration: underline; }
.filters { display: flex; gap: 4px; flex-wrap: wrap; }
.filters button { font-size: 14px; padding: 8px 18px; }
.filters button:hover { background: var(--vp-c-bg-soft); }
.filters button[aria-pressed=true] { color: white; background: var(--bunny-ink); }
.shelves { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px 28px; margin-top: 28px; }
.shelves article { display: flex; flex-direction: column; border-bottom: 1px solid var(--vp-c-divider); padding-bottom: 22px; }
.record { flex: 1; }
.record .cover { margin: 0 0 20px; padding: 0; border: 0; overflow: hidden; background: var(--bunny-bone); }
.cover img { width: 100%; aspect-ratio: 2; object-fit: cover; object-position: 50% 36%; }
.record h2 { display: flex; justify-content: space-between; font: 700 24px/1.4 var(--artbook-serif); margin-block: 8px 12px; }
.record p, .replacement { font-size: 14px; }
.record:hover h2, .replacement { color: var(--vp-c-brand-1); }
.replacement { font-weight: 600; margin-top: 18px; align-self: flex-start; }
@media (max-width: 920px) { .shelves { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .shelves { grid-template-columns: 1fr; }
  .filters button { padding: 8px 10px; }
  .finder { width: 100%; }
  .finder input { font-size: 16px; }
  .history-bar { flex-wrap: wrap; gap: 2px 8px; padding: 9px 12px; font-size: 12px; }
  .history-bar strong { order: -1; width: 100%; font-size: 11px; }
  .history-bar a { display: flex; align-items: center; min-height: 30px; }
  .history-end { font-size: 12px; flex-wrap: wrap; }
  .history[data-edition] { --history-scroll-offset: calc(var(--vp-nav-height) + 90px); }
}
</style>
