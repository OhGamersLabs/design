<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as world } from '../../data/world.data.mjs'
import { useCharacter } from '../use-character'
import { coverIllustration } from '../character-site.mjs'
import ChapterBar from './ChapterBar.vue'
import CharacterHero from './CharacterHero.vue'
import LatestList from './LatestList.vue'
import BonnieSignature from '../bonnie/BonnieSignature.vue'
import BonnieFilm from '../bonnie/BonnieFilm.vue'
import PlateStar from './PlateStar.vue'
import OrbitDial from './OrbitDial.vue'

const character = useCharacter()
const lore = computed(() => world.characters[character.value.id])
const sky = computed(() => character.value.id === 'bonnie')
const art = computed(() => coverIllustration(character.value))
const artwork = withBase('/characters/bonnie/cloud-breeze-latest.svg')
const banner = ref<HTMLElement>()
const scene = ref<HTMLIFrameElement>()
const paused = ref(false)
let watchingFilm = false
const animated = ref(false)
const expanded = ref(false)
const failed = ref(false)
let visible = true
let observer: IntersectionObserver | undefined
let motion: MediaQueryList | undefined

// Keep the SVG in its own document. Its CSS owns the timing and reduced-motion pose.
function syncPlayback() {
  const tracks = scene.value?.contentDocument?.getAnimations?.() ?? []
  animated.value = tracks.length > 0
  for (const track of tracks) {
    if (paused.value || watchingFilm || !visible || document.hidden) track.pause()
    else if (track.playState === 'paused') track.play()
  }
}

function filmVisibility(open: boolean) {
  watchingFilm = open
  syncPlayback()
}

function sceneLoaded() {
  if (!scene.value) return
  const doc = scene.value.contentDocument
  if (doc?.documentElement?.localName !== 'svg') {
    // A missing file may arrive as an HTML error document, even on a successful iframe load.
    failed.value = true
    animated.value = false
    return
  }
  syncPlayback()
}

function toggleMotion() {
  paused.value = !paused.value
  syncPlayback()
}

function onFullscreen() {
  expanded.value = document.fullscreenElement === banner.value
}

function toggleView(event: MouseEvent) {
  if (!document.fullscreenEnabled || !banner.value?.requestFullscreen ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  if (expanded.value) document.exitFullscreen()
  else banner.value.requestFullscreen().catch(() => window.location.assign(artwork))
}

onMounted(() => {
  if (!sky.value) return
  document.addEventListener('visibilitychange', syncPlayback)
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', syncPlayback)
  document.addEventListener('fullscreenchange', onFullscreen)
  observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncPlayback()
  })
  observer.observe(banner.value!)
  const doc = scene.value?.contentDocument
  // An interrupted navigation may already have fired load before hydration.
  // A pending same-origin frame still has its initial about:blank document.
  if (!doc || (doc.readyState === 'complete' && doc.URL !== 'about:blank')) sceneLoaded()
  else syncPlayback()
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', syncPlayback)
  motion?.removeEventListener('change', syncPlayback)
  document.removeEventListener('fullscreenchange', onFullscreen)
  observer?.disconnect()
})
</script>

<template>
  <div class="profile-stage" :class="{ 'has-film': sky }">
    <header ref="banner" class="profile-opening" :data-subject="character.id"
      :class="sky && !failed ? 'bonnie-sky' : 'portrait-cover'" :aria-label="sky && !failed ? '云上来风' : character.name">
      <iframe
        v-if="sky && !failed"
        ref="scene"
        :src="artwork"
        class="scene"
        sandbox="allow-same-origin"
        title="银发的邦妮倚坐在钢梁上，望着云海与飞行器，迎风轻晃着脚。"
        tabindex="-1"
        @load="sceneLoaded"
      ></iframe>
      <figure v-else class="release-image opening-plate" :data-asset-id="art.id">
        <img :src="withBase(art.web.path)" :width="art.web.width" :height="art.web.height"
          alt="" decoding="async" fetchpriority="high" />
        <OrbitDial />
      </figure>

      <div class="cover">
        <svg class="chart" viewBox="0 0 560 580" fill="none" aria-hidden="true">
          <g stroke="currentColor">
            <circle cx="98" cy="222" r="329" />
            <circle cx="98" cy="222" r="314" stroke-dasharray="1 7" stroke-width="5" />
            <path d="M0 496Q302 537 502 0M0 180 420 0M0 494 425 353" />
            <path d="M134 0 22 580" stroke-dasharray="2 6" />
          </g>
          <g fill="currentColor">
            <path d="m345 112 3 12 11 3-11 3-3 12-3-12-11-3 11-3Z" />
            <circle cx="278" cy="407" r="3" /><circle cx="417" cy="140" r="2" />
          </g>
        </svg>
        <div class="plate">
          <PlateStar />
          <span>{{ character.group === 'major-cast' ? '剧情人物' : '角色图鉴' }}</span>
          <span lang="en">Nº {{ String(character.order).padStart(2, '0') }}</span>
        </div>
        <div class="title">
          <div class="name">{{ character.name }}</div>
          <BonnieSignature v-if="sky" role="img" :aria-label="lore?.enName" />
          <div v-else-if="lore?.enName" class="latin" lang="en">{{ lore.enName }}</div>
          <div class="persona"><b>{{ character.role }}</b>{{ lore?.raceLabel }}</div>
        </div>
        <a class="jump" href="#design">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="M10 2v15m-6-6 6 6 6-6" />
          </svg>
          浏览设定
        </a>
      </div>

      <div v-if="failed" class="controls">
        <button type="button" class="retry" @click="failed = false">重试动态封面</button>
      </div>
      <div v-else-if="sky" class="controls">
        <button v-if="animated" type="button" :aria-label="paused ? '继续动画' : '暂停动画'" :title="paused ? '继续动画' : '暂停动画'" @click="toggleMotion">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path v-if="paused" d="M6 3.5 20 12 6 20.5Z" />
            <path v-else d="M6 4h4v16H6zM14 4h4v16h-4z" />
          </svg>
        </button>
        <a :href="artwork" target="_blank" rel="noopener" :aria-label="expanded ? '退出全屏' : '查看完整画面'" :title="expanded ? '退出全屏' : '查看完整画面'" @click="toggleView">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path v-if="expanded" d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6" />
            <path v-else d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6" />
          </svg>
        </a>
      </div>
    </header>
    <BonnieFilm v-if="sky" @visibility="filmVisibility" />
  </div>
  <ChapterBar />
  <section id="design" class="profile-design" aria-label="设计档案">
    <CharacterHero />
    <LatestList />
  </section>
</template>

<style scoped>
.has-film { position: relative; container-type: inline-size; }
.profile-opening {
  --glint: #ffac50;
  --ink: #101e31;
  container-type: inline-size;
  position: relative;
  isolation: isolate;
  aspect-ratio: 2.36;
  overflow: hidden;
  background: var(--ink);
  color: #fffcf4;
}
.scene {
  position: absolute;
  right: 0;
  top: 0;
  width: auto;
  height: 100%;
  aspect-ratio: 1672 / 941;
  border: 0;
  pointer-events: none;
}
.cover {
  position: absolute;
  inset: 0;
  padding: 3.1cqw 4.2cqw;
  background:
    radial-gradient(ellipse at 4% 4%, #40608d4d, transparent 32%),
    linear-gradient(90deg, var(--ink) 17%, #101e31 24.9%, #142439b5 32%, transparent 39%);
}
.chart {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  color: #f8dfac;
  opacity: .18;
  mask-image: linear-gradient(to right, #000 68%, transparent);
}
.plate, .jump, .persona { position: relative; display: flex; align-items: center; }
.plate { gap: 1.1cqw; font-size: max(12px, 1cqw); letter-spacing: .19em; }
.plate svg { width: 3cqw; color: var(--glint); }
.plate span[lang] {
  padding-left: 1.1cqw;
  border-left: 1px solid #ffffff63;
  font: italic 1.12em/1 var(--artbook-display-en);
  letter-spacing: .07em;
  color: var(--glint);
}
.title { position: absolute; left: 4.2%; top: 50%; transform: translateY(-49%); }
.name {
  font: 700 5.25cqw/1.1 var(--artbook-serif);
  letter-spacing: .02em;
  margin-left: -.046em;
}
.signature { display: block; width: 24cqw; margin: .36cqw 0 1.75cqw 1.7cqw; color: var(--glint); }
.persona { color: #dee6f0; gap: 1.1em; font-size: max(13px, 1.15cqw); letter-spacing: .16em; }
.persona b { color: #fff; padding-right: 1em; border-right: 1px solid #ffffff70; line-height: 1; }
.profile-opening .jump {
  position: absolute;
  bottom: 2.6cqw;
  gap: .8em;
  min-height: 44px;
  font-size: max(13px, 1cqw);
  letter-spacing: .18em;
  text-decoration: none;
  color: inherit;
}
.jump svg { width: 1.4em; color: var(--glint); }
.profile-opening .jump:hover { color: var(--glint); }
@media (min-width: 761px) {
  .has-film .title { top: 41.5%; }
  .has-film .jump {
    top: 4.05cqw;
    bottom: auto;
    right: 68.5%;
    transform: translateY(-50%);
    gap: .35em;
    font-size: max(12px, .95cqw);
    letter-spacing: .08em;
  }
}
@media (min-width: 761px) and (max-width: 920px) {
  .has-film .jump { display: none; }
}
.controls {
  position: absolute;
  display: flex;
  right: 2cqw;
  bottom: 2cqw;
  background: #0a1b32b8;
  border: 1px solid #fff6;
  border-radius: 99px;
}
.controls a, .controls button {
  display: grid;
  place-items: center;
  width: 46px;
  height: 44px;
  border-radius: inherit;
  color: #fff;
}
.controls svg { width: 20px; }
.controls .retry { width: auto; padding-inline: 16px; font-size: 14px; }
.controls :is(button, a):hover { color: var(--glint); background: #07162b61; }
.profile-opening :focus-visible { outline-color: #fff; }
@media (prefers-reduced-motion: no-preference) {
  .jump svg { transition: transform .22s; }
  .jump:hover svg { transform: translateY(4px); }
}
.bonnie-sky:fullscreen { background: #09121e; margin: 0; }
.bonnie-sky:fullscreen .cover { display: none; }
.bonnie-sky:fullscreen .scene { width: 100%; height: 100%; }
.bonnie-sky:fullscreen .controls { bottom: max(20px, env(safe-area-inset-bottom)); }
@media (max-width: 760px) {
  .profile-opening:not(:fullscreen) { aspect-ratio: 1.14; }
  .bonnie-sky:not(:fullscreen) .scene { height: 78%; right: auto; left: -3%; }
  .cover {
    background: linear-gradient(to top, var(--ink) 22%, transparent 32%);
    padding: 0;
  }
  .plate, .profile-opening .jump, .chart { display: none; }
  .title { top: auto; bottom: 5cqw; inset-inline: 5%; transform: none; }
  .name { font-size: 7.6cqw; }
  .signature { position: absolute; margin: 0; left: 43cqw; top: -1.6cqw; width: 39cqw; }
  .persona { font-size: max(12px, 2.95cqw); margin-top: 2.25cqw; }
  .profile-opening:not(:fullscreen) .controls { right: 3cqw; top: 3cqw; bottom: auto; }
  .controls a, .controls button { width: 44px; }
}
@media (max-width: 480px) {
  .profile-opening:not(:fullscreen) { aspect-ratio: .84; }
  .bonnie-sky:not(:fullscreen) .scene { left: -13%; }
  .title { bottom: 6cqw; }
  .name { font-size: 8.8cqw; }
  .signature { top: -.3cqw; left: 49cqw; width: 39cqw; }
  .persona { font-size: max(12px, 3.45cqw); margin-top: 3cqw; }
}
/* Staging of the unaltered front views, independent of the white reference plates. */
.portrait-cover {
  --paper: #fffcf6;
  --zoom: 76%;
  --rise: -2cqw;
  --centre: 73%;
  --glint: color-mix(in srgb, var(--char-accent) 42%, #ffeed1);
  background: var(--paper);
}
.portrait-cover:is([data-subject="ange"], [data-subject="rook"]) { --paper: #b9babc; }
.portrait-cover:is([data-subject="kyuzo"], [data-subject="wylin"]) { --paper: #bfc0c1; }
[data-subject="darrow"] { --zoom: 57%; --rise: -5.5cqw; }
[data-subject="bonnie"].portrait-cover { --zoom: 72%; --rise: -1cqw; }
[data-subject="ange"] { --zoom: 90%; --rise: 1.5cqw; }
[data-subject="cruz"] { --zoom: 80%; --rise: -2.5cqw; }
[data-subject="dorji"] { --zoom: 62%; --rise: 1cqw; }
[data-subject="gunnar"] { --zoom: 77%; --rise: -1cqw; }
[data-subject="kyuzo"] { --zoom: 83%; --rise: 1.3cqw; }
[data-subject="miu"] { --zoom: 64%; --rise: 1cqw; --centre: 70%; }
[data-subject="rook"] { --zoom: 72%; --rise: -1cqw; }
[data-subject="soren-vane"] { --zoom: 76%; --rise: 0cqw; }
[data-subject="wylin"] { --zoom: 65%; --rise: -3cqw; --centre: 71.5%; }
.opening-plate.release-image {
  position: absolute;
  inset: 0;
  border: 0;
  background: var(--paper);
  margin: 0;
  padding: 0;
  overflow: hidden;
}
.opening-plate img {
  position: absolute;
  left: var(--centre);
  top: var(--rise);
  transform: translateX(-50%);
  width: var(--zoom);
  max-width: none;
  height: auto;
}
.opening-plate .orbit-dial {
  position: absolute;
  width: 69%;
  top: 46%;
  left: 73%;
  transform: translate(-50%, -50%);
  color: var(--char-accent);
  opacity: .45;
  mask-image: radial-gradient(closest-side, transparent 58%, black 79%);
}
.opening-plate::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  mix-blend-mode: multiply;
  background:
    radial-gradient(ellipse at 73% 35%, transparent 14%, color-mix(in srgb, var(--char-accent) 28%, transparent) 40%),
    repeating-linear-gradient(-55deg, transparent 0 7px, #14243b14 7px 8px);
  mask-image: linear-gradient(98deg, #000 47%, transparent 64%, transparent 79%, #000 99%);
}
.portrait-cover .cover {
  clip-path: polygon(0 0, 51% 0, 41% 100%, 0 100%);
  background:
    radial-gradient(ellipse at 15% 10%, color-mix(in srgb, var(--char-accent) 30%, transparent), transparent 50%),
    var(--ink);
}
.portrait-cover .cover::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50.15%;
  height: 110%;
  border-right: 1px solid var(--glint);
  opacity: .7;
  transform-origin: top;
  transform: rotate(13.28deg);
}
.portrait-cover .latin { font: italic 3.2cqw/1.18 var(--artbook-display-en); margin: .35cqw 0 2.5cqw; color: var(--glint); }
.portrait-cover:is([data-subject="darrow"], [data-subject="wylin"]) .name { font-size: 4.3cqw; }
@media (min-width: 761px) {
  [data-subject="darrow"] .persona { font-size: max(12px, 1.15cqw); letter-spacing: .08em; }
  [data-subject="soren-vane"] .persona { font-size: max(11px, 1cqw); letter-spacing: .06em; }
}
@media (max-width: 760px) {
  .portrait-cover .cover {
    clip-path: none;
    background: linear-gradient(to top, var(--ink) 27%, transparent 38%);
  }
  .portrait-cover .cover::before { display: none; }
  .opening-plate img { width: calc(var(--zoom) * 1.72); top: calc(var(--rise) * 1.65); left: calc(50% + (var(--centre) - 73%) * 2); }
  .opening-plate .orbit-dial { left: 50%; top: 28%; width: 118%; }
  .opening-plate::after { mask-image: linear-gradient(95deg, #000, transparent 32%, transparent 67%, #000); }
  .portrait-cover .title { bottom: 3.7cqw; }
  .portrait-cover .name { font-size: 6.7cqw; }
  .portrait-cover .signature { position: static; width: 32cqw; margin-bottom: 1cqw; }
  .portrait-cover .latin { font-size: 4.5cqw; margin: 0 0 1.5cqw; }
  .portrait-cover .persona { margin: 0; font-size: max(12px, 2.35cqw); letter-spacing: .075em; }
  .portrait-cover:is([data-subject="darrow"], [data-subject="wylin"]) .name { font-size: 6.7cqw; }
}
@media (max-width: 480px) {
  .portrait-cover .title { bottom: 5cqw; }
  .portrait-cover .name { font-size: 8.3cqw; }
  .portrait-cover .latin { font-size: 5.8cqw; margin-bottom: 2cqw; }
  .portrait-cover .persona { gap: .7em; font-size: max(12px, 3.4cqw); }
  [data-subject="soren-vane"] .persona { letter-spacing: 0; }
}
</style>
