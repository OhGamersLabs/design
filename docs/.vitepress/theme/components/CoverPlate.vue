<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data } from '../../data/site.data.mjs'
import { data as world } from '../../data/world.data.mjs'

const covers = ['darrow', 'ange', 'rook', 'kyuzo']
  .map(id => data.characters[id])
  .filter(person => person?.home.tabs[0]?.assets.length)
const updated = [world.updated, ...data.roster.map(item => item.updated), ...data.majorCast.map(item => item.updated)].sort().at(-1)
const page = ref(0)
const person = computed(() => covers[page.value])
const art = computed(() => person.value.assets[person.value.home.tabs[0].assets[0]])
function move(step: number) {
  page.value = (page.value + covers.length + step) % covers.length
}
</script>

<template>
  <header class="cover-plate">
    <div class="cover-intro">
      <div class="edition-line">
        <i aria-hidden="true"></i> OHGAMERS　/　DESIGN LIBRARY
      </div>
      <h1>星环设定集<span aria-hidden="true">.</span></h1>
      <p>从白塔山城的一个岔路口，到四十光年外的零号母门。沿着达罗兄妹的旅程，查阅人物、地景与随身物件。</p>
      <div class="cover-links">
        <a href="#roster-archive">翻阅角色图鉴 <span aria-hidden="true">↓</span></a>
        <a :href="withBase('/world/starport')">进入白塔山城 <span aria-hidden="true">↗</span></a>
      </div>
      <div class="edition-note">现行设定 <span>/</span> 审阅版 <span>/</span> <time :datetime="updated">{{ updated }}</time></div>
    </div>
    <div v-if="person" class="cover-art" :class="{ 'cover-pair': art.id === 'duo-front-latest' }">
      <a class="cover-portrait" :href="withBase('/characters/' + person.id + '/')" :aria-label="'查阅' + person.name + '的角色设定'">
        <figure :key="person.id" class="release-image" :data-asset-id="art.id">
          <img :src="withBase(art.web.path)" :width="art.web.width" :height="art.web.height"
               :alt="person.name" fetchpriority="high" decoding="async">
        </figure>
        <div class="registration" aria-hidden="true"></div>
        <div v-if="art.id === 'duo-front-latest'" class="pair-labels" aria-hidden="true">
          <span>ROY</span><span>ROYA</span>
        </div>
      </a>
      <div class="caption">
        <a :href="withBase('/characters/' + person.id + '/')" aria-live="polite">
          <small>图版　{{ String(page+1).padStart(2, '0') }} / {{ String(covers.length).padStart(2, '0') }}</small>
          <strong>{{ person.name }} <span aria-hidden="true">↗</span></strong>
        </a>
        <div class="turn" v-if="covers.length > 1">
          <button type="button" aria-label="上一张图版" @click="move(-1)">←</button>
          <button type="button" aria-label="下一张图版" @click="move(1)">→</button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.cover-plate { display: grid; grid-template-columns: 45fr 55fr; border-block: 1px solid var(--bunny-ink); background: #f4f0e6; }
.cover-intro { position: relative; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; padding: clamp(72px,7vw,110px) 7.5%; isolation: isolate; overflow: hidden; }
.cover-intro::before { content: ''; position: absolute; inset: 0; z-index: -1; background: radial-gradient(#b9aa8e70 .7px, transparent .9px) 0 0 / 7px 7px; mask-image: linear-gradient(240deg, black, transparent 45%); }
.edition-line, .edition-note, .caption small { font: 600 12px/1.4 ui-monospace, Menlo, monospace; letter-spacing: .08em; }
.edition-line { position: absolute; top: 8%; display: flex; align-items: center; gap: 12px; }
.edition-line i { width: 28px; height: 10px; background: repeating-linear-gradient(-60deg,#cb4926 0 3px,transparent 3px 5px); }
.cover-intro h1 { font: 900 clamp(46px,6.15vw,91px)/1.18 var(--artbook-serif); letter-spacing: -.058em; white-space: nowrap; margin: 0 0 22px; }
.cover-intro h1 span { font-family: Georgia,serif; color: var(--artbook-vermilion); }
.cover-intro p { color: #4d4941; margin: 0; font-size: clamp(15px,1.24vw,18px); line-height: 1.92; max-width: 24em; text-wrap: pretty; }
.edition-note { position: absolute; bottom: 8%; font-weight: 500; color: #5f554b; }
.edition-note span { color: #b8a58b; margin: 0 6px; }
.cover-links { display: flex; margin-top: clamp(22px, 2.6vw, 40px); gap: 14px 24px; align-items: center; flex-wrap: wrap; }
.cover-links a { display: inline-flex; gap: 14px; align-items: center; font-size: 15px; font-weight: 650; border-bottom: 1px solid currentColor; padding-block: 9px; }
.cover-links a:first-child { background: #202326; border: 0; color: white; padding: 13px 21px; }
.cover-links span { font-size: 18px; }
.cover-links a:hover { color: #b23b22; }
.cover-links a:first-child:hover { color: white; background: #b23b22; }
.cover-art { position: relative; background: #babbbe; min-height: clamp(450px,40vw,592px); overflow: hidden; }
.cover-portrait, .cover-portrait figure { position: absolute; inset: 0; }
.cover-portrait figure { margin: 0; padding: 0; border: 0; }
.cover-portrait img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 5%; }
.cover-pair { background: #fff; }
.cover-pair img { object-fit: contain; object-position: center; padding-bottom: 60px; }
.cover-pair .registration { opacity: .45; filter: invert(1); }
.pair-labels { position: absolute; inset: 15% 5% auto; display: flex; justify-content: space-between; pointer-events: none; }
.pair-labels span { display: flex; align-items: center; gap: 8px; font: 600 12px/1.5 ui-monospace, monospace; letter-spacing: .12em; color: #665950; }
.pair-labels span:last-child { flex-direction: row-reverse; transform: translateY(1.4em); }
.pair-labels span::after { content: ''; width: clamp(18px, 5vw, 72px); height: 1px; background: var(--artbook-vermilion); }
.cover-pair .caption { padding-top: 0; background: none; color: var(--bunny-ink); }
.cover-pair .caption a:hover { color: var(--artbook-vermilion); }
.cover-pair .turn button { border: 1px solid var(--bunny-rule-strong); }
.registration { position: absolute; inset: 13px; background: linear-gradient(white,white) left top/15px 1px, linear-gradient(white,white) left top/1px 15px, linear-gradient(white,white) right top/15px 1px, linear-gradient(white,white) right top/1px 15px; background-repeat: no-repeat; opacity: .9; }
.caption { pointer-events: none; position: absolute; inset: auto 0 0; display: flex; justify-content: space-between; align-items: flex-end; padding: 64px 5% 4.5%; background: linear-gradient(0deg, #121519ba, transparent); color: white; }
.caption a, .turn { pointer-events: auto; }
.caption small { display: block; font-size: 11px; letter-spacing: .1em; }
.caption strong { display: block; margin-top: 4px; font-size: 18px; letter-spacing: .045em; }
.caption a:hover strong { text-decoration: underline; }
.turn { display: flex; gap: 1px; }
.turn button { background: var(--bunny-paper); font-size: 21px; color: var(--bunny-ink); width: 46px; height: 46px; }
.turn button:is(:hover, :focus-visible) { color: white; background: var(--artbook-vermilion); }
@media (max-width: 960px) {
  .cover-links { gap: 14px; }
  .cover-links a { gap: 6px; font-size: 14px; }
  .cover-links a:first-child { padding: 11px 14px; }
  .cover-art { min-height: 390px; }
}
@media (max-width: 760px) {
  .cover-plate { grid-template-columns: 1fr; }
  .cover-intro { padding: 25px 6% 22px; }
  .edition-line { position: static; font-size: 10px; }
  .cover-intro h1 { font-size: clamp(41px,12vw,65px); margin: 14px 0 10px; }
  .cover-intro p { font-size: 14px; line-height: 1.75; max-width: 30em; }
  .cover-links { margin-top: 18px; }
  .edition-note { position: static; font-size: 11px; margin-top: 18px; }
  .cover-art { min-height: 0; aspect-ratio: 1.27; }
  .pair-labels span { font-size: 10px; }
  .caption strong { font-size: 15px; }
  .turn button { width: 42px; height: 42px; }
}
@media (max-width: 360px) {
  .cover-links a { font-size: 13px; }
  .cover-links a:first-child { padding: 10px; }
}
</style>
