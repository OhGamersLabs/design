<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { withBase } from 'vitepress'
import { loadImage, paint, type HeadModel, type Stage } from './head-canvas'

const modes = {
  drawing: '原画', normal: '法线', depth: '深度', parts: '部件 ID', added: '新增发束', light: '试光', check: '方向检查',
}
type Mode = keyof typeof modes
const downloads = [
  { label: '原画与对齐数据', files: { drawing: '分层原画', normal: '相机空间法线', depth: '16 位逆深度', geometry: '法线与深度 · 对齐' } },
  { label: '可见部件与蒙版', files: { parts: '部件色图', labels: '部件编号', added: '新增发束', views: '视角编号', alpha: '前景', check: '方向分歧' } },
  { label: 'NB3 原图与解码数据', files: { 'source-normal': '原始法线', 'source-depth': '彩虹深度', 'source-parts': '原始分割', 'source-added': '相邻两层分割', prediction: '法线与深度 · 原始预测' } },
]
const model = shallowRef<HeadModel>()
const index = ref(0), mode = ref<Mode>('drawing'), angle = ref(0), part = ref(0)
const stage = computed(() => model.value?.stages[index.value])
const direction = computed(() => angle.value ? model.value?.views[angle.value - 1].label : '全部八向')
const raw = ref(false), wipe = ref(false), split = ref(50)
const hasRaw = computed(() => ['normal', 'depth', 'parts'].includes(mode.value))
const view = ref<HTMLCanvasElement>()
const reference = ref<HTMLCanvasElement>()
const busy = ref(true), failed = ref(false)
const hints = computed(() => ({
  drawing: '选择下方的角度可单独放大。左右键切层，Esc 返回八视图。',
  normal: '粉红朝画面左，青色朝画面右，浅绿朝上，紫色朝下。浅蓝朝向观察者。',
  depth: raw.value ? '原始彩虹深度图，红色近，绿色远。' : '近处亮，远处暗。黑色为背景，只在同一视角内比较前后。',
  parts: raw.value ? '每一层独立分割，原始配色会变化。切回对齐版可按固定编号筛选。' : '点色块单看一个部件，再点一次恢复。编号只覆盖可见区域。',
  added: '白色是这一层新增发束的可见部分。切换角度查看它从哪里露出来。',
  light: '在图上移动指针或拖动试光。八个视角共用一个光照方向。',
  check: '红色表示法线与深度推算的坡向在局部有分歧。没有标红的区域也可能缺少有效样本。',
})[mode.value])
const visible = computed(() => {
  const id = mode.value === 'added' ? index.value + 5 : part.value
  if (!id || !stage.value) return null
  return angle.value ? stage.value.counts[angle.value - 1][id] : stage.value.counts.reduce((n, row) => n + row[id], 0)
})
const coherence = computed(() => stage.value?.coherence[angle.value - 1])
const label = computed(() => '0' + index.value + ' ' + stage.value?.name + ' · ' + direction.value + ' · ' + modes[mode.value])
const original = (kind: string, row = stage.value!) => withBase(model.value!.downloadBase + row.files[kind].file)
const preview = (kind: string, row = stage.value!) => withBase(model.value!.previewBase + row.previews[kind].file)
const size = (n: number) => n < 1e6 ? Math.ceil(n / 1000) + ' KB' : (n / 1e6).toFixed(1) + ' MB'
const metaUrl = withBase('/catalog/bonnie/head-model.json')

function switchMode(key: Mode) {
  mode.value = key
  raw.value = wipe.value = false
  part.value = 0
}
function pick(i: number) {
  index.value = Math.min(7, Math.max(0, i))
  if (part.value > index.value + 5) part.value = 0
  if (!index.value && mode.value === 'added') switchMode('parts')
  if (!index.value && mode.value === 'drawing') wipe.value = false
}
function shortcut(e: KeyboardEvent) {
  if (e.altKey || e.metaKey || e.ctrlKey || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
  if (e.key === 'ArrowRight') pick(index.value + 1)
  else if (e.key === 'ArrowLeft') pick(index.value - 1)
  else if (/^[0-7]$/.test(e.key)) pick(Number(e.key))
  else if (e.key === 'Escape') { angle.value = part.value = 0; wipe.value = raw.value = false }
  else return
  e.preventDefault()
}

let serial = 0, animation = 0
let relight: ReturnType<typeof paint>
let lx = -0.53, ly = 0.65
function move(event: PointerEvent) {
  if (failed.value || busy.value || (!wipe.value && !relight)) return
  const panel = event.currentTarget as HTMLElement
  if (event.type === 'pointerdown') panel.setPointerCapture(event.pointerId)
  const rect = panel.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width
  if (wipe.value) {
    if (panel.hasPointerCapture(event.pointerId)) split.value = Math.max(0, Math.min(100, 100 * x))
  } else {
    lx = (x - 0.5) * 3
    ly = (0.5 - (event.clientY - rect.top) / rect.height) * 3
    if (!animation) animation = requestAnimationFrame(() => { animation = 0; relight?.(lx, ly) })
  }
}

async function redraw() {
  if (!model.value || !stage.value) return
  const ticket = ++serial
  relight = undefined
  busy.value = true
  failed.value = false
  const m = model.value, row = stage.value, key = mode.value, a = angle.value
  const drawing = (s: Stage) => a ? original('drawing', s) : preview('drawing', s)
  const base = key === 'check' || key === 'drawing' ? drawing(row)
    : key === 'light' ? preview('normal')
    : raw.value ? original('source-' + key)
    : row.previews[key] && !a ? preview(key) : original(key)
  try {
    const other = key === 'drawing' && wipe.value ? m.stages[index.value - 1] : row
    const [art, source, views, ids, flags, previousViews] = await Promise.all([
      loadImage(base), wipe.value ? loadImage(drawing(other)) : undefined,
      a ? loadImage(original('views')) : undefined, part.value ? loadImage(original('labels')) : undefined,
      key === 'check' ? loadImage(original('check')) : undefined,
      a && other !== row ? loadImage(original('views', other)) : undefined,
    ])
    if (ticket !== serial) return
    const paper = key === 'drawing' || key === 'check' || (key === 'depth' && raw.value)
    relight = paint(view.value!, m, row, a, art, paper, views, part.value, ids, flags, key === 'light')
    relight?.(lx, ly)
    if (source) paint(reference.value!, m, other, a, source, true, previousViews ?? views)
  } catch {
    if (ticket === serial) failed.value = true
  } finally {
    if (ticket === serial) busy.value = false
  }
}

async function init() {
  const ticket = ++serial
  failed.value = false
  busy.value = true
  try {
    const response = await fetch(metaUrl)
    if (!response.ok) throw new Error('metadata')
    const data: HeadModel = await response.json()
    if (ticket !== serial) return
    const params = new URLSearchParams(location.search)
    const map = params.get('map')
    if (map && Object.hasOwn(modes, map)) switchMode(map as Mode)
    if (/^[1-8]$/.test(params.get('view') || '')) angle.value = Number(params.get('view'))
    pick(/^0?[0-7]$/.test(params.get('layer') || '') ? Number(params.get('layer')) : 0)
    model.value = data
    await nextTick()
    if (ticket === serial) await redraw()
  } catch {
    if (ticket === serial) { failed.value = true; busy.value = false }
  }
}
watch([index, mode, angle, raw, wipe, part], redraw, { flush: 'post' })
onMounted(init)
onBeforeUnmount(() => { serial++; cancelAnimationFrame(animation) })
</script>

<template>
  <section v-if="model && stage" class="head-study" aria-label="邦妮逐层八视图" @keydown="shortcut">
    <div class="layers" role="group" aria-label="发型层次">
      <button v-for="(s, i) in model.stages" :key="i" :aria-pressed="index === i" @click="pick(i)">
        <small>0{{ i }}</small>{{ s.name }}
      </button>
    </div>
    <div class="sheet">
      <div class="tabs" role="group" aria-label="查看数据">
        <button v-for="(name, key) in modes" :key="key" :aria-pressed="mode === key"
          :disabled="key === 'added' && !index" @click="switchMode(key)">{{ name }}</button>
      </div>
      <div class="desk" :aria-busy="busy" :data-mode="mode" :data-layer="index" :data-angle="angle">
        <div class="plate" :class="{ single: angle, drag: wipe, light: mode === 'light' && !wipe }"
          @pointerdown="move" @pointermove="move">
          <canvas ref="view" role="img" :aria-label="label" />
          <canvas v-if="wipe" ref="reference" class="comparison" aria-hidden="true"
            :style="{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }" />
          <b v-if="wipe" class="divide" :style="{ left: split + '%' }" />
          <div v-if="failed || busy" class="notice" role="status">
            <button v-if="failed" @click="redraw">图像加载失败，重新加载</button>
            <span v-else>正在加载 {{ label }}</span>
          </div>
          <div v-else-if="visible === 0" class="notice empty" role="status">该视角不可见</div>
        </div>
      </div>
      <div class="angles" role="group" aria-label="面向画面的方向">
        <button :aria-pressed="!angle" @click="angle = 0">八视图</button>
        <button v-for="(box, j) in model.views" :key="box.label" :aria-pressed="angle === j + 1"
          @click="angle = j + 1">{{ box.label }}</button>
      </div>
    </div>
    <div class="actions">
      <strong aria-live="polite">0{{ index }}　{{ stage.name }}{{ index === 7 ? ' · 完整' : '' }}</strong>
      <button v-if="hasRaw" :aria-pressed="raw" @click="raw = !raw; part = 0">{{ raw ? '返回对齐版' : 'NB3 原图' }}</button>
      <button v-if="index || mode !== 'drawing'" :aria-pressed="wipe" @click="wipe = !wipe">
        {{ wipe ? '结束对照' : mode === 'drawing' ? '对照上一层' : '对照原画' }}
      </button>
      <a :href="original(mode === 'light' ? 'normal' : raw ? 'source-' + mode : mode)" download>下载 PNG ↓</a>
    </div>
    <label v-if="wipe" class="slider">
      {{ mode === 'drawing' ? '0' + (index - 1) + ' 上一层' : '同层原画' }}
      <input v-model.number="split" type="range" min="0" max="100" aria-label="对照分界线">
      {{ mode === 'drawing' ? '0' + index + ' 当前层' : modes[mode] }}
    </label>
    <div v-if="mode === 'parts' && !raw" class="parts" role="group" aria-label="只看指定部件">
      <button v-for="p in model.palette.slice(1, index + 6)" :key="p.id"
        :aria-pressed="part === p.id" @click="part = part === p.id ? 0 : p.id">
        <i :style="{ background: 'rgb(' + p.rgb.join(',') + ')' }" />{{ p.id }}　{{ p.name.replace(/^0\d /, '') }}
      </button>
    </div>
    <p class="focus">{{ stage.note }}</p>
    <p class="hint">{{ hints }}
      <span v-if="visible !== null">可见面积 {{ visible.toLocaleString('zh-CN') }} px。</span>
      <span v-if="mode === 'check' && coherence">有效采样 {{ coherence.samples.toLocaleString('zh-CN') }} 点，同向 {{ coherence.positive }}%。</span>
    </p>
    <details class="files">
      <summary>下载第 0{{ index }} 层 · {{ stage.name }}<span>PNG / EXR　{{ Object.keys(stage.files).length }} 份</span></summary>
      <div v-for="group in downloads" :key="group.label" class="file-group">
        <strong>{{ group.label }}</strong>
        <div>
          <template v-for="(name, key) in group.files" :key="key">
            <a v-if="stage.files[key]" :href="original(key)" download>
              {{ name }}
              <small>{{ stage.files[key].file.endsWith('exr') ? 'EXR' : 'PNG' }}　{{ size(stage.files[key].bytes) }} ↓</small>
            </a>
          </template>
        </div>
      </div>
      <a :href="metaUrl" download>八层文件索引 · 色表 · SHA-256（JSON）↓</a>
    </details>
  </section>
  <div v-else class="start" role="status">
    <button v-if="failed" @click="init">数据索引加载失败，重新加载</button>
    <span v-else>读取八视图…</span>
  </div>
</template>

<style scoped>
.head-study {
  --ink: #142337;
  --line: #dadad5;
  --rust: #b9410c;
  color: var(--ink);
  margin: 18px 0 30px;
  container-type: inline-size;
}
.start { display: grid; min-height: 40vh; place-items: center }
.head-study button, .head-study a, .files summary {
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  line-height: 1.35;
}
.head-study button { border: 0; padding: 8px 10px; color: inherit; border-radius: 3px; font-weight: 600 }
.head-study button:focus-visible, .head-study a:focus-visible { outline: 3px solid #ed762e; outline-offset: -2px }
.layers { display: grid; grid-template-columns: repeat(8, 1fr); gap: 3px; margin-bottom: 10px }
.layers button { text-align: start; padding: 9px 0 10px 10px; background: #efeee8; border-radius: 0 }
.layers small { display: block; font: bold 12px/1.6 var(--vp-font-family-mono); color: #6d6d6c; letter-spacing: .06em }
.layers button:hover, .actions button:hover, .parts button:hover { background: #ffebd6 }
.layers [aria-pressed="true"], .actions [aria-pressed="true"], .parts [aria-pressed="true"] { color: white; background: var(--ink) }
.layers [aria-pressed="true"] small { color: #ffb364 }
.layers [aria-pressed="true"]:hover, .actions [aria-pressed="true"]:hover, .parts [aria-pressed="true"]:hover { background: #28405f }
.sheet { background: var(--ink); color: #f3f4fb; padding: 0 2px }
.tabs, .angles, .actions, .parts { display: flex; align-items: center; flex-wrap: wrap; gap: 4px }
.tabs, .angles { padding: 6px; justify-content: space-between }
.tabs button, .angles button { flex: 1 1 auto }
.tabs button:hover, .angles button:hover { background: #324257 }
.tabs [aria-pressed="true"], .angles [aria-pressed="true"] { color: #ffc68c; background: #304056 }
.tabs button:disabled { opacity: .38; cursor: default; background: none }
.desk { background: #08111e }
.plate { position: relative; aspect-ratio: 16/9; margin: auto; overflow: hidden; user-select: none }
.plate.single { aspect-ratio: 1; width: min(100%, 68vh, 754px) }
.plate.drag, .plate.light { touch-action: none; cursor: ew-resize }
.plate.light { cursor: crosshair }
.plate canvas { display: block; width: 100%; height: 100% }
.comparison, .divide, .notice { position: absolute; inset: 0 }
.divide { width: 2px; pointer-events: none; background: #ff8539; box-shadow: 0 0 0 1px #2e120699 }
.notice { display: grid; place-content: center; background: #101e31; font-size: 14px; color: #dce4f0 }
.empty { background: transparent; pointer-events: none }
.angles button { font-size: 13px; padding: 8px 5px }
.actions { margin: 12px 0 0; gap: 8px }
.actions strong { margin-right: auto; font-size: 17px; font-weight: 700 }
.actions button, .parts button { border: 1px solid var(--line) }
.actions a, .files a { color: var(--rust); text-decoration: none; font-weight: 650 }
.actions a { padding: 8px 0 8px 5px }
.actions a:hover, .files a:hover { text-decoration: underline }
.slider { display: flex; gap: 12px; align-items: center; margin: 8px 0; font-size: 13px }
.slider input { min-width: 0; flex: 1; accent-color: #d95818; height: 30px }
.parts { margin-top: 12px }
.parts button { font-size: 13px; display: inline-flex; align-items: center; gap: 7px }
.parts i { width: 14px; height: 14px; box-shadow: inset 0 0 0 1px #13213630; border-radius: 50% }
.head-study p { margin: 5px 0; font-size: 15px; line-height: 1.7 }
.head-study .hint { font-size: 13px; color: #526072 }
.files { margin-top: 17px; border-block: 1px solid var(--line); padding: 0 4px }
.files[open] { padding-bottom: 16px }
.files summary { padding: 15px 0; font-weight: 700 }
.files summary span { float: right; font-weight: 500; font-size: 13px; color: #586273 }
.file-group { margin-bottom: 18px }
.file-group strong { font-size: 13px }
.file-group div { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-top: 7px }
.file-group a { padding: 10px 12px; background: #f4f2ec; display: grid; gap: 5px; align-content: space-between }
.file-group small { font: 12px/1.4 var(--vp-font-family-mono); color: #46556b }
@container (max-width: 760px) {
  .layers { grid-template-columns: repeat(4, 1fr) }
  .layers button { padding: 8px 2px; text-align: center; font-size: 13px }
  .layers small { display: inline; margin-right: 5px }
  .angles, .tabs { display: grid; grid-template-columns: repeat(4, 1fr) }
  .angles button:first-child { grid-row: span 2; grid-column: 1; height: 100% }
  .angles { grid-template-columns: repeat(5, 1fr) }
  .tabs button, .angles button { font-size: 13px; padding: 8px 0 }
  .tabs button:last-child { grid-column: span 2 }
  .actions strong { font-size: 15px }
  .actions button, .actions a { font-size: 13px; padding: 8px 6px }
  .file-group div { grid-template-columns: repeat(2, 1fr) }
}
@container (max-width: 430px) {
  .layers small { display: block; margin-right: 0; font-size: 11px }
  .layers button { padding: 4px 0 7px }
  .actions { gap: 5px }
  .actions strong { width: 100%; margin-bottom: 3px }
  .angles, .tabs { padding: 4px 1px; gap: 1px }
  .angles button { font-size: 12px }
  .files summary span { display: block; margin: 4px 0 0 16px; float: none }
  .file-group a { padding: 9px; font-size: 13px }
}
</style>
