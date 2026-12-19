<script setup lang="ts">
import { computed, ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { withBase } from 'vitepress'
import { data as archive } from '../../data/white-tower-streets.data.mjs'
import { restoreDiscPanel } from './restore-disc-panel.mjs'
import ReleaseImage from './ReleaseImage.vue'

interface XY { x: number; y: number; u: number; v: number }
interface Compass { north: number; ruler: number }
interface Pin extends XY { label: string; key: string; secondary: string; main: boolean }
interface Stop extends XY { name: string; n: number }
interface Worker extends XY {
  who: string; role: string; duty: 'day' | 'night'; lines: string[]
}
interface Route extends Compass {
  key: string; site: string; title: string; name: string; metres: number; path: string
  footing: string; origin: Pick<XY, 'x' | 'y'>; station: Pick<XY, 'x' | 'y'>
  architecture: string; planting: string; roads: string; people: string; workers: Worker[]; stops: Stop[]
}
interface Ward extends Compass {
  site: string; id: string; name: string; mark: string; overview: string; street: string; sky: string
  places: Pin[]; routes: Route[]
}
const { plans, layers, status, scope }: {
  plans: Ward[]; layers: {label: string; body: string}[]; status: string; scope: string
} = archive.walkways
const places = plans.flatMap(w => w.routes.map(r => ({ w, r })))
const where = (id: string) => places.find(a => a.r.key === id)
const ward = ref<Ward>(where('L08')!.w)
const route = ref<Route>(ward.value.routes[0])
const fields = [
  ['roads', '道路'], ['architecture', '建筑'], ['planting', '植被'], ['people', '街坊'], ['travel', '交通'],
] as const
type Field = typeof fields[number][0]
type View = 'area' | 'walk' | 'street' | 'sky'
const desk = ref<HTMLElement>()
const panel = ref<HTMLElement>()
const view = ref<View>('area')
const field = ref<Field>('roads')
const index = ref(0)
const period = ref<'day'|'night'>('day')
const wide = computed(() => view.value !== 'walk')
const site = computed(() => wide.value ? ward.value : route.value)
const transport = computed<{ key: string; name: string; system: string; access: string } | undefined>(() =>
  !wide.value && field.value === 'travel'
    ? archive.transit?.lines.find((l: {kind: string; ids: string[]}) => l.kind === 'local' && l.ids.includes(route.value.site))
    : undefined)
const departure = computed(() => '#transit-' + transport.value?.key + '-' + route.value.site)
const work = computed(() => field.value === 'people' && !wide.value && route.value.workers.length > 0)
const person = computed(() => work.value ? route.value.workers.find(a => a.duty === period.value) : undefined)
const stop = computed(() => route.value.stops[index.value])
const pins = computed<XY[]>(() => wide.value ? ward.value.places : transport.value ? [] : work.value ? route.value.workers : route.value.stops)
const marks = computed(() => pins.value.filter(p => p.u !== p.x || p.v !== p.y))
const layer = computed(() => view.value === 'street' ? 1 : view.value === 'sky' ? 2 : 0)
const totals = computed(() => [
  [plans.length, '条主街'], [places.length - plans.length, '条支路'],
  [places.reduce((n, a) => n + a.r.stops.length, 0), '处停靠'],
])
const label = computed(() => view.value === 'area' ? ward.value.name : layer.value ? layers[layer.value].label
  : transport.value?.name || person.value?.who || stop.value.name)
const image = (file: string) => '/site/lanes/' + file + '.webp'
const photo = computed(() => transport.value ? '/site/transit/' + transport.value.key + '.webp'
  : image(view.value === 'area' ? ward.value.site + '-1'
  : layer.value ? ward.value.site + '-' + view.value
    : person.value ? route.value.site + '-' + period.value : route.value.key + '-' + stop.value.n))
const map = computed(() => withBase(image(wide.value ? ward.value.site + '-area' : route.value.key)))
const at = (pin: XY) => ({ left: pin.u / 6 + '%', top: pin.v / 6 + '%' })
const rotation = (angle: number) => ({ transform: 'rotate(' + angle + 'deg)' })
const cover = computed(() => view.value === 'area' ? ward.value.overview : view.value === 'walk'
  ? field.value === 'travel' ? transport.value?.system
    : field.value === 'roads' ? route.value.roads + ' ' + route.value.footing : route.value[field.value]
  : ward.value[view.value])
const when = (p: Worker) => p.duty === 'day' ? '日班' : '夜班'
function choose(key: string, mode: View = 'walk', detail: string = '', edit = true) {
  const entry = where(key)
  if (!entry) return
  const before = route.value
  const r = entry.r
  const same = before.key === r.key
  let nextField = same && !wide.value ? field.value : 'roads'
  let n = same ? index.value : 0
  if (mode === 'walk') {
    if (detail === 'day' || detail === 'night') {
      if (!r.workers.some(a => a.duty === detail)) return
      period.value = detail
      nextField = 'people'
    } else if (fields.some(a => a[0] === detail)) {
      nextField = detail as Field
    } else if (detail) {
      n = Number(detail) - 1
      if (!Number.isInteger(n) || !r.stops[n]) return
      if (nextField === 'people' || nextField === 'travel') nextField = 'roads'
    } else nextField = 'roads'
  }
  ward.value = entry.w
  route.value = r
  view.value = mode
  field.value = nextField
  index.value = n
  const suffix = work.value ? period.value : String(n + 1) + (nextField === 'roads' ? '' : '-' + nextField)
  const hash = wide.value ? mode === 'area' ? 'area-' + entry.w.site : 'lane-' + entry.w.site + '-' + mode
    : 'lane-' + key + '-' + suffix
  if (edit) history.replaceState(history.state, '', '#' + hash)
  nextTick(() => {
    // VitePress scrolls to the SSR index entry in its next frame. Show the chosen map after it.
    if (!edit) restoreDiscPanel(desk.value)
    else if ((desk.value?.getBoundingClientRect().top ?? 0) < -58) {
      const phone = (desk.value?.clientWidth ?? 760) < 640
      if (phone && same && detail && panel.value) panel.value.scrollIntoView({ block: 'nearest' })
      else desk.value?.scrollIntoView({ block: 'start' })
    }
  })
}
function changeWard(event: Event) {
  choose((event.target as HTMLSelectElement).value, 'area')
}
function move(event: Event) {
  choose((event.target as HTMLSelectElement).value)
}
function restore() {
  const match = /^#(area|lane)-([A-Za-z0-9]+)(?:-([a-z0-9]+))?(?:-(architecture|planting|people|travel))?$/.exec(location.hash)
  if (!match) return
  const [, group, key, detail] = match
  if (group === 'area') choose(key, 'area', '', false)
  else if (detail === 'street' || detail === 'sky') choose(key, detail, '', false)
  else {
    choose(key, 'walk', detail || '1', false)
    if (match[4] && route.value.key === key) field.value = match[4] as Field
  }
}
onMounted(() => {
  restore()
  window.addEventListener('hashchange', restore)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', restore))
</script>

<template>
  <section id="starport-walkways" class="walkways" aria-labelledby="walk-heading">
    <div class="bunny-section-heading">
      <h2 id="walk-heading">十二街区步行图</h2>
      <p>全区图用绿色标出活动街坊和主要通道，红色斜纹标出以景观为主的街坊。选一个街口，步行图上的绿色就是从入口能走到的地面。沿金线看沿途实景，切换日班和夜班可查看街坊的工作位置。</p>
    </div>
    <div class="totals">
      <span v-for="[n, unit] in totals" :key="unit"><b>{{ n }}</b>{{ unit }}</span>
      <small>{{ status }}</small>
    </div>
    <div class="directory" role="group" aria-label="分区索引">
      <button v-for="w in plans" :key="w.id" :id="'area-' + w.site" type="button" :data-ward="w.site"
        :aria-pressed="ward.site === w.site" @click="choose(w.site, 'area')">
        <small :id="'lane-' + w.site + '-1-travel'">{{ w.mark }}</small>{{ w.name }}
      </button>
    </div>
    <div ref="desk" class="desk">
      <div class="controls">
        <div class="scales" role="group" aria-label="地图范围">
          <button type="button" :aria-pressed="wide" @click="choose(route.key, 'area')">全区图</button>
          <button type="button" :aria-pressed="!wide" @click="choose(route.key)">步行图</button>
        </div>
        <div class="pickers">
          <select class="ward-index" :value="ward.site" aria-label="选择城区" @change="changeWard">
            <option v-for="w in plans" :key="w.id" :value="w.site">{{ w.mark }}　{{ w.name }}</option>
          </select>
          <select class="route-index" :value="route.key" aria-label="选择步行路线" @change="move">
            <option v-for="r in ward.routes" :key="r.key" :value="r.key">
              {{ r.key === ward.site ? '主街' : r.name }}　{{ r.title }} · {{ Math.round(r.metres) }} m
            </option>
          </select>
        </div>
      </div>
      <div class="leaves">
        <div class="map-block">
          <div class="chart" :class="{ area: wide }" role="group" :aria-label="wide ? ward.name + '全区图' : route.title + '步行图'">
            <img :src="map" loading="lazy" :alt="wide ? '白塔在下，绿为活动街坊及通道，红色斜纹为景观街坊' : '从入口可步行到达的路面标绿色，建筑、设施和隔开的景观标红色斜纹'" width="1200" height="1200">
            <svg viewBox="0 0 600 600" aria-hidden="true">
              <g v-if="!wide" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <polyline :points="route.path" stroke="#102437" stroke-width="12" opacity=".8" />
                <polyline :points="route.path" stroke="#ffc369" stroke-width="6" />
                <polyline :points="route.path" stroke="#fff9d7" stroke-width="3" stroke-dasharray="2 11" />
              </g>
              <g v-if="transport">
                <line :x1="route.origin.x" :y1="route.origin.y" :x2="route.station.x" :y2="route.station.y"
                  stroke="#7ff6eb" stroke-width="4" stroke-dasharray="5 4" />
                <circle :cx="route.origin.x" :cy="route.origin.y" r="7" fill="#ffdb96" stroke="#17334a" stroke-width="2" />
              </g>
              <g v-for="(p, i) in marks" :key="i">
                <line :x1="p.x" :y1="p.y" :x2="p.u" :y2="p.v" stroke="#fff0c6" stroke-width="2.5" />
                <circle :cx="p.x" :cy="p.y" r="4" stroke="#122c38" fill="#ffedb3" />
              </g>
            </svg>
            <div class="north" :style="rotation(site.north)"><b :style="rotation(-site.north)">N</b>
              <svg viewBox="0 0 36 36" aria-hidden="true"><path fill="#f8e3a9" d="M18 1 29 31 18 24 7 31z"/><path fill="#b18459" d="M18 1 18 24 29 31z"/></svg>
            </div>
            <span class="ruler" :style="{width: site.ruler / 6 + '%'}">{{ wide ? '1 km' : '10 m' }}</span>
            <template v-if="wide">
              <b class="origin">白塔</b>
              <button v-for="p in ward.places" :key="p.key" type="button" :style="at(p)"
                :data-gate="p.key" class="gate" :class="{ major: p.main }" @click="choose(p.key)">
                {{ p.label }}
              </button>
            </template>
            <a v-else-if="transport" class="station" :href="departure" :aria-label="transport.name + ' · 候乘口与换乘图'"
              :style="{ left: route.station.x / 6 + '%', top: route.station.y / 6 + '%' }">乘</a>
            <template v-else-if="work">
              <button v-for="p in route.workers" :key="p.duty" type="button" :style="at(p)" class="shift"
                :aria-pressed="period === p.duty" @click="choose(route.key, 'walk', p.duty)">{{ when(p) }}</button>
            </template>
            <template v-else>
              <button v-for="p in route.stops" :key="p.n" type="button" :aria-label="p.n + ' ' + p.name"
                :aria-pressed="stop.n === p.n" :style="at(p)" class="pin"
                @click="choose(route.key, 'walk', String(p.n))">{{ p.n }}</button>
            </template>
          </div>
          <div class="key" aria-label="地图图例">
            <span>活动范围</span><span>景观范围</span>
            <span>{{ wide ? '水域' : '水面或落差' }}</span><span>{{ wide ? '街口' : '步行路线' }}</span><span v-if="transport">候乘口</span>
          </div>
        </div>
        <div ref="panel" class="pictures">
          <div class="modes" role="group" aria-label="建筑观察范围">
            <button v-for="(k, i) in (['walk', 'street', 'sky'] as const)" :key="k" type="button"
              :aria-pressed="layer === i" :data-layer="k" @click="choose(route.key, k)">{{ layers[i].label }}</button>
          </div>
          <ReleaseImage :key="photo" :src="photo" :width="1192" :height="671"
            :alt="ward.name + ' · ' + label + '实景'" :lightbox-caption="ward.mark + ' · ' + label" />
          <div v-if="transport" class="strip ride">
            <b>{{ transport.name }}</b>
            <a :href="departure">从这里查换乘 ↓</a>
          </div>
          <div v-else-if="view === 'walk' && work" class="steps" role="group" aria-label="选择班次">
            <button v-for="p in route.workers" :key="p.duty" type="button" :aria-pressed="period === p.duty"
              @click="choose(route.key, 'walk', p.duty)">{{ when(p) }} · {{ p.who }}</button>
          </div>
          <div v-else-if="view === 'walk'" class="steps" role="group" aria-label="沿途停靠">
            <button v-for="p in route.stops" :key="p.n" type="button" :aria-pressed="p.n === stop.n"
              @click="choose(route.key, 'walk', String(p.n))">{{ p.n }}<span v-if="p.n === stop.n">　{{ p.name }}</span></button>
          </div>
          <div v-else class="strip" aria-live="polite">
            <b>{{ view === 'area' ? ward.routes[0].title : label }}</b>
            <span>{{ layer === 2 ? '仅观察 · L4 鸟瞰' : layer ? '街面可走' : '主街实景' }}</span>
          </div>
        </div>
      </div>
      <div v-if="view === 'walk'" class="reading" aria-live="polite">
        <div class="modes" role="group" aria-label="实景说明">
          <button v-for="f in fields" :key="f[0]" type="button" :aria-pressed="field === f[0]"
            @click="choose(route.key, 'walk', f[0])">{{ f[1] }}</button>
        </div>
        <span class="length">{{ route.title }} · {{ Math.round(route.metres) }} m</span>
        <div v-if="person" class="job">
          <b>{{ person.who }}</b>
          <span>{{ person.role }}</span>
          <q>{{ person.lines[0] }}</q><q>{{ person.lines[1] }}</q>
        </div>
        <p v-else>{{ cover }}<template v-if="transport"> {{ transport.access }}</template></p>
      </div>
      <div v-else class="lead">
        <p>{{ cover }}</p>
        <button type="button" @click="choose(route.key)">走进{{ route.name }} →</button>
      </div>
      <div class="foot">
        <span>{{ view === 'area' ? '图下方是中心白塔，点地点名进入街道。' : layers[layer].body }}</span>
        <a :href="'#street-' + ward.id">街景原设 ↑</a><a :href="'#garden-' + ward.site">花木志 ↓</a>
      </div>
    </div>
    <p class="scope">{{ scope }}</p>
  </section>
</template>

<style scoped>
.walkways {
  --rule: 1px solid var(--bunny-rule);
  --teal: #235e65;
  --navy: #17334a;
  --pale: #638a8917;
  --wire: #ffdb96;
  color: var(--bunny-ink);
  container-type: inline-size;
  scroll-margin-top: 82px;
}
.walkways a, .walkways .lead button { color: var(--teal); text-underline-offset: .25em; }
.walkways button, .walkways select { color: var(--bunny-ink); cursor: pointer; font-size: 14px; line-height: 1.45; }
.walkways button:hover { background-color: var(--pale); }
.walkways :focus-visible { outline: 2px solid #b76522; outline-offset: -2px; }
.walkways :is(p,figure) { margin: 0; }
.walkways .totals, .controls, .controls .pickers, .modes, .scales, .key, .steps, .strip, .lead, .foot {
  display: flex; align-items: center;
}
.totals { gap: clamp(16px,4cqw,50px); border-bottom: var(--rule); font-size: 13px; padding: 14px 0; flex-wrap: wrap; }
.totals b { margin-right: 6px; font: 500 clamp(22px,3cqw,29px) var(--vp-font-family-mono,monospace); color: var(--teal); }
.totals small { margin-left: auto; letter-spacing: .09em; color: var(--bunny-ink-2); }
.directory { display: grid; grid-template-columns: repeat(6, minmax(0,1fr)); margin: 10px 0 15px; }
.directory button { display: grid; text-align: left; gap: 4px; padding: 9px 8px; min-width: 0; border-bottom: 2px solid transparent; font-size: clamp(13px,1.7cqw,16px); }
.directory small { font-size: 11px; color: var(--bunny-ink-2); letter-spacing: .08em; }
.directory button[aria-pressed=true] { background: var(--pale); border-color: var(--teal); color: var(--teal); font-weight: 650; }
.desk { scroll-margin-top: var(--history-scroll-offset, 80px); border-block: var(--rule); }
.controls { justify-content: space-between; gap: 14px; padding: 14px 0; align-items: stretch; }
.controls .pickers { min-width: 0; gap: 16px; font-weight: 620; }
.controls .ward-index { flex-shrink: 0; }
.controls select { min-width: 0; max-width: 47cqw; padding: 7px 27px 7px 10px; font: inherit; font-size: 14px; border: var(--rule); text-overflow: ellipsis;
  background: linear-gradient(45deg,transparent 50%,currentColor 50%) right 13px center / 5px 5px no-repeat,
  linear-gradient(-45deg,transparent 50%,currentColor 50%) right 8px center / 5px 5px no-repeat; appearance: none; }
.scales { border: 1px solid var(--navy); flex-shrink: 0; }
.scales button { padding: 7px 16px; height: 100%; }
.scales button[aria-pressed=true] { color: white; background: var(--navy); }
.leaves { display: grid; grid-template-columns: minmax(0, .86fr) minmax(0, 1.14fr); gap: clamp(14px,2.4cqw,30px); }
.chart { position: relative; aspect-ratio: 1; isolation: isolate; background: var(--navy); container-type: inline-size; }
.chart > :is(img,svg) { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.chart button, .origin, .ruler, .north { position: absolute; color: #ffebc4; font-size: clamp(10px,3cqi,15px); }
.chart button, .origin { transform: translate(-50%,-50%); white-space: nowrap; }
.chart button { background: #0e283ef2; border: 1px solid var(--wire); box-shadow: 0 2px 5px #08182c53; }
.chart button:hover, .chart button[aria-pressed=true], .gate.major { background: var(--wire); color: var(--navy); }
.chart button:focus-visible { outline-color: white; outline-offset: 2px; }
.chart .gate { padding: clamp(4px,1.2cqi,8px) 1.8cqi; border-radius: 3px; }
.chart .pin { width: clamp(22px,7.4cqi,36px); aspect-ratio: 1; border-radius: 50%; font: 650 clamp(12px,3cqi,16px) var(--vp-font-family-mono,monospace); }
.chart .station {
  position: absolute; transform: translate(-50%,-50%); border-radius: 50%; border: 2px solid #17334a;
  background: #86eee9; color: #17334a; font-weight: bold; font-size: clamp(12px,3.8cqi,17px);
  display: grid; place-items: center; width: clamp(26px,9cqi,42px); aspect-ratio: 1; text-decoration: none;
}
.chart .station:hover { background: white; }
.key span:nth-child(5)::before { background: #86eee9; border-radius: 100%; border: 1px solid #165169; }
.ride a { font-size: 13px; }
.chart .shift { border-radius: 14px; padding: 1.35cqi 1.7cqi; }
.origin { left: 50%; top: 90%; color: #f4d798; }
.ruler { left: 5%; bottom: 4%; border-bottom: 2px solid; line-height: 2; text-align: center; white-space: nowrap; font-family: var(--vp-font-family-mono,monospace); }
.north { width: 7%; right: 7.6%; top: 8.5%; pointer-events: none; }
.north b { position: absolute; text-align: center; top: -68%; width: 100%; font-family: var(--vp-font-family-mono,monospace); }
.north svg { display: block; width: 100%; }
.area .north { top: 76%; left: 8%; }
.key { gap: 3.2%; padding-top: 9px; font-size: clamp(10px,1.45cqw,13px); color: var(--bunny-ink-2); flex-wrap: wrap; }
.key span::before { content: ''; display: inline-block; width: 10px; height: 10px; margin-right: 4px; background: #3cb080; border-radius: 2px; }
.key span:nth-child(2)::before { background: repeating-linear-gradient(-45deg,#b55761,#b55761 3px,#e09898 3px,#e09898 4px); }
.key span:nth-child(3)::before { background: #194e75; }
.key span:nth-child(4)::before { background: #e5aa53; border-radius: 100%; }
.area + .key span:nth-child(4)::before { background: #ffe4a7; border: 1px solid #165169; }
.pictures { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; min-width: 0; scroll-margin-block: var(--history-scroll-offset, 80px) 30px; }
.pictures :deep(.release-image), .pictures :deep(.release-image__trigger) { display: block; margin: 0; width: 100%; }
.pictures :deep(.release-image__trigger img) { width: 100%; height: auto; aspect-ratio: 16/9; display: block; object-fit: cover; }
.modes { gap: clamp(12px,2.75cqw,34px); border-bottom: var(--rule); }
.modes button { padding: 6px 1px 8px; border-bottom: 2px solid transparent; font-size: 15px; }
.modes button[aria-pressed=true] { color: var(--teal); border-color: currentColor; font-weight: 650; }
.steps, .strip { gap: 5px; min-height: 38px; padding-bottom: 4px; }
.steps button { border-bottom: var(--rule); min-width: 28px; padding: 6px 5px; white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.steps button[aria-pressed=true] { background: var(--pale); flex: 1; color: var(--teal); font-weight: 620; border-color: currentColor; }
.strip { justify-content: space-between; font-size: 15px; }
.strip span, .length, .walkways .scope, .foot { font-size: 13px; color: var(--bunny-ink-2); }
.reading, .lead { margin-top: 18px; padding: 16px 0; border-top: var(--rule); }
.reading { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 10px; }
.reading .modes { border: 0; }
.reading :is(p,.job) { grid-column: 1/-1; }
.job { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px; font-size: 15px; }
.job q { width: 100%; color: var(--teal); }
.lead, .foot { gap: 16px; justify-content: space-between; }
.lead button, .foot a { white-space: nowrap; }
.foot { padding-bottom: 14px; gap: 8px 20px; }
.foot span { margin-right: auto; }
.walkways p.scope { padding-top: 12px; }
@container (width < 765px) {
  .directory { grid-template-columns: repeat(3,minmax(0,1fr)); }
  .directory button { font-size: 13px; gap: 2px; padding: 6px; }
  .controls .pickers { gap: 7px; }
  .controls select { max-width: 100%; }
  .scales button { padding-inline: 10px; }
  .leaves { gap: 14px; }
  .modes button, .steps button { font-size: 13px; }
  .steps { gap: 2px; }
  .steps button { min-width: 23px; }
  .key span::before { width: 7px; height: 7px; margin-right: 2px; }
  .foot { flex-wrap: wrap; }
  .foot span { width: 100%; }
}
@container (width < 635px) {
  .totals { gap: 6px 15px; }
  .totals small { width: 100%; }
  .totals b { font-size: 18px; }
  .controls { display: grid; gap: 9px; grid-template-columns: minmax(0,1fr); }
  .scales button { flex: 1; }
  .controls select { width: 100%; font-size: 13px; }
  .controls .ward-index { width: 42%; }
  .controls .route-index { flex: 1; }
  .leaves { grid-template-columns: minmax(0,1fr); }
  .map-block { width: min(100%, 400px); margin: auto; }
  .key { justify-content: space-between; }
  .pictures { gap: 8px; }
  .modes { gap: clamp(7px,3.5cqw,18px); }
  .lead { flex-wrap: wrap; gap: 6px; }
  .reading { display: block; }
  .length { display: inline-block; margin: 4px 0; }
  .reading, .lead { padding: 10px 0; margin-top: 8px; }
  .lead p, .reading p { font-size: 14px; }
}
@container (width < 372px) {
  .controls .pickers { display: grid; gap: 5px; grid-template-columns: minmax(0,1fr); }
  .controls .ward-index { width: 100%; }
}
@container (width < 302px) {
  .chart .gate, .chart .shift { font-size: 9px; }
  .chart .pin { width: 21px; }
}
</style>
