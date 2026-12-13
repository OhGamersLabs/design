<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import WorldStreetAtlas from './WorldStreetAtlas.vue'
import WorldWalkways from './WorldWalkways.vue'
import WorldTransit from './WorldTransit.vue'
import WorldBotany from './WorldBotany.vue'
import WorldSky from './WorldSky.vue'

const shelf = ref<HTMLDetailsElement>()
function reveal() {
  const anchor = location.hash.slice(1)
  const target = document.getElementById(anchor)
  const book = shelf.value
  if (!book) return
  // Lane and transfer URLs also encode the selected route and tab.
  if (target && book.contains(target)) {
    book.open = true
    if (anchor.startsWith('starport-') || anchor === 'disc-streets') target.scrollIntoView()
  } else if (/^(?:street|area|lane|transit|garden|flora|visit)-/.test(anchor)) {
    book.open = true
  }
}
onMounted(() => {
  reveal()
  window.addEventListener('hashchange', reveal)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', reveal))
</script>

<template>
  <details id="disc-street-guide" ref="shelf" class="street-guide">
    <summary>街景、步行与换乘 <span>圆盘时期的十三区</span></summary>
    <p>这些图记录早期方案里的白塔中枢和上下十二街区。图中的区号、站点和步行范围只适用于这版圆盘城。查现行路线请看<a href="#starport-plan">山城平面图</a>。</p>
    <nav aria-label="圆盘城街区读图">
      <a href="#disc-streets">十三区街景</a>
      <a href="#starport-walkways">步行范围</a>
      <a href="#starport-transit">交通换乘</a>
      <a href="#starport-botany">花木志</a>
      <a href="#starport-sky">五时与星空</a>
    </nav>
    <WorldStreetAtlas />
    <WorldWalkways />
    <WorldTransit />
    <WorldBotany />
    <WorldSky />
  </details>
</template>

<style scoped>
.street-guide { margin: 18px 0; padding: 16px 0; border-block: 1px solid var(--vp-c-divider); }
.street-guide > summary { cursor: pointer; color: var(--vp-c-text-1); font-weight: 650; line-height: 1.8; }
.street-guide > summary span { margin-left: 10px; color: var(--vp-c-text-2); font-weight: 400; font-size: 13px; }
.street-guide > p { color: var(--vp-c-text-2); }
.street-guide > nav { margin-bottom: 30px; }
</style>
