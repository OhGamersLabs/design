<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'

const DiscStreetReader = defineAsyncComponent(() => import('./DiscStreetReader.vue'))
const expanded = ref(false)
const chapters = ['disc-streets', 'starport-walkways', 'starport-transit', 'starport-botany', 'starport-sky']
function inBook(id: string) {
  return chapters.includes(id) || /^(?:street|area|lane|transit|garden|flora|visit)-/.test(id)
}

// Section IDs are mounted on demand. The individual panels restore their own saved selections.
function reveal() {
  const id = location.hash.slice(1)
  if (!inBook(id)) return
  expanded.value = true
  if (chapters.includes(id)) document.getElementById(id)?.scrollIntoView()
}
function toggle() {
  expanded.value = !expanded.value
  if (!expanded.value && inBook(location.hash.slice(1))) {
    history.replaceState(history.state, '', '#disc-life')
  }
}
onMounted(() => {
  reveal()
  window.addEventListener('hashchange', reveal)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', reveal))
</script>

<template>
  <section id="disc-life" class="disc-life">
    <button type="button" :aria-expanded="expanded" aria-controls="disc-street-panels" @click="toggle">
      <span>十三区街景与步行图</span><span>{{ expanded ? '收起' : '展开' }}</span>
    </button>
    <p>圆盘时期的街巷、换乘、花木与星空</p>
    <div id="disc-street-panels">
      <DiscStreetReader v-if="expanded" @vue:mounted="reveal" />
    </div>
  </section>
</template>

<style scoped>
.disc-life { margin: 18px 0; padding: 16px 0; border-block: 1px solid var(--vp-c-divider); }
.disc-life > button { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 12px; text-align: left; color: var(--vp-c-text-1); font-size: 17px; font-weight: 650; }
.disc-life > button span:last-child { color: var(--vp-c-brand-1); font-size: 14px; flex: none; }
.disc-life > p { margin: 4px 0 0; font-size: 14px; color: var(--vp-c-text-2); }
</style>
