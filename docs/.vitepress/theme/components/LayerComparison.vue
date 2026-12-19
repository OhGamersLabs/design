<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { useCharacter } from '../use-character'
import AssetImage from './AssetImage.vue'

const props = defineProps<{ start: number, end: number, title: string }>()
const data = useCharacter()
const layers = computed(() => data.value.layers?.items.filter(item => item.layer >= props.start && item.layer <= props.end))
</script>

<template>
  <section class="layer-comparison" :aria-label="title">
    <h3>{{ title }}</h3>
    <ol :style="{ '--columns': layers?.length }">
      <li v-for="item in layers" :key="item.layer">
        <a :href="withBase(item.path)">第 {{ item.layer }} 层 ↗</a>
        <div class="pair">
          <AssetImage :id="item.front" :group="'pair-' + start" caption="正面" use-thumb />
          <AssetImage :id="item.back" :group="'pair-' + start" caption="背面" use-thumb />
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.layer-comparison ol { display: grid; grid-template-columns: repeat(var(--columns), minmax(0, 1fr)); padding: 0; gap: 18px; list-style: none; }
.layer-comparison li { margin: 0; padding: 8px 0; border-top: 1px solid var(--bunny-rule-strong); }
.layer-comparison a { display: inline-block; font-size: 14px; margin-bottom: 8px; }
.pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; }
.layer-comparison .pair :deep(.release-image) { margin: 0; }
.pair :deep(.release-image__trigger) { padding: 0; }
.pair :deep(.release-image__caption) { text-align: center; font-size: 12px; padding: 4px; }
.pair :deep(.release-image__hint) { display: none; }
@media (max-width: 959px) {
  .layer-comparison ol { grid-template-columns: repeat(auto-fit, minmax(min(100%, 215px), 1fr)); }
}
</style>
