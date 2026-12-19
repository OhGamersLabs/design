<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import catalog from '../../data/bonnie-live2d.json'

type Rig = Awaited<ReturnType<typeof import('./scene.mjs').prepareScene>>
type Action = 'wind' | 'blink' | 'leg' | 'reset'

const base = withBase('/site/live2d/bonnie/')
const panel = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const playButton = ref<HTMLButtonElement>()
const cancelButton = ref<HTMLButtonElement>()
const pauseButton = ref<HTMLButtonElement>()
const playback = ref<'idle' | 'loading' | 'playing' | 'paused' | 'error'>('idle')
const started = computed(() => playback.value === 'playing' || playback.value === 'paused')
const progress = ref(0)
const problem = ref('')
const canExpand = ref(false)
const expanded = ref(false)
let rig: Rig | undefined
let request: AbortController | undefined
let viewport: IntersectionObserver | undefined
let size: ResizeObserver | undefined
let inView = true
let frame = 0
let lastTick = 0

function tick(now: number) {
  if (!rig || playback.value !== 'playing' || document.hidden || !inView) return
  rig.draw(Math.max(0, Math.min((now - lastTick) / 1000, 0.08)))
  lastTick = now
  frame = requestAnimationFrame(tick)
}

function syncPlayback() {
  cancelAnimationFrame(frame)
  if (playback.value === 'playing' && !document.hidden && inView) {
    lastTick = performance.now()
    frame = requestAnimationFrame(tick)
  }
}

function release() {
  cancelAnimationFrame(frame)
  request?.abort()
  request = undefined
  rig?.dispose()
  rig = undefined
}

async function stop(message = '') {
  playback.value = message ? 'error' : 'idle'
  problem.value = message
  release()
  if (panel.value && document.fullscreenElement === panel.value) await document.exitFullscreen().catch(() => {})
  await nextTick()
  playButton.value?.focus({ preventScroll: true })
}

async function start() {
  if (playback.value === 'loading' || started.value) return
  const bounds = panel.value?.getBoundingClientRect()
  if (bounds && (bounds.bottom > window.innerHeight || bounds.top < 120)) {
    panel.value?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }
  playback.value = 'loading'
  progress.value = 0
  const controller = new AbortController()
  request = controller
  const { signal } = controller
  try {
    await nextTick()
    if (signal.aborted || !canvas.value) return
    cancelButton.value?.focus({ preventScroll: true })
    if (!window.WebGL2RenderingContext || !window.createImageBitmap) {
      return stop('此浏览器不支持交互播放。可在支持 WebGL 2 的浏览器中打开。')
    }
    const { prepareScene } = await import('./scene.mjs')
    if (signal.aborted) return
    const scene = await prepareScene(canvas.value, base, signal, (done: number, total: number) => {
      if (!signal.aborted) progress.value = Math.floor(done * 100 / total)
    })
    if (signal.aborted) return scene.dispose()
    rig = scene
    playback.value = 'playing'
    syncPlayback()
    await nextTick()
    pauseButton.value?.focus({ preventScroll: true })
  } catch (error) {
    if (!signal.aborted) stop(error instanceof Error && /WebGL/.test(error.message)
      ? '无法启动 WebGL 2，请检查浏览器的硬件加速设置。'
      : '画面加载中断，请重试。')
  }
}

function toggle() {
  playback.value = playback.value === 'playing' ? 'paused' : 'playing'
  syncPlayback()
}

function trigger(action: Action) {
  rig?.action(action)
  if (playback.value === 'paused') {
    if (action === 'reset') rig?.draw(0)
    else toggle()
  }
}

function move(e: PointerEvent) {
  if (!rig || !canvas.value || playback.value !== 'playing') return
  const r = canvas.value.getBoundingClientRect()
  rig.pointer((e.clientX - r.left) * 2 / r.width - 1, (e.clientY - r.top) * 2 / r.height - 1)
}

function contextLost(e: Event) {
  if (e.target === canvas.value && (started.value || playback.value === 'loading')) stop('图形资源已释放，请重新播放。')
}

async function fullscreen() {
  if (!panel.value) return
  try {
    if (document.fullscreenElement === panel.value) await document.exitFullscreen()
    else await panel.value.requestFullscreen()
  } catch { canExpand.value = false }
}

function viewportChanged() {
  expanded.value = document.fullscreenElement === panel.value
  if (playback.value === 'paused') rig?.draw(0)
}

onMounted(() => {
  if (!panel.value) return
  canExpand.value = Boolean(document.fullscreenEnabled && panel.value.requestFullscreen)
  document.addEventListener('fullscreenchange', viewportChanged)
  document.addEventListener('visibilitychange', syncPlayback)
  viewport = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    syncPlayback()
  })
  viewport.observe(panel.value)
  size = new ResizeObserver(viewportChanged)
  size.observe(panel.value)
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', syncPlayback)
  document.removeEventListener('fullscreenchange', viewportChanged)
  viewport?.disconnect()
  size?.disconnect()
  release()
})
</script>

<template>
  <section ref="panel" class="pillar" aria-labelledby="live2d">
    <div class="stage" :aria-busy="playback === 'loading'">
      <img v-show="!started" :src="base + catalog.poster" width="1600" height="900" alt="邦妮靠着钢柱坐在横梁上，望向云海中的航迹" loading="lazy" />
      <canvas v-if="playback === 'loading' || started" ref="canvas" :class="{ ready: started }" role="img"
        aria-label="倚柱远眺，邦妮的头发和衣摆随风摆动，远处的飞船穿过云层"
        @pointermove="move" @pointerleave="rig?.pointer(0, 0)" @webglcontextlost="contextLost" />
      <button v-if="!started && playback !== 'loading'" ref="playButton" type="button" class="play" @click="start">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M3 2v14l13-7z"/></svg>
        {{ playback === 'error' ? '重新播放' : '播放 Live2D' }}
      </button>
      <div v-if="playback === 'loading'" class="loading">
        <progress :value="progress" max="100" aria-label="加载进度" />
        <span>加载中 {{ progress }}%</span>
        <button ref="cancelButton" type="button" @click="stop()">取消</button>
      </div>
    </div>
    <div v-if="started" class="controls" role="group" aria-label="倚柱远眺播放控制">
      <button ref="pauseButton" type="button" class="primary" @click="toggle">{{ playback === 'paused' ? '播放' : '暂停' }}</button>
      <button type="button" @click="trigger('wind')">阵风</button>
      <button type="button" @click="trigger('blink')">眨眼</button>
      <button type="button" @click="trigger('leg')">摆腿</button>
      <button type="button" @click="trigger('reset')">复位</button>
      <button v-if="canExpand" type="button" class="expand" :aria-label="expanded ? '退出全屏' : '全屏'" @click="fullscreen">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path :d="expanded ? 'M7 1v6H1m12-6v6h6M7 19v-6H1m12 6v-6h6' : 'M2 8V2h6m4 0h6v6M2 12v6h6m4 0h6v-6'"/>
        </svg>
      </button>
      <button type="button" @click="stop()">关闭</button>
    </div>
    <div v-else class="note" role="status">
      <span v-if="playback === 'error'">{{ problem }}</span>
      <span v-else>点击播放后加载约 {{ Math.round(catalog.bytes / 1048576) }} MB。移动鼠标或横向滑动画面，查看视差效果。</span>
    </div>
  </section>
</template>

<style scoped>
.pillar { min-width: 0; margin: 0 auto 24px; width: min(100%, 1152px); color: var(--bunny-ink); scroll-margin-top: 116px; max-width: max(600px, calc((100svh - 286px) * 16 / 9)); }
@media (max-height: 560px) {
  .pillar { max-width: max(256px, calc((100svh - 198px) * 16 / 9)); }
}
@media (max-width: 959px) {
  .pillar { scroll-margin-top: 52px; }
}
@media (max-width: 959px) and (max-height: 560px) {
  .pillar { max-width: max(256px, calc((100svh - 132px) * 16 / 9)); }
}
.stage { aspect-ratio: 16 / 9; position: relative; overflow: hidden; background: #233d54; }
.stage img, .stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; margin: 0; }
.stage canvas { visibility: hidden; touch-action: pan-y pinch-zoom; }
.stage canvas.ready { visibility: visible; }
.pillar button { font: inherit; font-weight: 600; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.pillar button:focus-visible { outline: 3px solid #ffbd69; outline-offset: -3px; }
.play, .loading { position: absolute; bottom: 6%; right: 4%; display: flex; align-items: center; gap: 10px; background: #141c28ee; color: white; border-radius: 32px; border: 1px solid #ffffff88; box-shadow: 0 3px 14px #15213740; }
.play { padding: 10px 20px; }
.play svg { color: #ffb16c; }
.play:hover { background: #091524; }
.loading { padding-inline: 16px; font-size: 14px; }
.loading progress { width: clamp(36px, 10vw, 126px); accent-color: #ffb16c; }
.loading button { color: #ffca92; }
.note { font-size: 14px; line-height: 1.65; padding: 12px 0; color: var(--bunny-ink-2); }
.controls { background: #151f2a; color: #f8f4e9; display: flex; gap: 6px; padding: 8px; font-size: 14px; align-items: center; flex-wrap: wrap; }
.controls button { padding: 0 16px; border-radius: 5px; }
.controls button:hover { background: #37465c; }
.controls .primary { color: #151f2a; background: #ffc383; }
.controls .primary:hover { background: #ffad5d; }
.controls .expand { margin-left: auto; }
.pillar:fullscreen { margin: 0; width: 100%; max-width: none; background: #0f161f; display: flex; align-items: center; justify-content: center; flex-direction: column; }
.pillar:fullscreen .stage, .pillar:fullscreen .controls { width: min(100%, calc((100dvh - 70px) * 16 / 9)); }
.pillar:fullscreen .note { color: #fff; }
@media (max-width: 600px), (max-height: 500px) {
  .play { padding: 7px 13px; font-size: 14px; }
  .controls { gap: 0; padding: 4px 0; font-size: 13px; }
  .controls button { padding: 0 4px; flex: 1 1 auto; min-width: 36px; }
  .note { font-size: 13px; }
}
</style>
