<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data } from '../../data/site.data.mjs'
import { data as world } from '../../data/world.data.mjs'
import ScenicCover from './ScenicCover.vue'
import { coverIllustration } from '../character-site.mjs'

const covers = ['darrow', 'bonnie', 'ange', 'rook', 'kyuzo']
  .map(id => data.characters[id])
  .filter(person => person?.home.tabs[0]?.assets.length)
const updated = [world.updated, ...data.roster.map(item => item.updated), ...data.majorCast.map(item => item.updated)].sort().at(-1)
const page = ref(0)
const person = computed(() => covers[page.value])
const art = computed(() => coverIllustration(person.value))
function move(step: number) {
  page.value = (page.value + covers.length + step) % covers.length
}
</script>

<template>
  <ScenicCover class="cover-plate" :art="world.assets['wt-hero-ground-base-latest']"
    alt="跨海高架连着白塔地面基地，投射轨沿山脊伸向高空"
    label="OHGAMERS　/　美术与设定" title="星环设定集" subtitle="Astral Ring">
    <p class="synopsis">从白塔山城的一个岔路口，到四十光年外的零号母门。沿着达罗兄妹的旅程，翻看人物、地景与随身物件。</p>
    <nav class="cover-links" aria-label="开始翻阅">
      <a href="#roster-archive">翻阅角色图鉴 <span aria-hidden="true">↓</span></a>
      <a :href="withBase('/characters/bonnie/#live2d')">邦妮 · 云上来风 <span aria-hidden="true">↗</span></a>
    </nav>
    <template #imprint>
      <span>审阅版</span><time :datetime="updated">{{ updated }}</time>
    </template>
    <template #corner>
      <div v-if="person" class="cover-art" :data-portrait="person.id">
        <a class="cover-portrait" :href="withBase('/characters/' + person.id + '/')"
          :aria-label="'查阅' + person.name + '的角色设定'" aria-live="polite">
          <figure :key="person.id" class="release-image" :data-asset-id="art.id">
            <img :src="withBase(art.web.path)" :width="art.web.width" :height="art.web.height"
              alt="" decoding="async">
          </figure>
          <div class="caption">
            <small>人物选读　{{ String(page+1).padStart(2, '0') }} / {{ String(covers.length).padStart(2, '0') }}</small>
            <strong>{{ person.name }} <span aria-hidden="true">↗</span></strong>
          </div>
        </a>
        <div class="turn" v-if="covers.length > 1">
          <button type="button" aria-label="上一张图版" @click="move(-1)">←</button>
          <button type="button" aria-label="下一张图版" @click="move(1)">→</button>
        </div>
      </div>
    </template>
  </ScenicCover>
</template>

<style scoped>
.synopsis {
  margin: 1.7cqw 0 0;
  max-width: min(30cqw, 24em);
  color: #e4ebf3;
  font-size: clamp(15px, 1.26cqw, 18px);
  line-height: 1.9;
  text-wrap: pretty;
}
.cover-links { display: flex; margin-top: 2.25cqw; align-items: center; gap: 2.2cqw; }
.cover-links a { display: flex; gap: .8em; align-items: center; font-size: clamp(14px, 1.1cqw, 16px); font-weight: 600; min-height: 44px; }
.cover-links a:first-child { background: var(--shine); color: var(--night); padding: .7em 1.25em; }
.cover-links span { font-size: 1.2em; }
.cover-links a:hover, .cover-portrait:hover { color: var(--shine); }
.cover-links a:first-child:hover { color: var(--night); background: #ffce93; }
.cover-plate time { padding-left: 1.3em; border-left: 1px solid #fff6; line-height: 1.1; font-variant-numeric: tabular-nums; }
.cover-art, .cover-portrait, .turn { display: flex; align-items: center; }
.cover-art {
  position: absolute;
  right: 2.5cqw;
  bottom: 2.5cqw;
  background: #0b1b30d9;
  border: 1px solid #fff5;
  backdrop-filter: blur(12px);
  color: white;
}
.cover-portrait { gap: 16px; padding-right: clamp(12px, 2.4cqw, 32px); }
.cover-portrait figure {
  position: relative;
  overflow: hidden;
  width: clamp(72px, 7cqw, 94px);
  aspect-ratio: 1.2;
  margin: 0;
  padding: 0;
  border: none;
}
.cover-portrait img {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  max-width: none;
  height: auto;
  width: 159%;
  top: 0;
}
[data-portrait="darrow"] img { width: 106%; top: -16%; }
[data-portrait="ange"] img { width: 209%; top: -20%; }
[data-portrait="rook"] img { width: 119%; }
[data-portrait="kyuzo"] img { left: 44%; }
.caption small { display: block; color: #ffce94; font-size: 11px; line-height: 1.35; letter-spacing: .095em; }
.caption strong { display: block; margin-top: 5px; font: 700 clamp(16px, 1.28cqw, 19px)/1.25 var(--artbook-serif); }
.turn { border-left: 1px solid #fff4; padding: 0 5px; }
.turn button { width: 44px; height: 44px; font-size: 20px; }
.turn button:hover { color: var(--shine); background: #ffffff17; }
@media (max-width: 760px) {
  .synopsis { margin-top: 12px; max-width: 30em; font-size: 14px; }
  .cover-links { margin-top: 18px; gap: 6cqw; }
  .cover-links a { gap: .4em; }
  .cover-links a:first-child { padding: .6em .95em; }
  .cover-art { position: static; border: none; border-top: 1px solid #ffffff36; justify-content: space-between; }
  .cover-portrait { flex: 1; min-width: 0; gap: 12px; padding: 0; }
  .cover-portrait figure { width: 19cqw; height: clamp(64px, 16cqw, 92px); }
  .turn { padding-inline: 3px; }
  .caption strong { font-size: clamp(14px, 3.9cqw, 18px); }
}
@media (max-width: 360px) {
  .cover-links { gap: 4cqw; }
  .cover-links a { font-size: 13px; }
  .cover-portrait { gap: 8px; }
  .turn button { width: 38px; }
}
</style>
