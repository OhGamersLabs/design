<script setup lang="ts">
import { withBase } from 'vitepress'
import { data } from '../../data/site.data.mjs'
import { editionById } from '../../editions.mjs'
import AssetImage from './AssetImage.vue'

const originals = [...data.roster, ...data.majorCast].filter(person =>
  data.characters[person.id].assets[person.id + '-original-latest'])
const studies = editionById.origins.studies.map(key => key.split('/'))
</script>

<template>
  <div class="originals">
    <section v-for="person in originals" :id="person.id" :key="person.id">
      <h2>{{ person.name }}</h2>
      <AssetImage :character="person.id" :id="person.id + '-original-latest'" caption="画师原稿" use-thumb />
      <a :href="withBase(person.home)">查看现行造型 →</a>
    </section>
  </div>
  <section id="action">
    <h2>邦妮 · 林间前冲</h2>
    <p>俯视角，头胸领先，双手正握。结构稿中的占位杆只表示握持方向。</p>
    <div class="originals">
      <AssetImage v-for="[character, slug] in studies" :key="slug" :character="character" :id="slug" group="action" use-thumb />
    </div>
    <a :href="withBase('/characters/bonnie/weapon')">查看现行双匕首与握法 →</a>
  </section>
</template>

<style scoped>
.originals { display: grid; gap: 32px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); }
.originals section, #action { border-top: 1px solid var(--vp-c-divider); padding-top: 16px; }
#action { margin-top: 48px; }
.originals :deep(.release-image__trigger img) { width: 100%; height: 320px; object-fit: contain; }
h2 { font: 700 22px/1.5 var(--artbook-serif); margin-bottom: 10px; }
a { font-size: 14px; color: var(--vp-c-brand-1); }
</style>
