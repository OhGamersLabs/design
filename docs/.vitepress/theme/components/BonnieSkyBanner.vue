<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as world } from '../../data/world.data.mjs'
import { useCharacter } from '../use-character'

const character = useCharacter()
const bonnie = world.characters.bonnie
const artwork = withBase('/characters/bonnie/cloud-breeze-latest.svg')
const banner = ref<HTMLElement>()
const scene = ref<HTMLIFrameElement>()
const paused = ref(false)
const animated = ref(false)
const expanded = ref(false)
let visible = true
let observer: IntersectionObserver | undefined
let motion: MediaQueryList | undefined

// Keep the SVG in its own document. Its CSS owns the timing and reduced-motion pose.
function syncPlayback() {
  const tracks = scene.value?.contentDocument?.getAnimations() ?? []
  animated.value = tracks.length > 0
  for (const track of tracks) {
    if (paused.value || !visible) track.pause()
    else if (track.playState === 'paused') track.play()
  }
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
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', syncPlayback)
  document.addEventListener('fullscreenchange', onFullscreen)
  observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncPlayback()
  })
  observer.observe(banner.value!)
  syncPlayback()
})

onBeforeUnmount(() => {
  motion?.removeEventListener('change', syncPlayback)
  document.removeEventListener('fullscreenchange', onFullscreen)
  observer?.disconnect()
})
</script>

<template>
  <section ref="banner" class="bonnie-sky" aria-label="云上来风">
    <iframe
      ref="scene"
      :src="artwork"
      class="scene"
      sandbox="allow-same-origin"
      title="银发的邦妮倚坐在钢梁上，望着云海与飞行器，迎风轻晃着脚。"
      tabindex="-1"
      @load="syncPlayback"
    ></iframe>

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
        <svg viewBox="0 0 44 26" fill="none" aria-hidden="true">
          <path d="M22 0 25 10 44 13 25 16 22 26 19 16 0 13 19 10Z" fill="currentColor" />
          <ellipse cx="22" cy="13" rx="17" ry="5" transform="rotate(-32 22 13)" stroke="currentColor" />
        </svg>
        <span>角色图鉴</span><span lang="en">Nº {{ String(character.order).padStart(2, '0') }}</span>
      </div>
      <div class="title">
        <div class="name">{{ character.name }}</div>
        <svg class="signature" viewBox="0 0 394 99" role="img" :aria-label="bonnie.enName">
          <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
            <!-- Bonnie -->
            <path pathLength="1" stroke-width="3.8" d="M11 49C-3 24 74-3 79 17Q83 32 38 44C102 25 73 82 8 82M55 15Q40 32 18 77" />
            <path pathLength="1" stroke-width="3" d="M94 45C86 39 65 72 79 72 91 72 105 44 94 46 85 51 99 66 116 44L100 70Q136 31 129 49C116 78 127 70 148 42L132 67Q166 29 160 46C146 73 160 67 176 42 155 78 182 59 194 44 214 20 172 48 183 59Q192 67 216 42M181 32l4-5" />
            <!-- Flynn -->
            <path transform="translate(14)" pathLength="1" stroke-width="3.6" d="M211 32Q202 16 290 7M255 13Q236 37 215 78M214 49Q230 41 264 39" />
            <path pathLength="1" transform="translate(14)" stroke-width="3" d="M242 56C274 33 294-6 271 18 258 32 231 87 285 32 262 75 297 45 302 29 290 54 262 104 253 89 248 79 297 54 326 26L311 53Q348 12 343 30C331 58 343 53 359 25L345 50Q374 16 370 30Q359 53 376 42" />
          </g>
          <path d="M35 97Q109 70 213 68 126 75 42 98Z" fill="currentColor" />
        </svg>
        <div class="persona"><b>{{ character.role }}</b>{{ bonnie.raceLabel }}</div>
      </div>
      <a class="jump" href="#design">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M10 2v15m-6-6 6 6 6-6" />
        </svg>
        浏览设定
      </a>
    </div>

    <div class="controls">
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
  </section>
</template>

<style scoped>
.bonnie-sky {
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
.bonnie-sky .jump {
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
.bonnie-sky .jump:hover { color: var(--glint); }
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
.controls :is(button, a):hover { color: var(--glint); background: #07162b61; }
.bonnie-sky :focus-visible { outline-color: #fff; }
@media (prefers-reduced-motion: no-preference) {
  .signature g path {
    stroke-dasharray: 1;
    animation: sign .34s ease-out backwards;
  }
  .signature g path:nth-child(2) { animation-delay: .25s; }
  .signature g path:nth-child(3) { animation-delay: .56s; }
  .signature g path:nth-child(4) { animation-delay: .77s; }
  .signature > path { animation: underline .26s 1s ease-out backwards; }
  .jump svg { transition: transform .22s; }
  .jump:hover svg { transform: translateY(4px); }
}
@keyframes sign { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes underline { from { transform: scaleX(0); } }
.bonnie-sky:fullscreen { background: #09121e; margin: 0; }
.bonnie-sky:fullscreen .cover { display: none; }
.bonnie-sky:fullscreen .scene { width: 100%; height: 100%; }
.bonnie-sky:fullscreen .controls { bottom: max(20px, env(safe-area-inset-bottom)); }
@media (max-width: 760px) {
  .bonnie-sky:not(:fullscreen) { aspect-ratio: 1.14; }
  .bonnie-sky:not(:fullscreen) .scene { height: 78%; right: auto; left: -3%; }
  .cover {
    background: linear-gradient(to top, var(--ink) 22%, transparent 32%);
    padding: 0;
  }
  .plate, .bonnie-sky .jump, .chart { display: none; }
  .title { top: auto; bottom: 5cqw; left: 5%; transform: none; }
  .name { font-size: 7.6cqw; }
  .signature { position: absolute; margin: 0; left: 43cqw; top: -1.6cqw; width: 39cqw; }
  .persona { font-size: max(12px, 2.95cqw); margin-top: 2.25cqw; }
  .bonnie-sky:not(:fullscreen) .controls { right: 3cqw; top: 3cqw; bottom: auto; }
  .controls a, .controls button { width: 44px; }
}
@media (max-width: 480px) {
  .bonnie-sky:not(:fullscreen) { aspect-ratio: .84; }
  .bonnie-sky:not(:fullscreen) .scene { left: -13%; }
  .title { bottom: 6cqw; }
  .name { font-size: 8.8cqw; }
  .signature { top: -.3cqw; left: 49cqw; width: 39cqw; }
  .persona { font-size: max(12px, 3.45cqw); margin-top: 3cqw; }
}
</style>
