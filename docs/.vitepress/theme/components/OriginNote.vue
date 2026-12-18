<script setup lang="ts">
import { withBase } from 'vitepress'
import { useCharacter } from '../use-character'

const data = useCharacter()
</script>

<template>
  <a v-if="data.assets[data.id + '-original-latest']" class="origin-link" :href="withBase('/history/origins#' + data.id)">往期档案 · 画师原稿 ↗</a>
</template>

<style scoped>
.origin-link { display: inline-block; margin-top: 16px; font-size: 13px; }
</style>
