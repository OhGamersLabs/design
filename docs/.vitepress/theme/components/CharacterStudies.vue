<script setup lang="ts">
import { withBase } from 'vitepress'
import { data } from '../../data/site.data.mjs'
import studies from '../../data/character-studies.json'
import AssetImage from './AssetImage.vue'

const people = Object.entries(studies).map(([id, groups]) => ({
  id, groups, name: data.characters[id].name,
  count: groups.reduce((sum, group) => sum + group.assets.length, 0),
}))
</script>

<template>
  <nav aria-label="按角色查阅往期图稿" class="study-index">
    <a v-for="person in people" :key="person.id" :href="'#' + person.id">{{ person.name }} <span>{{ person.count }}</span></a>
  </nav>
  <section v-for="person in people" :id="person.id" :key="person.id" class="study">
    <header>
      <h2>{{ person.name }}</h2>
      <a :href="withBase('/characters/' + person.id + '/')">现行角色页 ↗</a>
    </header>
    <article v-for="(group, index) in person.groups" :key="group.title">
      <div>
        <h3>{{ group.title }}</h3>
        <p>{{ group.note }}</p>
        <a :href="withBase(group.current)">{{ group.link }} →</a>
      </div>
      <div class="study-plates">
        <AssetImage v-for="slug in group.assets" :id="slug" :key="slug" :character="person.id"
          :group="'archive-' + person.id + '-' + index" use-thumb />
      </div>
    </article>
    <aside v-if="person.id === 'bonnie'" id="bonnie-measurements">
      <h3>邦妮的测量记录 · 2026 年 11 月</h3>
      <p>身体与服装的取点对应 2352 × 3520 原图。武器记录对应早期的皮挂片方案，无法套用到带硬鞘的现行装备。</p>
      <div class="study-files">
        <a :href="withBase('/catalog/bonnie/measurements-archive.json')" download>下载往期测量记录（JSON）</a>
        <a :href="withBase('/characters/bonnie/dimensions#garment-dimensions')">查看现行标尺 →</a>
      </div>
    </aside>
  </section>
</template>

<style scoped>
.study-index, header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 10px 24px; }
.study-index a { padding: 8px 0; border-bottom: 1px solid var(--bunny-rule-strong); font-size: 15px; }
.study-index span { color: var(--bunny-ink-2); font: 12px ui-monospace, monospace; }
.study { margin-top: 48px; border-top: 2px solid var(--bunny-ink); }
header { justify-content: space-between; padding: 20px 0; }
h2 { font: 700 clamp(23px, 3vw, 32px)/1.4 var(--artbook-serif); }
h3 { font-size: 17px; line-height: 1.5; }
.study p { max-width: 45em; margin: 10px 0; color: var(--bunny-ink-2); font-size: 14px; line-height: 1.8; }
.study a { color: var(--vp-c-brand-1); font-size: 14px; }
a:hover { text-decoration: underline; }
article { display: grid; grid-template-columns: minmax(200px, 1fr) 3fr; gap: 24px; border-top: 1px solid var(--vp-c-divider); padding: 24px 0; }
/* VitePress subtracts the anchor's own padding when positioning the reader. */
aside { padding: 0 20px 20px; background: var(--vp-c-bg-soft); }
aside h3 { padding-top: 20px; }
.study-files { display: flex; flex-wrap: wrap; gap: 10px 24px; }
.study-plates { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 16px; min-width: 0; }
.study-plates :deep(figure) { margin: 0; }
.study-plates :deep(.release-image__trigger img) { width: 100%; height: clamp(210px, 23vw, 310px); object-fit: contain; }
@media (max-width: 760px) {
  article { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .study-plates { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .study-plates :deep(figure:only-child) { grid-column: 1 / -1; }
  .study-plates :deep(.release-image__trigger img) { height: min(56vw, 260px); }
}
</style>
