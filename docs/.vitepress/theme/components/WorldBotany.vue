<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as study } from '../../data/white-tower-streets.data.mjs'
import ReleaseImage from './ReleaseImage.vue'

interface Garden {
  id: string
  name: string
  zoneId: string
  site: string
  mark: string
  ratio: number | null
  heading: string
  description: string
  placement: string
  examples: string[]
  caption: string
  excursions: { site: string; name: string; route: string }[]
}
interface Specimen {
  code: string
  area: string
  site: string
  name: string
  model: string
  title: string
  note: string
}
const { areas, specimens, status, scope }: {
  areas: Garden[]
  specimens: Specimen[]
  status: string
  scope: string
} = study.botany
const trips = areas.flatMap(a => a.excursions.map(t => ({ ...t, area: a })))
const index = new Map(specimens.map(q => [q.code, q]))
const plate = (id: string) => '/site/gardens/' + id + '.webp'
const leaf = (id: string) => withBase(plate('leaves/' + id))
const archive = withBase('/site/botany/index.html')
const tabs = [
  { id: 'garden', label: '按街区', count: areas.length },
  { id: 'flora', label: '看标本', count: specimens.length },
  { id: 'visit', label: '去走访', count: trips.length },
] as const
type Mode = typeof tabs[number]['id']
const mode = ref<Mode>('garden')
const area = ref(areas[0])
const plant = ref(specimens[0])
const trip = ref(trips[0])
const related = computed(() => areas.filter(a => a.examples.includes(plant.value.code)))
const book = ref<HTMLElement>()
function show(tab: Mode, target?: string, write = true) {
  let hash
  if (tab === 'garden') {
    const ward = target ? areas.find(a => a.site === target) : area.value
    if (!ward) return
    area.value = ward
    const examples = ward.examples
    if (examples.length && !examples.includes(plant.value.code)) plant.value = index.get(examples[0])!
    if (ward.excursions.length && trip.value.area.id !== ward.id) trip.value = trips.find(t => t.area.id === ward.id)!
    hash = ward.site
  } else if (tab === 'flora') {
    const sprig = target ? index.get(target) : plant.value
    if (!sprig) return
    plant.value = sprig
    area.value = areas.find(a => a.id === sprig.area)!
    hash = sprig.code
  } else {
    const stop = target ? trips.find(t => t.site === target) : trip.value
    if (!stop) return
    trip.value = stop
    area.value = stop.area
    hash = stop.site
  }
  mode.value = tab
  if (write) history.replaceState(history.state, '', '#' + tab + '-' + hash)
  // The directory can wrap on a phone. Keep the relevant heading visible.
  nextTick(() => {
    if (!write) requestAnimationFrame(() => book.value?.scrollIntoView({ block: 'start' }))
    else if ((book.value?.getBoundingClientRect().top ?? 0) < 0) book.value?.scrollIntoView({ block: 'start' })
  })
}
function restore() {
  const [, part, key] = /^#(flora|garden|visit)-([a-zA-Z0-9]+)$/.exec(location.hash) || []
  if (part && key) show(part as Mode, key, false)
}
onMounted(() => {
  restore()
  window.addEventListener('hashchange', restore)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', restore))
</script>

<template>
  <section id="starport-botany" ref="book" class="botany" aria-labelledby="garden-title">
    <div class="bunny-section-heading">
      <h2 id="garden-title">白塔花木志</h2>
      <p>从前庭的白花木兰走到塔下的湿石壁。选一处街区，看看它留给植物的空间，也看看哪些街道连一盆花都没有。</p>
    </div>
    <div class="bar">
      <div role="group" aria-label="浏览花木志">
        <button v-for="tab in tabs" :key="tab.id" type="button" :aria-pressed="mode === tab.id"
          :data-mode="tab.id" @click="show(tab.id)">{{ tab.label }}<small>{{ tab.count }}</small></button>
      </div>
      <a :href="archive" target="_blank" rel="noopener">植物参考库 · 896 ↗</a>
    </div>
    <template v-if="mode === 'garden'">
      <div class="wards" role="group" aria-label="各区绿化">
        <button v-for="a in areas" :key="a.id" :id="'garden-' + a.site" type="button" :data-site="a.site"
          :aria-pressed="area.id === a.id" @click="show('garden', a.site)">
          <span>{{ a.mark }}</span>{{ a.name }}
        </button>
      </div>
      <div :key="area.site" class="spread" aria-live="polite">
        <ReleaseImage :src="plate(area.site)" :width="1280" :height="720" :alt="area.name + ' · ' + area.caption"
          :lightbox-caption="area.name + ' · ' + area.caption" :caption="area.caption" />
        <article>
          <div class="meta"><span>{{ area.name }}</span>
            <b v-if="area.ratio !== null" :class="{ empty: !area.ratio }">原设绿化 {{ Math.round(area.ratio * 100) }}%</b>
            <b v-else>前庭 / 108 层</b></div>
          <h3>{{ area.heading }}</h3>
          <p>{{ area.description }}</p>
          <p>{{ area.placement }}</p>
          <div class="jump"><a v-if="area.ratio !== null" :href="'#area-' + area.site">步行图 ↑</a><a :href="'#street-' + area.id">本区街景 ↑</a><a :href="'#' + area.zoneId">原设与构件 ↓</a></div>
        </article>
      </div>
      <div v-if="area.examples.length" class="swatches" role="group" aria-label="本区用到的植物">
        <strong>查看标本</strong>
        <button v-for="id in area.examples" :key="id" :data-specimen="id" type="button" @click="show('flora', id)">
          <img :src="leaf(id)" width="72" height="72" alt="" loading="lazy">
          <span>{{ index.get(id)?.name }}</span>
        </button>
      </div>
      <div v-if="area.excursions.length" class="jump outings">
        <strong>街区走访</strong>
        <button v-for="stop in area.excursions" :key="stop.site" type="button"
          @click="show('visit', stop.site)">{{ stop.name }} →</button>
      </div>
    </template>
    <template v-else-if="mode === 'flora'">
      <div class="stamps" role="group" aria-label="标本索引">
        <button v-for="q in specimens" :key="q.code" type="button" :aria-pressed="q.code === plant.code"
          :data-specimen="q.code" :aria-label="q.name" :title="q.name" @click="show('flora', q.code)">
          <img :src="leaf(q.code)" alt="" width="72" height="72" loading="lazy">
        </button>
      </div>
      <div :key="plant.code" class="spread" aria-live="polite">
        <ReleaseImage :src="plate(plant.code)" :width="1280" :height="720"
          :alt="area.name + ' · ' + plant.name" :caption="area.name + ' · ' + plant.title" :lightbox-caption="plant.note" />
        <article>
          <div class="meta"><span>{{ plant.site === 'roses' ? '108 层温室' : plant.site + ' · ' + area.name }}</span></div>
          <div class="mounted">
            <img :src="leaf(plant.code)" width="144" height="144" :alt="plant.name + '单株'">
            <h3>{{ plant.name }}</h3>
          </div>
          <p>{{ plant.note }}</p>
          <a class="origin" :href="archive + '#code=' + plant.code" target="_blank" rel="noopener">形态参考　{{ plant.model }} ↗</a>
        </article>
      </div>
      <div class="jump other">
        <strong>种植街区</strong><button v-for="a in related" :key="a.site" type="button" @click="show('garden', a.site)">{{ a.name }} →</button>
      </div>
    </template>
    <template v-else>
      <div class="trips" role="group" aria-label="七处走访">
        <button v-for="t in trips" :key="t.site" type="button" :aria-pressed="t.site === trip.site" :data-stop="t.site"
          @click="show('visit', t.site)"><span>{{ t.site }}</span>{{ t.name }}</button>
      </div>
      <div :key="trip.site" class="spread" aria-live="polite">
        <ReleaseImage :src="plate('outing-' + trip.site)" :width="1280" :height="720" :alt="trip.name"
          :caption="area.name + ' · ' + trip.name" :lightbox-caption="trip.name + ' · ' + trip.route" />
        <article>
          <div class="meta"><span>{{ area.name }}</span><b>{{ trip.site }}</b></div>
          <h3>{{ trip.name }}</h3>
          <p>{{ trip.route }}</p>
          <p class="remark">游玩时按 O，打开「街角与门厅」，在{{ area.name }}找到这段路线。</p>
          <div class="jump"><button type="button" @click="show('garden', area.site)">查看本区种植 →</button></div>
        </article>
      </div>
    </template>
    <p class="colophon"><b>{{ status }}</b>　{{ scope }}　形态参考来自
      <a href="https://samg-coder.github.io/ProcThreeTree/" target="_blank" rel="noopener noreferrer">TreeGen Studio</a> ·
      <a :href="withBase('/site/botany/TreeGen-LICENSE.txt')" target="_blank" rel="noopener">MIT 许可</a>。</p>
  </section>
</template>


<style scoped>
.botany {
  --forest: #245249;
  --line: 1px solid var(--bunny-rule);
  --wash: #6c856614;
  color: var(--bunny-ink);
  scroll-margin-top: 82px;
  container-type: inline-size;
}
.botany :is(button,a) { transition: color .15s, background-color .15s; }
.botany a { color: var(--forest); text-underline-offset: .27em; }
.botany button { cursor: pointer; color: var(--bunny-ink); line-height: 1.55; }
.botany button:hover { background-color: var(--wash); }
.botany :focus-visible { outline: 2px solid #945629; outline-offset: -3px; }
.bar, .bar div, .meta, .mounted, .jump, .swatches { display: flex; align-items: center; flex-wrap: wrap; }
.bar { gap: .5em; justify-content: space-between; border-bottom: var(--line); }
.bar div { gap: clamp(12px, 3.5cqw, 44px); }
.bar button { font-size: 16px; font-weight: 650; border-bottom: 3px solid transparent; padding: 13px 0; }
.bar small { margin-left: 6px; font: 12px var(--vp-font-family-mono, monospace); }
.bar button[aria-pressed=true] { color: var(--forest); border-bottom-color: currentColor; }
.bar a { font-size: 14px; }
.wards, .stamps, .trips { display: grid; gap: 5px; margin: 14px 0 16px; }
.wards, .trips { grid-template-columns: repeat(7, minmax(0, 1fr)); }
.wards button, .trips button {
  border: var(--line); display: grid; place-content: center; justify-items: center;
  font-size: 14px; font-weight: 550; padding: .6em .05em;
}
.wards span, .trips span { font-size: 11px; opacity: .76; letter-spacing: .08em; }
.wards button:first-of-type { grid-row: span 2; }
:is(.wards, .trips) button[aria-pressed=true] { background-color: var(--forest); border-color: var(--forest); color: #fffaf0; }
.spread { display: grid; align-items: start; grid-template-columns: minmax(0,1.68fr) minmax(295px,1fr); gap: clamp(16px, 2.4cqw, 36px); }
.spread article { min-width: 0; }
.spread :deep(figure) { margin: 0; width: 100%; }
.spread :deep(.release-image__trigger img) { aspect-ratio: 16/9; }
.meta { justify-content: space-between; color: var(--forest); font-weight: 600; font-size: 14px; letter-spacing: .045em; }
.meta b { padding: 2px 7px; background-color: var(--wash); font-weight: 550; }
.meta .empty { background: #74736e19; color: #565450; }
.spread h3 { font-size: clamp(21px,2.3cqw,30px); margin: .4em 0; line-height: 1.4; }
.spread p { margin: .55em 0; line-height: 1.75; font-size: 15px; }
.spread .remark, .colophon { color: var(--bunny-ink-2); }
.jump { gap: .2em 1.25em; font-size: 14px; }
.jump button { color: var(--forest); min-height: 34px; text-decoration: underline; text-underline-offset: .25em; }
.swatches, .other { border-top: var(--line); padding-top: 9px; margin-top: 14px; }
.swatches { gap: 8px; }
.swatches strong, .jump strong { font-size: 14px; margin-right: 8px; }
.swatches button { display: grid; justify-items: center; font-size: 13px; padding: 4px 8px; }
.swatches img { width: 76px; height: 76px; object-fit: contain; }
.stamps { grid-template-columns: repeat(12, minmax(0,1fr)); }
.stamps button { display: grid; place-items: center; background: var(--wash); border: 1px solid transparent; }
.stamps button:hover { border-color: #789d89; }
.stamps img { width: min(100%, 76px); aspect-ratio: 1; height: auto; object-fit: contain; }
.stamps button[aria-pressed=true] { border: 1px solid var(--forest); box-shadow: inset 0 0 0 2px #e6d4a9; background: #fffdf3; }
.mounted { gap: 8px; margin: 9px 0; flex-wrap: nowrap; }
.mounted img { width: clamp(86px, 10.5cqw, 138px); height: auto; aspect-ratio: 1; object-fit: contain; background: var(--wash); }
.origin { display: inline-block; font-size: 14px; }
.outings { margin-top: 9px; }
.botany .colophon { margin: 14px 0 0; border-top: var(--line); padding: 10px 0 0; font-size: 13px; line-height: 1.75; }
.colophon b { color: #86432d; }
@container (max-width: 834px) {
  .spread { grid-template-columns: minmax(0,1fr); gap: 12px; }
  .wards button, .trips button { font-size: 13px; }
  .swatches { gap: 6px; }
  .swatches button { padding: 4px; }
  .swatches img { width: 62px; height: 62px; }
  .trips { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@container (max-width: 670px) {
  .wards { grid-template-columns: repeat(3, minmax(0,1fr)); }
  .wards button, .trips button { display: flex; align-items: center; justify-content: center; gap: 3px; min-height: 40px; }
  .wards button:first-of-type { grid-row: auto; grid-column: 1 / -1; }
  .trips { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .trips button:last-of-type { grid-column: 1 / -1; }
  .stamps { grid-template-columns: repeat(6, minmax(0,1fr)); }
  .bar button { font-size: 14px; }
  .bar a { padding-bottom: 9px; font-size: 13px; }
  .swatches strong { width: 100%; }
  .swatches button { font-size: 12px; }
  .wards { gap: 3px; }
}
@container (max-width: 360px) {
  .wards button { display: grid; align-content: center; gap: 0; font-size: 12px; padding: 4px 0; }
  .wards button:first-of-type { display: flex; gap: 6px; }
  .bar div { gap: 9px; }
  .bar small { margin-left: 3px; }
}
</style>
