<script setup lang="ts">
import { computed, ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { data as archive } from '../../data/white-tower-streets.data.mjs'
import { connections } from '../../white-tower-connections.mjs'
import { restoreDiscPanel } from './restore-disc-panel.mjs'
import ReleaseImage from './ReleaseImage.vue'

interface Entrance { id: string; key: string; name: string; x: number; y: number; zone: number }
interface Line {
  key: string; name: string; mark: string; ids: string[]; color: string; zone: number
  system: string; access: string; kind: 'ring' | 'public' | 'local' | 'lift'
}
interface Edge { start: string; end: string; via: string; path: string; secs: number; metres: number }
const network: {
  lines: Line[]; entrances: Entrance[]; edges: Edge[]; scope: string; scenery: string; status: string
} = archive.transit
const { lines, entrances, edges } = network
const stops = new Map(entrances.map(p => [p.id, p]))
const services = new Map(lines.map(l => [l.key, l]))
const station = (id: string) => stops.get(id)!
const service = (id: string) => services.get(id)!
const districts = [
  '白塔', '金秤', '万帆', '学苑', '瓷阶', '维生', '静院', '冷港', '东湾', '运河', '风索', '炉坊', '高墙', '外海',
]
const zones = districts.map((name, index) => ({
  name: index === 0 || index === 13 ? name : lines.find(l => l.zone === index)!.mark + ' · ' + name,
  list: entrances.filter(p => p.zone === index),
}))
const point = (r: number, i: number) => {
  const a = (i % 6 + .5) * Math.PI / 3
  return { x: 350 + Math.sin(a) * r, y: 315 - Math.cos(a) * r }
}
const rays = lines.filter(l => l.kind === 'local').map((l, i) => ({
  ...point(i < 6 ? 128 : [7, 10].includes(i) ? 250 : 240, i),
  key: l.key, label: districts[l.zone], hint: l.mark + ' · ' + l.name, color: l.color,
}))
const base = lines.flatMap(l => l.ids.slice(1).map((end, i) => ({
  color: l.color, path: edges.find(e => e.via === l.key && e.start === l.ids[i] && e.end === end)!.path,
  width: l.kind === 'public' ? 2 : 3,
})))
const views = ['', '-window', '-cabin']
const origin = ref('U09')
const target = ref('L10')
const pinned = ref('')
const fast = ref(false)
const view = ref(0)
const n = ref(0)
const desk = ref<HTMLElement>()
const card = ref<HTMLElement>()
const options = computed<Edge[][]>(() => pinned.value
  ? [edges.filter(e => e.via === pinned.value && e.start === origin.value && e.end === target.value)]
  : connections(network, origin.value, target.value))
const trip = computed(() => options.value[Number(fast.value)] || options.value[0])
const active = computed(() => trip.value[n.value] || trip.value[0])
const line = computed(() => service(active.value.via))
const included = computed(() => new Set([origin.value, ...trip.value.map(e => e.end)]))
const preview = computed(() => '/site/transit/' + line.value.key + views[view.value] + '.webp')
const angles = computed(() => ['全景', '临窗', line.value.kind === 'lift' ? '井外' : '舱内'])
const duration = (path: Edge[]) => (path.reduce((s, e) => s + e.secs, 0) + (path.length - 1) * 2.5).toFixed(1)
const distance = computed(() => (trip.value.reduce((s, e) => s + e.metres, 0) / 1000).toFixed(2))
const links = computed(() => [station(origin.value), station(target.value)].filter(p => p.key))
const direct = computed(() => line.value.ids.length ? line.value.ids : [active.value.start, active.value.end])
function apply(a: string, b: string, key = '', quick = false) {
  origin.value = a
  target.value = b
  pinned.value = key
  fast.value = quick && options.value.length > 1
  n.value = 0
  view.value = 0
}
function openLine(key: string, start = '', end = '') {
  const l = services.get(key)
  if (!l) return false
  const ids = l.ids.length ? l.ids : ['C00', 'T1']
  const a = start || ids[0]
  const b = end || (a === ids[ids.length - 1] ? ids[0] : ids[ids.length - 1])
  if (!edges.some(e => e.start === a && e.end === b && e.via === key)) return false
  apply(a, b, key)
  return true
}
function save() {
  const parts = [pinned.value || (fast.value ? 'quick' : 'route'), origin.value, target.value, n.value, view.value]
  history.replaceState(history.state, '', '#transit-' + parts.join('-'))
}
function inspect(key: string) {
  if (!openLine(key)) return
  save()
  nextTick(() => desk.value?.scrollIntoView({ block: 'start' }))
}
function change(event: Event, start: boolean) {
  const id = (event.target as HTMLSelectElement).value
  if (id === (start ? target : origin).value) return reverse()
  apply(start ? id : origin.value, start ? target.value : id)
  save()
}
function reverse() {
  apply(target.value, origin.value, pinned.value, fast.value)
  save()
}
function variant(quick: boolean) {
  apply(origin.value, target.value, '', quick)
  save()
}
function inspectStop(id: string) {
  const { start, end, via } = active.value
  if (id === start) apply(end, start, via)
  else apply(start, id, via)
  save()
  nextTick(() => desk.value?.scrollIntoView({ block: 'start' }))
}
function stage(index: number) {
  n.value = index
  save()
  nextTick(() => {
    if (card.value && card.value.getBoundingClientRect().bottom > innerHeight) {
      card.value.scrollIntoView({ block: 'nearest' })
    }
  })
}
function look(i: number) {
  view.value = i
  save()
}
function restore() {
  const match = /^#transit-([a-z0-9]+)(?:-([a-zA-Z0-9]+))?(?:-([a-zA-Z0-9]+))?(?:-(\d+)-(\d+))?$/.exec(location.hash)
  if (!match) return
  const [, key, a, b, i, shot] = match
  if (key === 'route' || key === 'quick') {
    if (a === b || !stops.has(a) || !stops.has(b)) return
    apply(a, b, '', key === 'quick')
  } else if (!openLine(key, a, b)) return
  if (trip.value[Number(i)]) n.value = Number(i)
  if (Number(shot) < views.length) view.value = Number(shot)
  nextTick(() => restoreDiscPanel(desk.value))
}
onMounted(() => {
  restore()
  window.addEventListener('hashchange', restore)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', restore))
</script>

<template>
  <section id="starport-transit" class="transit" aria-labelledby="transit-heading">
    <div class="bunny-section-heading">
      <h2 id="transit-heading">城市交通与换乘</h2>
      <p>从学苑下到运河，先坐直梯到铝牌桥市，再换悬索线。如果想看看两岸的灯火，也可以在桥下改坐摇铃篷船。</p>
    </div>
    <div v-for="(group, i) in [lines.filter(l => l.kind === 'local'), lines.filter(l => l.kind !== 'local')]"
      :key="i" class="line-index" :class="{trunk: i}" role="group" :aria-label="i ? '跨区线路' : '区内线路'">
      <button v-for="l in group" type="button" :key="l.key" :id="'transit-' + l.key" :data-line="l.key"
        :aria-pressed="l.key === line.key" @click="inspect(l.key)">
        <small>{{ l.mark }}</small>{{ l.name }}
      </button>
    </div>
    <div ref="desk" class="planner">
      <div class="search">
        <template v-for="start in [true, false]" :key="String(start)">
          <button v-if="!start" type="button" class="flip" aria-label="对调起点与终点" @click="reverse">
            <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true">
              <path d="M3 8h17l-5-5M21 16H4l5 5" fill="none" stroke="currentColor" stroke-width="1.7" />
            </svg>
          </button>
          <label>
            <span>{{ start ? '起' : '终' }}</span>
            <select :aria-label="start ? '出发站' : '到达站'" :value="start ? origin : target" @change="change($event, start)">
              <optgroup v-for="z in zones" :key="z.name" :label="z.name">
                <option v-for="p in z.list" :value="p.id" :key="p.id">{{ p.name }}</option>
              </optgroup>
            </select>
          </label>
        </template>
        <div class="time" aria-live="polite">
          <b>{{ duration(trip) }} 秒</b>
          <span>{{ distance }} km　{{ trip.length > 1 ? '换乘 ' + (trip.length - 1) + ' 次' : '直达' }}</span>
        </div>
      </div>
      <div class="spread">
        <div class="chart-column">
          <div class="diagram">
            <svg viewBox="0 0 700 630" role="img" :aria-label="station(origin).name + '到' + station(target).name + '换乘示意图'">
              <g fill="none" stroke="#9bcad9" stroke-opacity=".25">
                <circle v-for="r in [31, 93, 159, 216, 285, 301, 307]" :key="r" cx="350" cy="315" :r="r" />
                <path v-for="i in 6" :key="i" d="M350 227V22" :transform="'rotate(' + i * 60 + ' 350 315)'" />
                <circle cx="350" cy="315" r="304" stroke-dasharray="1 14.92" stroke-width="8" />
              </g>
              <g fill="none" opacity=".5">
                <circle cx="350" cy="315" r="69" :stroke="service('inner').color" stroke-width="3" />
                <circle cx="350" cy="315" r="191" :stroke="service('outer').color" stroke-width="3" />
                <path v-for="(p, i) in base" :key="i" :d="p.path" :stroke="p.color" :stroke-width="p.width" />
              </g>
              <g fill="none" stroke-linecap="round">
                <path v-for="e in trip" :key="e.start" :d="e.path" stroke="#ffe3a3" stroke-width="5" />
                <path :d="active.path" stroke="#213345" stroke-width="11" />
                <path :d="active.path" stroke="#ffbc60" stroke-width="7" />
                <path :d="active.path" stroke="#fff7de" stroke-width="6" stroke-dasharray="2 22" />
              </g>
              <g v-for="p in entrances" :key="p.id" :transform="'translate(' + p.x + ',' + p.y + ')'">
                <title>{{ p.name }}</title>
                <circle r="5.1" stroke="#abd4da" stroke-width="2" fill="#13384c" />
                <circle v-if="included.has(p.id)" r="10.5" stroke="#162f46" stroke-width="3"
                  :fill="p.id === origin ? '#83f5ec' : p.id === target ? '#ffba61' : '#fffbde'" />
              </g>
            </svg>
            <button v-for="q in rays" type="button" :key="q.key" :aria-label="q.hint" :title="q.hint"
              :style="{ left: q.x / 7 + '%', top: q.y / 6.3 + '%' }" :aria-pressed="line.key === q.key"
              @click="inspect(q.key)">{{ q.label }}</button>
            <button class="tower" type="button" @click="inspect('rise')" :aria-pressed="line.key === 'rise'">白塔</button>
            <button class="offshore" type="button" @click="inspect('sea')" :aria-pressed="line.key === 'sea'">外海</button>
            <div class="legend"><span>起点</span><span>换乘</span><span>终点</span></div>
          </div>
          <div class="caption"><span>内圈上城，外侧下城</span><span>线路示意 · 北 ↑</span></div>
        </div>
        <div class="route">
          <div class="alternatives">
            <button v-if="pinned" type="button" @click="variant(false)">查这两站间的推荐路线</button>
            <template v-else-if="options.length === 2">
              <button v-for="(plan, i) in options" type="button" :key="i" :aria-pressed="fast === Boolean(i)"
                @click="variant(Boolean(i))">{{ i ? '更快' : '少换乘' }} · {{ duration(plan) }} 秒</button>
            </template>
            <span v-else>{{ trip.length === 1 ? '直达' : '推荐路线' }}</span>
            <span v-if="trip.length > 1">换乘停留 2.5 秒</span>
          </div>
          <div class="segments" role="group" aria-label="行程分段">
            <button type="button" v-for="(e, i) in trip" :key="e.start" :aria-pressed="n === i"
              @click="stage(i)">
              <span>{{ i + 1 }}</span>
              <b>{{ service(e.via).name }}</b>
              <small>{{ e.secs.toFixed(1) }} 秒</small>
              <span>{{ station(e.start).name }} → {{ station(e.end).name }}</span>
            </button>
          </div>
          <div ref="card" class="window">
            <div class="angles" role="group" aria-label="载具视角">
              <b>{{ line.name }}</b>
              <button type="button" v-for="(label, i) in angles" :key="i" :aria-pressed="view === i"
                @click="look(i)">{{ label }}</button>
            </div>
            <ReleaseImage :key="preview" :src="preview" :width="1320" :height="743"
              :alt="line.name + ' · ' + angles[view]" :lightbox-caption="line.name + ' · ' + angles[view] + '实景'" />
          </div>
        </div>
      </div>
      <div class="line-notes">
        <div>
          <p>{{ line.system }}</p><p>{{ line.access }}</p>
        </div>
        <div class="stops">
          <span>从{{ station(active.start).name }}沿线乘坐</span>
          <button v-for="id in direct" :key="id" type="button" @click="inspectStop(id)"
            :aria-pressed="included.has(id)">{{ station(id).name }}</button>
        </div>
      </div>
      <div v-if="links.length" class="links">
        <span>候乘口与步行图</span>
        <a v-for="p in links" :key="p.id" :href="'#lane-' + p.key + '-1-travel'">{{ p.name }} ↑</a>
      </div>
    </div>
    <p class="notes"><b>{{ network.status }}</b>　{{ network.scope }}{{ network.scenery }}</p>
  </section>
</template>

<style scoped>
.transit {
  --line: 1px solid var(--bunny-rule);
  --sea: #235e65;
  --dark: #17334a;
  --tint: #638a891a;
  color: var(--bunny-ink);
  container-type: inline-size;
  scroll-margin-top: 80px;
}
.transit p { margin: 0; }
.transit :is(button,select) { font: inherit; cursor: pointer; color: inherit; }
.transit :focus-visible { outline: 2px solid #b76522; outline-offset: -2px; }
.transit button:hover { color: var(--sea); background: var(--tint); }
.line-index { display: grid; grid-template-columns: repeat(6,minmax(0,1fr)); padding: 16px 0 0; font-size: 14px; }
.line-index.trunk { padding: 4px 0 12px; margin-top: 4px; border-top: var(--line); }
@container (width >= 960px) {
  .line-index.trunk { grid-template-columns: repeat(7,minmax(0,1fr)); }
}
.line-index button { display: flex; align-items: baseline; text-align: left; padding: 8px 5px; gap: 6px; border-bottom: 2px solid transparent; line-height: 1.5; }
.line-index small { color: var(--bunny-ink-2); font-size: 11px; }
.line-index button[aria-pressed=true] { border-color: var(--sea); background: var(--tint); font-weight: 600; }
.planner { scroll-margin-top: var(--history-scroll-offset, 80px); border-top: var(--line); border-bottom: var(--line); }
.search, .search label, .time, .angles, .alternatives, .caption, .stops, .links { display: flex; align-items: center; }
.search { gap: 9px; margin: 16px 0; }
.search label { padding: 0; border: var(--line); min-width: 0; flex: .32; font-size: 15px; }
.search label span { font-weight: bold; padding: 0 12px; color: var(--sea); border-right: var(--line); }
.search label + button + label > span { color: #a45922; }
.search select {
  appearance: none; text-overflow: ellipsis; min-width: 0; flex: 1; padding: 10px 28px 10px 12px; border: 0;
  background: linear-gradient(45deg,transparent 50%,currentColor 50%) right 13px center / 5px 5px no-repeat,
    linear-gradient(-45deg,transparent 50%,currentColor 50%) right 8px center / 5px 5px no-repeat;
}
.flip { flex: none; padding: 6px; color: var(--sea); }
.time { margin-left: auto; gap: 14px; font-size: 14px; justify-content: flex-end; }
.time b { font: 550 clamp(18px,2.35cqw,24px) var(--vp-font-family-mono,monospace); color: var(--sea); }
.spread, .line-notes { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap: clamp(15px,2cqw,26px); }
.diagram {
  position: relative; aspect-ratio: 700 / 630; background: radial-gradient(ellipse,#22465b,#0f273d);
  color: #eefafa; container-type: inline-size;
}
.diagram svg { position: absolute; width: 100%; height: 100%; }
.diagram button {
  position: absolute; transform: translate(-50%,-50%); white-space: nowrap; color: #f8f3da;
  font-size: clamp(10px,3.2cqi,17px); line-height: 1.45; padding: .6cqi 1cqi; border: 1px solid #71a5b3;
  background: #122e42; border-radius: 3px;
}
.diagram :is(button:hover,button[aria-pressed=true]) { background: #ffdf9c; color: #172e45; border-color: #ffdf9c; }
.diagram .tower { left: 50%; top: 50%; border-radius: 50%; aspect-ratio: 1; border-color: #bbcacc; }
.diagram .offshore { left: 94%; top: 7.3%; }
.diagram :focus-visible { outline-color: white; outline-offset: 2px; }
.legend { position: absolute; bottom: 4.5%; left: 4%; display: grid; gap: .7cqi; font-size: clamp(10px,2.5cqi,14px); }
.legend span::before { content: ''; display: inline-block; border-radius: 50%; width: .68em; aspect-ratio: 1; margin-right: .46em; background: #83f5ec; }
.legend span:nth-child(2)::before { background: #fffbde; }
.legend span:nth-child(3)::before { background: #ffba61; }
.caption, .alternatives { justify-content: space-between; color: var(--bunny-ink-2); font-size: 13px; line-height: 1.55; }
.caption { padding: 8px 0; }
.route { display: flex; flex-direction: column; min-width: 0; }
.alternatives { padding: 2px 0 6px; gap: 10px; flex-wrap: wrap; }
.alternatives :first-child { margin-right: auto; }
.alternatives button { color: var(--sea); border-bottom: 1px solid currentColor; }
.alternatives button + button { margin-right: auto; }
.alternatives button:has(+button) { margin-right: 0; }
.segments { display: grid; gap: 2px; font-size: 14px; margin-bottom: 12px; }
.segments button { display: grid; grid-template-columns: 2em 1fr max-content; text-align: left; padding: 6px 10px; align-items: center; line-height: 1.6; }
.segments span:first-child { font: 500 17px var(--vp-font-family-mono,monospace); grid-row: span 2; }
.segments span:last-child { grid-column: 2 / -1; font-size: 13px; }
.segments button[aria-pressed=true] { background: var(--dark); color: #f7fdfa; }
.segments button[aria-pressed=true] span:first-child { color: #ffdf9c; }
.window { margin-top: auto; scroll-margin-block: var(--history-scroll-offset, 80px) 32px; }
.angles { gap: clamp(12px,1.8cqw,19px); margin-bottom: 8px; border-bottom: var(--line); }
.angles b { font-size: 16px; margin-right: auto; }
.angles button { font-size: 14px; padding: 5px 1px; border-bottom: 2px solid transparent; }
.angles button[aria-pressed=true] { font-weight: bold; border-color: currentColor; color: var(--sea); }
.window :deep(.release-image), .window :deep(.release-image__trigger) { display: block; margin: 0; width: 100%; }
.window :deep(.release-image__trigger img) { display: block; width: 100%; height: auto; aspect-ratio: 16/9; object-fit: cover; }
.line-notes { border-top: var(--line); margin: 14px 0 0; padding: 14px 0; font-size: 14px; align-items: start; }
.line-notes p { font-size: 14px; line-height: 1.85; }
.stops, .links { gap: 6px 16px; flex-wrap: wrap; font-size: 14px; }
.line-notes .stops button { border-bottom: 1px solid var(--bunny-rule); line-height: 1.8; }
.line-notes .stops button[aria-pressed=true] { color: var(--sea); font-weight: 620; border-color: currentColor; }
.stops span, .links span { color: var(--bunny-ink-2); font-size: 12px; letter-spacing: .09em; }
.links { border-top: var(--line); padding: 13px 0; }
.links a { color: var(--sea); text-underline-offset: .25em; }
.transit .notes { padding: 14px 0; font-size: 13px; line-height: 1.8; color: var(--bunny-ink-2); }
@container (width < 960px) {
  .line-index { grid-template-columns: repeat(4, minmax(0,1fr)); font-size: 13px; }
  .search label { flex: 1; }
  .search label span { padding-inline: 10px; }
  .time { flex-direction: column; gap: 0; font-size: 13px; align-items: flex-end; }
  .caption, .alternatives { font-size: 12px; }
  .angles b { font-size: 15px; }
}
@container (width < 660px) {
  .line-index { grid-template-columns: repeat(3, minmax(0,1fr)); }
  .spread, .line-notes { grid-template-columns: minmax(0,1fr); gap: 10px; }
  .chart-column { width: min(100%,460px); margin: 0 auto; }
  .search { flex-wrap: wrap; gap: 6px; }
  .search label { font-size: 13px; }
  .search label span { padding-inline: 6px; }
  .search select { padding: 10px 16px 10px 4px; }
  .time { flex-direction: row; width: 100%; gap: 10px; align-items: baseline; justify-content: space-between; }
  .angles b { font-size: 14px; }
  .transit .angles button { font-size: 13px; }
}
@container (width < 448px) {
  .line-index { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .line-index button { font-size: 12px; padding-inline: 3px; }
  .flip { padding-inline: 2px; }
  .stops, .links { font-size: 13px; }
}
@container (width < 355px) {
  .line-index button { display: grid; gap: 0; }
  .search { display: grid; grid-template-columns: minmax(0,1fr) max-content; }
  .search label { grid-column: 1; }
  .search .flip { grid-column: 2; grid-row: 1 / 3; width: 36px; height: 36px; place-self: center; padding: 6px; transform: rotate(90deg); }
  .time { grid-column: 1 / -1; }
  .legend { left: 2%; }
  .angles { gap: 8px; }
}
</style>
