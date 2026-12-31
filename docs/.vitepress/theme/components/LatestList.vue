<script setup lang="ts">
import { computed, useId } from 'vue'
import { withBase } from 'vitepress'
import { useCharacter } from '../use-character'
import AssetImage from './AssetImage.vue'

const data = useCharacter()
const latest = computed(() => data.value.home.highlights)
const headingId = useId()
</script>

<template>
  <section class="bunny-latest" :aria-labelledby="headingId">
    <h2 :id="headingId">最新</h2>
    <ol data-latest>
      <li v-for="(entry, index) in latest" :key="entry.asset" :data-asset-id="entry.asset" :class="{ 'bunny-latest__newest': index === 0 }">
        <AssetImage :id="entry.asset" :caption="entry.caption" group="latest" use-thumb />
        <time :datetime="entry.date">{{ entry.date }}</time>
        <p data-latest-title>
          <a v-if="entry.href" :href="withBase(entry.href)">{{ entry.title }}</a>
          <template v-else>{{ entry.title }}</template>
        </p>
      </li>
    </ol>
  </section>
</template>
