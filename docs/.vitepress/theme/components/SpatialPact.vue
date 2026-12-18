<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import WorldImage from './WorldImage.vue'

const states = [
  { name: '抛币前', atA: '罗伊', atB: '邦妮', line: '······', text: '罗伊站在岔路口。邦妮在城里另一处，两人已建立连接。' },
  { name: '正面 · 唤入', atA: '罗伊、邦妮', atB: '空', line: '⟵', text: '正面朝上，邦妮出现在硬币旁。罗伊留在原地。' },
  { name: '反面 · 换位', atA: '邦妮', atB: '罗伊', line: '⇄', text: '反面朝上，两人交换位置。邦妮到了岔路口，罗伊出现在邦妮原先的落脚点。' },
]
const index = ref(0)
const current = computed(() => states[index.value])
</script>

<template>
  <section class="pact" aria-label="抛币演示">
    <div class="diagram">
      <span>空间连接　/　地表阶段</span>
      <div class="anchors" aria-hidden="true">
        <div><small>A　岔路口</small>{{ current.atA }}</div>
        <b>{{ current.line }}</b>
        <div><small>B　城中另一处</small>{{ current.atB }}</div>
      </div>
      <div class="switch" role="group" aria-label="选择硬币朝向">
        <button v-for="(state, i) in states" :key="state.name" type="button"
                :aria-pressed="index === i" @click="index = i">{{ state.name }}</button>
      </div>
      <p aria-live="polite">{{ current.text }}</p>
      <a :href="withBase('/world/starport#wt-prop-mother-core-bracelets-latest')">查看双生腕环与舰桥快拆卡扣 ↗</a>
    </div>
    <WorldImage id="wt-prop-mother-core-bracelets-latest" caption="从纪念币到双生腕环" group="world-relic-props" />
  </section>
</template>

<style scoped>
.pact { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: center; border: 1px solid var(--vp-c-divider); padding: clamp(12px,2vw,28px); background: var(--bunny-paper); }
.pact :deep(.release-image) { margin: 0; }
.diagram { min-width: 0; }
.diagram > span { color: var(--vp-c-brand-1); font-size: 13px; font-weight: 600; letter-spacing: .08em; }
.anchors { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; text-align: center; padding: 32px 0; font: bold clamp(17px,1.5vw,23px)/1.5 var(--artbook-serif); }
.anchors small { display: block; font: 13px/1.7 var(--vp-font-family-base); color: var(--vp-c-text-2); }
.anchors b { color: var(--vp-c-brand-1); font-size: 26px; }
.switch { display: flex; flex-wrap: wrap; border: 1px solid var(--vp-c-divider); }
.switch button { flex: auto; min-height: 44px; padding: 8px 4px; font-size: 14px; }
.switch button[aria-pressed=true] { color: white; background: #212329; }
.diagram p { font-size: 15px; min-height: 4.5em; }
.diagram a { font-size: 14px; }
@media (max-width: 800px) { .pact { grid-template-columns: minmax(0,1fr); } }
</style>
