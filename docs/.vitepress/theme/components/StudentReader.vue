<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as book } from '../../data/student.data.mjs'

const { pages, scenes } = book
const index = ref(0)
const sheet = computed(() => pages[index.value])
const scene = computed(() => scenes.findLast(s => s.at <= sheet.value.page))
const scrolling = ref(false)
const stage = ref<HTMLDivElement>()
const catalog = ref<HTMLDialogElement>()
const zoom = ref<HTMLDialogElement>()
const zoomed = ref(0)
const browsing = ref(false)
let touch: Touch | undefined
let frame = 0

function select(n: number) {
  index.value = Math.max(0, Math.min(n, pages.length - 1))
  const hash = '#p-' + sheet.value.page
  if (location.hash !== hash) history.replaceState(history.state, '', hash)
}
function turn(n: number) {
  select(n)
  if (scrolling.value && stage.value) {
    const node = stage.value.children[index.value] as HTMLElement
    stage.value.scrollTop = node.offsetTop
  }
}
function followHash() {
  const match = location.hash.match(/^#p-(\d{1,2})$/)
  if (match) turn(Number(match[1]) - 1) // The two final pages share a sheet.
}
async function switchMode() {
  scrolling.value = !scrolling.value
  await nextTick()
  turn(index.value)
}
function onScroll() {
  if (!scrolling.value || frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const el = stage.value
    if (!el || !scrolling.value) return
    const last = el.scrollHeight - el.scrollTop - el.clientHeight < 2
    const line = el.scrollTop + Math.min(160, el.clientHeight / 3)
    const n = last ? pages.length - 1 : Array.from(el.children).findLastIndex(node => (node as HTMLElement).offsetTop <= line)
    if (n >= 0 && n !== index.value) select(n)
  })
}
async function showCatalog() {
  browsing.value = true
  await nextTick()
  catalog.value?.showModal()
  catalog.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'center' })
}
function choose(n: number) {
  catalog.value?.close()
  turn(n)
}
function enlarge(n: number) {
  zoomed.value = n
  zoom.value?.showModal()
  if (zoom.value) zoom.value.scrollTop = zoom.value.scrollLeft = 0
}
function onKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (document.querySelector('dialog[open], .VPLocalSearchBox, .VPNavScreen') ||
    (event.target as HTMLElement)?.closest('input, textarea, select, [contenteditable=true]')) return
  const targets = { ArrowRight: index.value + 1, ArrowLeft: index.value - 1, Home: 0, End: pages.length - 1 }
  if (Object.hasOwn(targets, event.key)) {
    event.preventDefault()
    turn(targets[event.key as keyof typeof targets])
  }
}
function swipe(event: TouchEvent) {
  const start = touch
  touch = undefined
  if (!start || scrolling.value || event.touches.length) return
  const end = event.changedTouches[0]
  const dx = end.clientX - start.clientX
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5) {
    if (event.cancelable) event.preventDefault()
    turn(index.value + (dx < 0 ? 1 : -1))
  }
}
onMounted(() => {
  followHash()
  window.addEventListener('hashchange', followHash)
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('hashchange', followHash)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <main id="reader" class="reader" data-page-content>
    <aside>
      <div class="byline">
        <a :href="withBase('/story/')">← 主线故事</a>
        <span>{{ book.status }}</span>
      </div>
      <h1>{{ book.title }}</h1>
      <p class="credit">零点之下 · 第一话</p>
      <p class="counts">{{ book.pageCount }} 页　{{ scenes.length }} 场　{{ book.panels }} 格</p>
      <nav aria-label="场次">
        <button v-for="item in scenes" :key="item.at" :aria-current="scene === item ? 'step' : undefined" @click="turn(item.at - 1)">
          <small>{{ String(item.at).padStart(2, '0') }}</small>{{ item.name }}<span>{{ item.time }}</span>
        </button>
      </nav>
      <p class="note">画中区号、日照和巨柱沿用早期审阅稿。现行街区与展场见<a :href="withBase('/world/starport')">白塔山城 ↗</a></p>
    </aside>
    <section aria-label="彩漫阅读">
      <div class="tools">
        <div class="scene">{{ scene.name }}<small>　/　{{ sheet.title }}</small></div>
        <button aria-haspopup="dialog" @click="showCatalog">目录</button>
        <button :aria-pressed="scrolling" @click="switchMode">{{ scrolling ? '单页阅读' : '连续阅读' }}</button>
        <button aria-haspopup="dialog" @click="enlarge(index)">放大</button>
      </div>
      <div ref="stage" class="stage" :class="{ strip: scrolling }" @scroll.passive="onScroll"
        @touchstart.passive="touch = $event.touches.length === 1 ? $event.touches[0] : undefined"
        @touchcancel="touch = undefined" @touchend="swipe">
        <button v-for="item in scrolling ? pages : [sheet]" :key="item.page" class="paper"
          :class="{ double: item.span === 2 }" :aria-label="'放大第 ' + item.label + ' 页'" @click="enlarge(item.page - 1)">
          <img :src="withBase(item.image)" :width="1010 * item.span" height="1515" :loading="scrolling ? 'lazy' : 'eager'"
            :alt="book.title + ' · 第 ' + item.label + ' 页 · ' + item.title" draggable="false">
        </button>
      </div>
      <nav class="pager" aria-label="翻页">
        <button :disabled="index === 0" @click="turn(index - 1)">← 上页</button>
        <input type="range" aria-label="跳到指定页" min="1" :max="pages.length" :value="sheet.page"
          :aria-valuetext="'第 ' + sheet.label + ' 页'" @input="turn(Number(($event.target as HTMLInputElement).value) - 1)">
        <output>{{ sheet.label }} / {{ book.pageCount }}</output>
        <button :disabled="index === pages.length - 1" @click="turn(index + 1)">下页 →</button>
      </nav>
    </section>

    <dialog ref="catalog" aria-labelledby="catalog-title" @close="browsing = false">
      <header><strong id="catalog-title">{{ book.title }} · 目录</strong><button autofocus @click="catalog?.close()">关闭 ×</button></header>
      <div v-if="browsing" class="catalog">
        <template v-for="(item,i) in pages" :key="item.page">
          <h2 v-if="scenes.some(s => s.at === item.page)">{{ scenes.find(s => s.at === item.page).name }}</h2>
          <button :class="{ double: item.span === 2 }" :aria-current="index === i ? 'page' : undefined" @click="choose(i)">
            <img :src="withBase(item.thumb)" :width="item.span === 2 ? 365 : 182" height="273" loading="lazy" alt="">
            {{ item.label }} · {{ item.title }}
          </button>
        </template>
      </div>
    </dialog>
    <dialog ref="zoom" class="zoom" aria-label="放大阅读">
      <button autofocus @click="zoom?.close()">收起 ×</button>
      <img :src="withBase(pages[zoomed].image)" :alt="pages[zoomed].title" @click="zoom?.close()">
    </dialog>
  </main>
</template>

<style scoped>
.reader {
  --red: #a63120;
  width: min(100%, 1540px);
  margin: auto;
  display: grid;
  grid-template-columns: clamp(240px, 23vw, 330px) minmax(0, 1fr);
  height: calc(100vh - var(--vp-nav-height));
  height: calc(100dvh - var(--vp-nav-height));
  min-height: 570px;
  scroll-margin-top: var(--vp-nav-height);
}
aside { padding: clamp(16px,3vw,44px) var(--bunny-pad); display: flex; flex-direction: column; gap: 6px; overflow: auto; }
.byline, .tools, .pager, header, aside button { display: flex; align-items: center; }
.byline, header { justify-content: space-between; }
.byline a, .byline span { font-size: 13px; }
.byline span { border: 1px solid currentColor; padding: 1px 6px; color: var(--red); letter-spacing: .04em; }
h1 { margin: 14px 0 0; font: 800 clamp(34px, 3.3vw, 48px)/1.3 var(--artbook-serif); }
.credit { letter-spacing: .13em; font-weight: 600; font-size: 14px; }
.counts, small, output { font: 13px/1.6 ui-monospace, monospace; }
.counts, .note, small, aside button span { color: var(--bunny-ink-2); }
aside nav { margin: clamp(12px, 3vh, 32px) 0; border-top: 1px solid var(--bunny-rule-strong); }
aside button { width: 100%; padding: clamp(6px, 1.35vh, 16px) 0; font-size: 15px; gap: 12px; border-bottom: 1px solid var(--bunny-rule); }
aside button span { margin-left: auto; font-size: 12px; }
aside [aria-current] { font-weight: bold; }
aside [aria-current], aside [aria-current] small, button:hover:not(:disabled), a:hover, .note a { color: var(--red); }
.note { font-size: 13px; line-height: 1.8; margin-top: auto; }
.note a { white-space: nowrap; text-decoration: underline; text-underline-offset: 4px; }
section { min-height: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; background: #eee9df; border-inline: 1px solid var(--bunny-rule); }
.tools, .pager { padding: 4px clamp(12px,2.4vw,36px); gap: 20px; font-size: 14px; }
.tools button, .pager button, header button { padding: 10px 0; font-weight: 600; flex-shrink: 0; }
.scene { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-right: auto; }
.tools [aria-pressed=true] { color: var(--red); }
.pager button:disabled { opacity: .42; cursor: default; }
input { flex: 1; min-width: 30px; height: 36px; accent-color: var(--red); cursor: pointer; }
.stage { position: relative; display: grid; place-items: center; padding: 0 10px; grid-template-rows: minmax(0,1fr); overflow: hidden; }
.paper { display: flex; justify-content: center; align-items: center; max-width: 100%; width: 100%; height: 100%; min-height: 0; cursor: zoom-in; }
.paper img { max-width: 100%; height: auto; width: auto; max-height: 100%; box-shadow: 0 4px 22px #2c251723; object-fit: contain; }
.strip { display: block; overflow: auto; overscroll-behavior: contain; }
.strip .paper { max-width: 760px; margin: 0 auto 12px; height: auto; }
.strip img { width: 100%; }
.strip .paper.double { max-width: 1320px; margin-bottom: 0; }
dialog { position: fixed; padding: 0; border: none; color: inherit; background: var(--bunny-table); width: min(920px, 95vw); max-height: 88dvh; margin: auto; overscroll-behavior: contain; }
dialog::backdrop { background: #161510ae; }
header { position: sticky; top: 0; z-index: 1; padding: 4px 20px; border-bottom: 1px solid var(--bunny-rule); background: var(--bunny-table); }
.catalog { display: grid; grid-template-columns: repeat(auto-fill,minmax(108px,1fr)); gap: 10px 16px; padding: 8px 20px 24px; }
.catalog h2 { grid-column: 1/-1; margin: 12px 0 2px; font: 700 20px/1.5 var(--artbook-serif); }
.catalog button { font-size: 12px; text-align: start; align-self: start; }
.catalog img { width: 100%; height: auto; margin-bottom: 5px; }
.catalog .double { grid-column: span 2; }
.catalog [aria-current] img, .catalog button:hover img { outline: 2px solid var(--red); }
.zoom { max-width: 100vw; max-height: 100dvh; width: 100vw; height: 100dvh; background: #24231f; }
.zoom button { position: fixed; top: 12px; right: 16px; padding: 9px 18px; background: var(--bunny-table); font-size: 14px; box-shadow: 0 2px 14px #16151050; }
.zoom img { margin: auto; max-width: none; cursor: zoom-out; }
:global(body:has(.reader dialog[open])) { overflow: hidden; }
@media (min-width: 841px) and (min-height: 621px) {
  aside {
    --red: #ffbf7a;
    --bunny-ink-2: #c7d3e2;
    --bunny-rule-strong: #fff5;
    --bunny-rule: #fff2;
    color: #fffaf1;
    background: linear-gradient(150deg, #233957, #101e31 55%);
  }
  aside button:hover:not(:disabled) { color: var(--red); }
}
@media (max-width: 840px), (max-height: 620px) {
  .reader { grid-template-columns: minmax(0,1fr); grid-template-rows: auto minmax(0,1fr); min-height: 460px; }
  aside { display: grid; overflow: visible; grid-template-columns: 1fr auto; gap: 4px 10px; padding: 10px 14px; }
  h1 { font-size: 24px; grid-row: 1; grid-column: 1; margin: 0; }
  .byline { gap: 12px; grid-column: 2; }
  .byline a, .byline span { font-size: 12px; }
  .note { font-size: 12px; grid-column: 1/-1; line-height: 1.45; }
  .credit, .counts, aside nav { display: none; }
  .tools, .pager { font-size: 13px; gap: 14px; padding: 0 12px; }
  .stage { padding-inline: 0; }
}
@media (max-width: 420px) {
  .tools, .pager { gap: 10px; padding: 0 8px; }
  small, output { font-size: 12px; }
  .scene small { display: none; }
}
</style>
