<script setup lang="ts">
import { withBase } from 'vitepress'
import { useCharacter } from '../use-character'
import studies from '../../data/character-studies.json'

const data = useCharacter()
</script>

<template>
  <nav v-if="data.assets[data.id + '-original-latest']" aria-label="角色往期档案" class="origin-links">
    <a :href="withBase('/history/origins#' + data.id)">往期档案 · 画师原稿 ↗</a>
    <a v-if="Object.hasOwn(studies, data.id)" :href="withBase('/history/character-studies#' + data.id)">往期图稿 ↗</a>
    <a v-if="data.id === 'bonnie'" :href="withBase('/history/bonnie-pillar')">往期动画 ↗</a>
  </nav>
</template>

<style scoped>
.origin-links { display: flex; flex-wrap: wrap; gap: 8px 16px; margin-top: 16px; font-size: 13px; }
</style>
