<script setup lang="ts">
import { withBase } from 'vitepress'
import WorldStreetAtlas from './WorldStreetAtlas.vue'
import WorldWalkways from './WorldWalkways.vue'
import WorldTransit from './WorldTransit.vue'
import WorldBotany from './WorldBotany.vue'
import WorldSky from './WorldSky.vue'
</script>

<template>
  <div class="disc-chapters">
    <p>这些图记录早期方案里的白塔中枢和上下十二街区。图中的区号、站点和步行范围只适用于这版圆盘城。查现行路线请看<a :href="withBase('/world/starport#starport-plan')">山城平面图</a>。</p>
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
  </div>
</template>

<style scoped>
.disc-chapters > p { color: var(--vp-c-text-2); }
.disc-chapters > nav { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 16px 0 30px; }
.disc-chapters > nav a { display: inline-flex; align-items: center; min-height: 32px; }
</style>
