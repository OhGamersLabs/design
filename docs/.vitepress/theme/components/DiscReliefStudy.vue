<script setup lang="ts">
import { withBase } from 'vitepress'
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { data as city } from '../../data/white-tower-relief.data.mjs'
import WhiteTowerAtlas from './WhiteTowerAtlas.vue'
import WorldImage from './WorldImage.vue'

const expanded = ref(false)
const plan = ref('lower')
const plates = [city.relief.hero, ...city.relief.trails]
const pages = new Set([
  'starport-relief', 'disc-plan', 'wt-plan-lower', 'wt-plan-upper', 'starport-section', 'starport-crossing', 'starport-trails',
  'starport-survey', ...city.relief.trails.map(t => 'trail-' + t.key),
])
async function followPage() {
  const page = window.location.hash.slice(1)
  if (!pages.has(page)) return
  if (page.startsWith('wt-plan-')) plan.value = page.slice(8)
  expanded.value = true
  await nextTick()
  document.getElementById(page)?.scrollIntoView()
}
function toggle() {
  expanded.value = !expanded.value
  if (!expanded.value && pages.has(location.hash.slice(1))) {
    history.replaceState(history.state, '', '#disc-relief')
  }
}
onMounted(() => {
  followPage()
  window.addEventListener('hashchange', followPage)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', followPage))
</script>

<template>
  <section id="disc-relief" class="disc-relief" aria-labelledby="relief-title">
    <h2 id="relief-title">五公里双层城手稿存档</h2>
    <p>上盘西接山脊，下城沿峡湾伸向东海湾。这里的地形、步道与入口参数只适用于这版双层城。现行山城请看<a :href="withBase('/world/starport#starport-plan')">塔庭与五片街坊</a>。</p>
    <p><a :href="withBase('/catalog/world/wt-relief-notes.md')" download>下载步道测量手稿 ↓</a></p>
    <button type="button" aria-controls="relief-pages" :aria-expanded="expanded" @click="toggle">
      {{ expanded ? '收起山海手稿' : '展开总图、纵剖与四条步道' }}
    </button>
    <div id="relief-pages">
      <WhiteTowerAtlas v-if="expanded" v-model:plan="plan" />
      <div v-else class="disc-plates">
        <WorldImage v-for="plate in plates" :key="plate.id" :id="plate.id"
          :assets="city.assets" :caption="'title' in plate ? plate.title : plate.caption" use-thumb group="disc-relief-plates" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.disc-relief { margin-top: 44px; padding-top: 20px; border-top: 1px solid var(--vp-c-divider); scroll-margin-top: 92px; }
.disc-relief > p { margin-block: 10px 16px; color: var(--vp-c-text-2); }
.disc-relief > button { border: 1px solid var(--vp-c-divider); border-radius: 8px; padding: 8px 16px; color: var(--vp-c-brand-1); font-weight: 600; }
.disc-relief { container-type: inline-size; }
.disc-plates { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; margin-top: 14px; }
.disc-relief .disc-plates > :deep(.release-image) { margin: 0; min-width: 0; }
@container (max-width: 919px) {
  .disc-plates { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .disc-plates > :deep(figure:first-child) { grid-column: 1 / -1; }
}
@container (max-width: 420px) {
  .disc-plates { grid-template-columns: 1fr; }
}
</style>
