<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref } from 'vue'
import { data as archive } from '../../data/white-tower-streets.data.mjs'
import { data as disc } from '../../data/disc.data.mjs'
import WorldImage from './WorldImage.vue'
import StreetProof from './StreetProof.vue'

interface Study {
  zoneId: string
  plate: string
  paletteHex: string[]
  motif: string
  parts: string
  light: string
  control: string
  skyline?: string
  vessel?: { id: string; quay: string; name: string; form: string; light: string }
  lift?: { site: string; name: string; to: string; destination: string; roof: string }
  corner?: { site: string; name: string; action: string; reset: string; setting: string; result: string; reprise?: string }
  access?: string[]
  entrances?: { key: string; site: string; name: string; via: string }[]
}
type Section = Study & { key: string; label: string; level: string }
type Ward = Study & { number: number; name: string; id: string; deck: 'upper' | 'lower' }
const atlas: { status: string; center: Section[]; streets: Ward[] } = archive.streetAtlas
const lists = (['upper', 'lower'] as const).map(deck =>
  atlas.streets.filter(street => street.deck === deck).sort((a, b) => a.number - b.number))
const selected = ref('court')
const paired = ref(false)
const selectedStreet = computed(() => atlas.streets.find(s => s.id === selected.value))
const elevation = computed(() => atlas.center.find(s => s.key === selected.value) || atlas.center[0])
const views = computed(() => {
  const street = selectedStreet.value
  if (!street) return [elevation.value]
  return paired.value ? lists.map(list => list[street.number - 1]) : [street]
})
const anchors = [...atlas.center.map(s => s.key), ...atlas.streets.map(s => s.id)]
const mark = (s: Ward) => (s.deck === 'upper' ? '上' : '下') + s.number
function restore() {
  const key = location.hash.replace(/^#street-/, '')
  if (!anchors.includes(key)) return
  selected.value = key
  paired.value = false
  nextTick(() => requestAnimationFrame(() => document.getElementById('disc-streets')?.scrollIntoView({ block: 'start' })))
}
function select(key: string) {
  selected.value = key
  paired.value = false
  history.replaceState(history.state, '', '#street-' + key)
}
onMounted(() => {
  restore()
  window.addEventListener('hashchange', restore)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', restore))
</script>

<template>
  <section id="disc-streets" class="streets" aria-labelledby="street-title">
    <div class="bunny-section-heading">
      <h2 id="street-title">白塔星城 · 十三区街景</h2>
      <p>从中心白塔出发，沿六个扇区顺时针读城。每列对照同一方位的上城与下城。在原设下方切换实机画面，点图放大查看。</p>
    </div>
    <div class="directory" role="group" aria-label="选择街区">
      <button id="street-court" type="button" class="central" :aria-pressed="!selectedStreet" @click="select('court')">
        <span>00</span>中心白塔
      </button>
      <template v-for="list in lists" :key="list[0].deck">
        <button v-for="s in list" :key="s.id" :id="'street-' + s.id" type="button" :aria-pressed="selected === s.id"
          :style="{ '--swatch': s.paletteHex[2] }" @click="select(s.id)">
          <span>{{ mark(s) }}</span>{{ s.name }}
        </button>
      </template>
    </div>

    <div v-if="!selectedStreet" class="heights" role="group" aria-label="中心白塔的三个高度">
      <button v-for="s in atlas.center" :key="s.key" type="button" :aria-pressed="selected === s.key" @click="select(s.key)">
        {{ s.label }} <small>{{ s.level }}</small>
      </button>
    </div>
    <div v-else class="pair">
      <span>第 {{ selectedStreet.number }} 扇区</span>
      <button type="button" :aria-pressed="paired" @click="paired = !paired">
        {{ paired ? '返回单区' : '上下城并看' }} <span aria-hidden="true">{{ paired ? '↩' : '⇅' }}</span>
      </button>
    </div>

    <div class="views" :class="{ paired: views.length === 2 }" aria-live="polite">
      <article v-for="scene in views" :key="scene.plate">
        <div class="plate">
          <WorldImage :assets="disc.assets" :id="scene.plate" :caption="'name' in scene ? scene.name + ' · 原设' : '白塔 · ' + (scene.key === 'court' ? '主轴工程图' : scene.label + '原设')" group="city-study" />
        </div>
        <div class="notes">
          <div class="kicker">
            <span>{{ 'name' in scene ? mark(scene) + ' 区' : '00 中枢' }}</span>
            <small>{{ atlas.status }}</small>
          </div>
          <h3>{{ 'name' in scene ? scene.name : scene.label }}</h3>
          <p class="lead">{{ scene.motif }}</p>
          <ul class="swatches" :aria-label="'name' in scene ? '原设色板' : '建议色板'">
            <li v-for="c in scene.paletteHex" :key="c" :title="c" :aria-label="c"><i :style="{ backgroundColor: c }" /></li>
          </ul>
          <dl>
            <div v-if="scene.skyline"><dt>远看</dt><dd>{{ scene.skyline }}</dd></div>
            <div><dt>近看</dt><dd>{{ scene.parts }}</dd></div>
            <div><dt>光影</dt><dd>{{ scene.light }}</dd></div>
          </dl>
          <p class="mood" v-if="'name' in scene"><strong>原设光色</strong>　{{ scene.control.replace(/#[0-9a-f]{6}/gi, '').replace(/（[ /]+）/g, '').trim() }}</p>
          <a v-if="'name' in scene && scene.corner" :href="'#area-' + scene.corner.site">查看全区与步行图 ↓</a>
          <a :href="'#' + scene.zoneId">{{ 'name' in scene ? '查阅本扇区原设与构件图' : '查阅白塔轴线与温室剖面' }} ↓</a>
        </div>
        <StreetProof :key="scene.plate" :elevation="'key' in scene ? scene.key : undefined"
          :area="'name' in scene ? scene.name : '中心白塔'" :skyline="scene.skyline || ''"
          :corner="scene.corner" :vessel="scene.vessel" :lift="scene.lift" :access="scene.access || []" :entrances="scene.entrances || []" :dense="views.length > 1" />
      </article>
    </div>
    <div v-if="!selectedStreet" class="axis">
      <svg viewBox="0 0 272 191" role="img" aria-label="白塔高度示意，顶冠、前庭和柱脚由同一根中轴贯穿">
        <g stroke="currentColor" stroke-width="1.1" fill="none" stroke-linejoin="round">
          <path d="M96 6V188" stroke-dasharray="3 4" opacity=".5"/>
          <path d="M90 30 96 5 102 30 M82 41Q82 23 96 23T110 41Z M91 41Q91 13 101 41 M80 42H112V48H80Z"/>
          <path d="M83 48 77 101 59 116H133L115 101 109 48 M90 48 87 101 79 116 M102 48 105 101 113 116"/>
          <path d="M79 87H114 M81 66H111 M77 101H115 M8 116H183V123H8Z M8 123L70 146H122L183 123 M73 123 67 165 44 179H148L125 165 119 123 M78 165H114 M91 123V177 M101 123V177 M12 182H179 M29 185H167"/>
          <path d="M110 38H202 M136 113H202 M149 176H202" stroke-dasharray="2 2"/>
        </g>
        <g v-for="item in [{ key:'crown', y:38, label:'温室' }, { key:'court', y:113, label:'前庭' }, { key:'foot', y:176, label:'风场' }]"
          :key="item.key" :fill="selected === item.key ? '#AD3A25' : '#645C4F'">
          <circle cx="202" :cy="item.y" :r="selected === item.key ? 4 : 2"/>
          <text x="214" :y="item.y + 4" font-size="13" :font-weight="selected === item.key ? 700 : 400">{{ item.label }}</text>
        </g>
      </svg>
      <div>
        <strong>{{ elevation.level }} · {{ elevation.label }}</strong>
        <p>{{ elevation.control }}</p>
        <small>中轴关系示意，纵向未按比例绘制。三处共用一个中枢编号，十二城区的人口和用地统计保持原值。</small>
      </div>
    </div>
  </section>
</template>

<style scoped>
.streets { --line: 1px solid var(--bunny-rule); scroll-margin-top: 88px; }
.streets button { cursor: pointer; color: var(--bunny-ink); transition: background .16s; }
.streets button:focus-visible { outline: 3px solid #a36c2f; outline-offset: -3px; }
.directory { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 1px; background: var(--bunny-h0-bar); border: 1px solid var(--bunny-h0-bar); }
.directory button, .heights button { text-align: left; font-weight: 600; background: var(--bunny-paper); padding: 11px 12px; line-height: 1.5; font-size: 14px; }
.directory button span { font: 11px/1.4 ui-monospace, monospace; letter-spacing: .08em; display: flex; align-items: center; gap: 6px; margin-bottom: 3px; }
.directory button span::before { content: ''; display: inline-block; width: 13px; height: 5px; background: var(--swatch, #c59b53); border: 1px solid #87755438; }
.directory button.central { grid-row: span 2; }
.streets button:hover { background: var(--bunny-fabric); }
.directory button[aria-pressed=true] { color: #fffdf9; background: #282723; }
.heights, .pair, .kicker { display: flex; gap: 1em; align-items: center; }
.heights, .pair { margin-top: 10px; border-bottom: var(--line); min-height: 46px; }
.heights button { border-bottom: 2px solid transparent; padding: 9px 0; }
.heights button[aria-pressed=true] { border-bottom-color: var(--artbook-vermilion); color: #923d27; }
.heights small { color: var(--bunny-ink-2); margin-left: .5em; font-weight: 400; }
.pair { justify-content: space-between; font-size: 14px; }
.pair button { padding: 5px 10px; border: var(--line); }
.views { display: grid; padding: 22px 0; border-bottom: var(--line); }
.views article { display: grid; grid-template-columns: minmax(0, 1.46fr) minmax(320px, 1fr); gap: clamp(18px, 2.6vw, 44px); }
.plate, .notes, .views article { min-width: 0; }
.plate :deep(.release-image), .plate :deep(.release-image__trigger) { margin: 0; padding: 0; }
.plate :deep(.release-image__trigger img) { max-height: 520px; border-radius: 0; background: var(--bunny-table); }
.plate :deep(.release-image__caption) { font-size: 13px; margin-top: 8px; }
.kicker { justify-content: space-between; font-size: 13px; color: var(--bunny-ink-2); }
.kicker span { font-weight: 600; color: #81562e; letter-spacing: .1em; }
.streets h3 { font: 600 clamp(24px,2.4vw,35px)/1.32 var(--artbook-serif); margin: 8px 0; letter-spacing: .03em; }
.streets p.lead { font-size: 16px; line-height: 1.7; margin: 0; }
.streets ul.swatches { display: flex; gap: 4px; padding: 0; margin: 16px 0; list-style: none; }
.streets ul.swatches li { flex: 1; min-width: 0; margin: 0; }
.swatches i { display: block; height: 18px; border: 1px solid #3331; margin-bottom: 5px; }
.notes dl { margin: 12px 0; }
.notes dl div { display: grid; gap: 12px; grid-template-columns: 2.3em 1fr; border-top: var(--line); padding: 8px 0; font-size: 14px; line-height: 1.65; }
.notes :is(dt, dd) { margin: 0; padding: 0; }
.notes dt { font-weight: 600; }
.notes dd, .axis small { color: var(--bunny-ink-2); }
.notes a { font-size: 13px; }
.streets p.mood { margin: 0 0 14px; border-top: var(--line); padding-top: 8px; font-size: 13px; line-height: 1.6; color: var(--bunny-ink-2); }
.paired { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 25px; }
.paired article { display: flex; flex-direction: column; gap: 14px; }
.axis { display: grid; grid-template-columns: minmax(160px, 23%) 1fr; align-items: center; background: var(--bunny-table); padding: 16px 22px; column-gap: 24px; border-bottom: var(--line); }
.axis svg { width: 100%; max-height: 152px; color: #6c5737; }
.streets .axis p { margin: 7px 0; font-size: 14px; line-height: 1.65; }
@media (max-width: 1140px) {
  .directory button { font-size: 13px; padding: 9px 6px; }
  .directory button span { font-size: 10px; }
}
@media (max-width: 880px) {
  .directory { grid-template-columns: repeat(3,minmax(0,1fr)); }
  .directory button.central { grid-column: 1 / -1; grid-row: auto; }
  .directory button.central span { display: inline-flex; margin-right: 12px; }
  .directory button { padding: 8px; }
  .heights { gap: 8px; justify-content: space-between; }
  .heights small { display: block; margin: 2px 0 0; font-size: 11px; }
  .views article, .paired { grid-template-columns: minmax(0,1fr); }
  .paired article + article { padding-top: 16px; border-top: var(--line); }
  .axis { grid-template-columns: 1fr; padding: 14px; }
  .axis svg { max-height: 120px; }
}
@media (max-width: 390px) {
  .directory button, .heights button { font-size: 12px; }
}
</style>
