<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import film from '../../data/bonnie-pv.json'

const emit = defineEmits<{ visibility: [open: boolean] }>()
const trigger = ref<HTMLButtonElement>()
const theatre = ref<HTMLDialogElement>()
const player = ref<HTMLVideoElement>()
const open = ref(false)
const started = ref(false)
const failed = ref(false)
const quality = ref<keyof typeof film.copies>('1080p')
const current = ref(0)
const selected = computed(() => film.copies[quality.value])
const source = computed(() => withBase('/media/bonnie/' + selected.value.file))
const thumbnail = withBase('/site/films/bonnie/ticket.webp')
const poster = withBase('/site/films/bonnie/cover.webp')
const active = computed(() => film.chapters.findLastIndex(chapter => chapter.at <= current.value + .001))
let resumeAt = 0

function clock(seconds: number) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map(value => String(value).padStart(2, '0')).join(':')
}

function play() {
  const video = player.value!
  // Keep browser controls available if the device requires a second tap.
  video.play().catch(() => { if (video.error && open.value && started.value) failed.value = true })
}

function loadFilm(at = 0, autoplay = true) {
  const video = player.value!
  resumeAt = current.value = at
  started.value = true
  failed.value = false
  // A paused quality switch still needs a decoded frame at the current position.
  video.preload = autoplay ? 'none' : 'auto'
  video.src = source.value
  if (autoplay) play()
}

function seek(at: number) {
  const video = player.value!
  if (!started.value || failed.value) return loadFilm(at)
  resumeAt = current.value = at
  if (video.readyState >= 1) video.currentTime = at
  play()
}

function restorePosition() {
  if (resumeAt) player.value!.currentTime = resumeAt
}

function updatePosition() {
  const video = player.value!
  // Changing src queues a final timeupdate at 0 before the new metadata arrives.
  if (video.readyState >= 1 && !failed.value) current.value = video.currentTime
}

function changeQuality() {
  const video = player.value!
  updatePosition()
  if (started.value) loadFilm(current.value, !video.paused || failed.value)
}

function startFilm() {
  loadFilm()
  nextTick(() => player.value?.focus())
}

function show(autoplay: boolean) {
  if (open.value) return
  quality.value = window.matchMedia('(max-width: 760px), (max-height: 500px)').matches ? '720p' : '1080p'
  open.value = true
  emit('visibility', true)
  theatre.value!.showModal()
  if (autoplay) startFilm()
  else theatre.value!.querySelector<HTMLButtonElement>('.start')?.focus()
}

function stop() {
  open.value = false
  const video = player.value
  if (video && started.value) {
    video.pause()
    video.removeAttribute('src')
    video.preload = 'none'
    video.load()
  }
  started.value = failed.value = false
  resumeAt = current.value = 0
}

function onClose() {
  stop()
  emit('visibility', false)
  if (location.hash === '#pv')
    history.replaceState(history.state, '', location.pathname + location.search)
  trigger.value?.focus({ preventScroll: true })
}

function followLink() {
  if (location.hash === '#pv') show(false)
  else if (open.value) theatre.value?.close()
}

onMounted(() => {
  followLink()
  window.addEventListener('hashchange', followLink)
})
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', followLink)
  stop()
})
</script>

<template>
  <button ref="trigger" type="button" class="film-ticket" aria-haspopup="dialog"
          :aria-label="'播放邦妮角色 PV《' + film.title + '》，' + clock(film.duration)" @click="show(true)">
    <span class="still"><img :src="thumbnail" width="480" height="270" alt="" /></span>
    <span class="credit">
      <span class="kicker">角色 PV <time>{{ clock(film.duration) }}</time></span>
      <span class="film-name">{{ film.title }}</span>
    </span>
    <span class="play-mark" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M5 2.6 18 10 5 17.4Z" fill="currentColor" /></svg></span>
  </button>

  <dialog ref="theatre" class="bonnie-film" aria-labelledby="film-title"
          @close="onClose" @click.self="theatre?.close()">
    <div class="projection">
      <div class="marquee">
        <div class="heading"><span>邦妮 · 角色 PV</span><strong id="film-title">{{ film.title }}</strong></div>
        <select v-model="quality" aria-label="清晰度" @change="changeQuality">
          <option value="1080p">1080p</option>
          <option value="720p">720p</option>
        </select>
        <button class="leave" type="button" aria-label="关闭影片，返回设定" title="关闭影片" autofocus @click="theatre?.close()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 4 16 16M20 4 4 20"/></svg>
        </button>
      </div>
      <div class="screen">
        <video ref="player" :aria-label="'邦妮角色 PV · ' + film.title" playsinline :controls="started && !failed" preload="none"
               :style="open ? { background: 'transparent url(' + thumbnail + ') center / cover' } : undefined"
               :poster="open ? poster : undefined" @loadedmetadata="restorePosition"
               @timeupdate="updatePosition" @error="failed = open && started">
          <template v-if="open">
            <track kind="captions" srclang="zh" label="中文" :src="withBase('/site/films/bonnie/zh.vtt')" />
            <track kind="captions" srclang="en" label="English" :src="withBase('/site/films/bonnie/en.vtt')" />
          </template>
        </video>
        <button v-if="!started" type="button" class="start" aria-label="播放正片" @click="startFilm">
          <span class="start-label">
            <span class="play-mark"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.6 18 10 5 17.4Z" fill="currentColor" /></svg></span>
            播放正片 <time>{{ clock(film.duration) }}</time>
          </span>
        </button>
        <div v-if="failed" class="recovery" role="alert">
          <span>影片加载失败</span>
          <button type="button" @click="loadFilm(current)">重新播放</button>
          <a :href="source" target="_blank" rel="noopener">单独打开影片 ↗</a>
        </div>
      </div>
      <div class="cues" role="group" aria-label="跳到影片段落">
        <button v-for="(chapter, index) in film.chapters" :key="chapter.at" type="button"
                :aria-current="active === index ? 'time' : undefined" @click="seek(chapter.at)">
          <time>{{ clock(chapter.at) }}</time><span>{{ chapter.name }}</span>
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.film-ticket {
  --gold: #ffb462;
  position: absolute;
  left: 4.2cqw;
  bottom: 3.3cqw;
  width: 28cqw;
  padding: 0;
  display: grid;
  grid-template-columns: 41% 1fr auto;
  align-items: center;
  gap: 1.1cqw;
  color: #fffbef;
  background: linear-gradient(100deg, #192f47, #0b192af0);
  text-align: left;
  border: 1px solid #e9b37c80;
}
.still { overflow: hidden; aspect-ratio: 16 / 10; }
.still img { width: 100%; height: 100%; object-fit: cover; object-position: 70% center; }
.credit { display: grid; gap: .5cqw; white-space: nowrap; }
.kicker { display: flex; align-items: center; gap: .8em; font-size: max(11px, .9cqw); color: var(--gold); letter-spacing: .09em; }
.kicker time { font: 500 1em/1.1 var(--vp-font-family-mono); letter-spacing: 0; padding-left: .8em; border-left: 1px solid #ffffff40; color: #f2e6d5; }
.film-name { font: 700 max(13px, 1.33cqw)/1.35 var(--artbook-serif); }
.play-mark {
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1px solid currentColor;
  color: var(--gold);
  width: max(26px, 2.65cqw);
  aspect-ratio: 1;
}
.play-mark svg { width: 42%; }
.film-ticket .play-mark { margin-right: 1.25cqw; }
:is(.film-ticket, .start):is(:hover, :focus-visible) .play-mark {
  background: var(--gold);
  color: #111f31;
  border-color: var(--gold);
}
.film-ticket:hover { border-color: var(--gold); }
.film-ticket:focus-visible, .bonnie-film :focus-visible { outline: 2px solid white; outline-offset: 2px; }
@media (prefers-reduced-motion: no-preference) {
  .still img { transition: transform .35s; }
  .film-ticket:hover img { transform: scale(1.06); }
}
@media (min-width: 761px) and (max-width: 990px) {
  .film-ticket { width: 29.5cqw; grid-template-columns: 34% 1fr auto; gap: .8cqw; }
  .still { aspect-ratio: 1.25; }
  .film-ticket .play-mark { margin-right: .7cqw; }
}
@media (max-width: 760px) {
  .film-ticket {
    position: static;
    width: 100%;
    grid-template-columns: min(35%, 160px) 1fr auto;
    gap: 4%;
    border: 0;
    border-top: 1px solid #ffb46270;
    background: #13273e;
  }
  .still { aspect-ratio: 1.66; }
  .film-name { font-size: clamp(15px, 4.6cqw, 22px); }
  .kicker { font-size: clamp(11px, 3.5cqw, 14px); }
  .credit { gap: 4px; }
  .film-ticket .play-mark { width: clamp(32px, 10cqw, 44px); margin-right: 5cqw; }
  .film-ticket:focus-visible { outline-offset: -3px; }
}

:global(html:has(dialog.bonnie-film[open])) { overflow: hidden; }
.bonnie-film {
  --gold: #ffb462;
  --top: 62px;
  --bottom: 76px;
  position: fixed;
  inset: 0;
  margin: auto;
  padding: 0;
  border: 0;
  width: min(94vw, 1480px, calc((100dvh - var(--top) - var(--bottom) - 42px) * 16 / 9));
  max-width: none;
  max-height: 100dvh;
  background: #101e31;
  color: #fffbef;
  overflow-y: auto;
  overscroll-behavior: contain;
  color-scheme: dark;
}
.bonnie-film::backdrop { background: rgb(4 11 21 / 94%); }
.marquee, .heading, .leave { display: flex; align-items: center; }
.marquee { min-height: var(--top); padding-left: 2%; gap: 12px; border-bottom: 1px solid #ffb46259; }
.heading { gap: 1.3em; margin-right: auto; }
.heading span { color: var(--gold); letter-spacing: .12em; font-size: 13px; }
.heading strong { font: 700 21px/1.25 var(--artbook-serif); letter-spacing: .06em; }
.marquee select {
  appearance: auto;
  background-color: #101e31;
  color: #f9f6ee;
  border: none;
  min-height: 44px;
  font: 500 14px var(--vp-font-family-mono);
  cursor: pointer;
}
.leave { width: var(--top); min-height: var(--top); justify-content: center; border-left: 1px solid #fff2; }
.leave svg { width: 22px; }
.leave:hover { color: var(--gold); }
.screen { position: relative; width: 100%; aspect-ratio: 16 / 9; background: #000; }
.screen video { width: 100%; height: 100%; display: block; object-fit: contain; }
.start, .recovery { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.start {
  align-items: flex-end;
  justify-content: flex-start;
  padding: 4%;
  background: linear-gradient(25deg, #07121ee6, transparent 42%);
}
.start-label {
  display: flex;
  align-items: center;
  gap: .8em;
  color: #fff;
  font: 700 clamp(14px, 1.5vw, 22px)/1.2 var(--artbook-serif);
  letter-spacing: .08em;
}
.start-label time { font: 400 .9em var(--vp-font-family-mono); letter-spacing: 0; }
.start .play-mark { background: #101e31df; width: clamp(42px, 5vw, 74px); color: white; }
.bonnie-film .start:focus-visible { outline: 0; }
.start:focus-visible .play-mark { outline: 2px solid white; outline-offset: 3px; }
.recovery { flex-direction: column; gap: 8px; color: white; background: #101e31e8; }
.recovery button { min-height: 42px; padding: 0 22px; color: #101e31; background: var(--gold); }
.recovery a { color: var(--gold); font-size: 14px; }
.cues { display: grid; grid-template-columns: repeat(5, 1fr); }
.cues button {
  position: relative;
  min-height: var(--bottom);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1em;
  font-size: 15px;
  color: #f8f6f1;
  letter-spacing: .05em;
  border-top: 2px solid transparent;
}
.cues button + button { border-left: 1px solid #fff2; }
.cues time { font: 400 .87em var(--vp-font-family-mono); color: #bac6d3; }
.cues button[aria-current] { border-top-color: var(--gold); background: #20324a; }
.cues button:is([aria-current], :hover), .cues button[aria-current] time { color: var(--gold); }
.bonnie-film :is(.cues button, .leave, video):focus-visible { outline-offset: -4px; }
@media (max-width: 900px), (max-height: 660px) {
  .bonnie-film { --top: 50px; --bottom: 62px; }
  .cues button { flex-direction: column; gap: 4px; font-size: 13px; }
  .heading strong { font-size: 17px; }
}
@media (max-width: 660px) {
  .bonnie-film { width: 100%; }
  .marquee { padding-left: 4%; gap: 5px; }
  .heading span { display: none; }
  .heading strong { font-size: 16px; }
  .cues button { font-size: 12px; letter-spacing: 0; }
}
@media (max-height: 500px) and (min-aspect-ratio: 4/3) {
  .bonnie-film {
    --rail: clamp(76px, 13vw, 112px);
    width: min(100vw, calc((100dvh - var(--top) - 1px) * 16 / 9 + var(--rail)));
  }
  .projection { display: grid; grid-template-columns: minmax(0, 1fr) var(--rail); }
  .marquee { grid-column: 1 / -1; }
  .heading span { display: none; }
  .cues { grid-template-columns: 1fr; grid-template-rows: repeat(5, 1fr); }
  .cues button { min-height: 42px; gap: 1px; border-top: 0; border-left: 2px solid transparent; }
  .cues button + button { border-top: 1px solid #fff2; border-left-width: 2px; }
  .cues button[aria-current] { border-left-color: var(--gold); }
}
</style>
