<script setup lang="ts">
import { computed, ref } from 'vue'
import { data as city } from '../../data/white-tower-relief.data.mjs'

defineProps<{ copied: string }>()
const emit = defineEmits<{ copy: [query: string] }>()
const { stations: main, profile, hillsides } = city.relief
const paths = [
  {key: 'through', title: '山海长线', stations: main, profile, detail: '沿下城总图的红线走，从西山桥头经峡湾浮台和运河老街，到东海湾的回响酒馆。'},
  ...hillsides
]
const route = ref(0)
const current = computed(() => paths[route.value])
const stations = computed(() => current.value.stations)
const destination = computed(() => stations.value.length - 1)
const total = computed(() => stations.value[destination.value].metres)
const selected = ref(0)
const start = computed(() => stations.value[selected.value])
const reverse = ref(false)
const query = computed(() => {
  const initial = reverse.value ? destination.value : 0
  return '?trail=' + current.value.key + (reverse.value ? '&back=1' : '') +
    (selected.value === initial ? '' : '&from=' + start.value.id)
})
const remaining = computed(() => reverse.value ? start.value.metres : total.value - start.value.metres)
const heights = computed(() => current.value.profile.map(([,y]) => y))
const low = computed(() => Math.min(...heights.value))
const high = computed(() => Math.max(...heights.value))
const px = (m: number) => 12 + 896 * m / total.value
const py = (m: number) => 128 - 95 * (m - low.value) / (high.value - low.value || 1)
const slope = computed(() => current.value.profile.map(([x,y]) => px(x) + ',' + py(y)).join(' '))
const distance = (metres: number) => route.value ? metres + ' m' : (metres / 1000).toFixed(2) + ' km'
function depart(i: number) {
  selected.value = i
  if (!i || i === destination.value) reverse.value = !!i
}
function turn() {
  if (!selected.value || selected.value === destination.value) depart(destination.value - selected.value)
  else reverse.value = !reverse.value
}
function choose(i: number) {
  if(route.value === i)return
  route.value = i
  depart(0)
}
</script>

<template>
  <div id="starport-crossing" class="wt-chapter">
    <p class="wt-folio">L3　/　沿街高程</p>
    <h2>八个街口与两条山径</h2>
    <div class="wt-choices" role="group" aria-label="选择步行路线">
      <button v-for="(r,i) in paths" :key="r.key" type="button" :aria-pressed="i === route" @click="choose(i)">{{ r.title }}</button>
    </div>
    <p aria-live="polite">{{ current.detail }}</p>
    <div class="wt-extents">平距 {{ distance(total) }}　·　海拔 {{ low }} – {{ high }} m　·　纵向放大</div>
    <svg class="wt-slope" viewBox="0 0 920 151" role="img" :aria-label="current.title + '沿途海拔变化，标号与起点列表对应'">
      <path v-for="y in [33, 80.5, 128]" :key="y" :d="'M12 ' + y + 'h896'" stroke="currentColor" stroke-dasharray="4 4" opacity=".26" />
      <polygon :points="'12,146 ' + slope + ' 908,146'" fill="currentColor" opacity=".12" />
      <polyline :points="slope" stroke="currentColor" stroke-width="3" fill="none" />
      <g v-for="(s,i) in stations" :key="s.id" :transform="'translate(' + px(s.metres) + ',' + py(s.elevation) + ')'">
        <circle :r="i === selected ? 10 : 5" :fill="i === selected ? 'var(--wt-rust)' : 'currentColor'" stroke="var(--bunny-paper)" stroke-width="2" />
        <text y="-14" text-anchor="middle" :fill="i === selected ? 'var(--wt-rust)' : 'currentColor'">{{ i+1 }}</text>
      </g>
    </svg>
    <div class="wt-stations" :class="{ 'wt-hillside': route }" role="group" aria-label="选择出发位置">
      <button v-for="(s, i) in stations" type="button" :key="s.id" :aria-pressed="i === selected" @click="depart(i)">
        <b>{{ i + 1 }}　{{ s.name }}</b>
        <span>海拔 {{ s.elevation }} m</span>
        <span>距{{ route ? '街口' : '西端' }} {{ distance(s.metres) }}</span>
      </button>
    </div>
    <div class="wt-trail-foot wt-crossing">
      <div>
        <b aria-live="polite">{{ start.name }} → {{ stations[reverse ? 0 : destination].name }}　{{ distance(remaining) }}</b>
        <button type="button" @click="turn">调转方向</button>
      </div>
      <div>
        <span>仅适用于五公里双层城原型。按 Q 查看步道，按 G 切换跟走。</span>
        <button type="button" @click="emit('copy', query)" :aria-label="'复制' + current.title + '参数 ' + query">
          <code>{{ query }}</code>
          <span aria-live="polite">{{ copied === query ? '已复制' : copied === 'manual-' + query ? '请手动复制' : '复制参数' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wt-choices { display: flex; gap: 6px; margin: 12px 0; }
.wt-choices button { font-size: 14px; padding: 8px 12px; color: var(--wt-water); border-bottom: 2px solid transparent; }
.wt-choices button[aria-pressed="true"] { color: var(--wt-rust); border-color: currentColor; font-weight: 700; }
.wt-choices button:hover { background: var(--bunny-fabric); }
.wt-extents { font-size: 14px; color: var(--bunny-ink-2); }
.wt-slope { display: block; width: 100%; margin: 18px 0; color: var(--wt-water); font: 700 20px var(--artbook-display-en); }
.wt-stations { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 5px; margin: 12px 0; }
.wt-hillside { grid-template-columns: repeat(5, minmax(0,1fr)); }
.wt-stations button { display: grid; padding: 11px; text-align: left; background: var(--bunny-fabric); color: var(--wt-water); line-height: 1.6; }
.wt-stations button:hover { box-shadow: inset 0 0 0 1px var(--wt-rust); }
.wt-stations button[aria-pressed="true"] { background: var(--wt-water); color: var(--bunny-paper); }
.wt-stations b { font-size: 15px; }
.wt-stations span { font-size: 13px; font-variant-numeric: tabular-nums; }
.wt-crossing button { max-width: 100%; overflow-wrap: anywhere; }
.wt-crossing code { white-space: normal; }
@container (max-width: 735px) {
  .wt-choices button { flex: 1; padding: 8px 0; }
  .wt-stations { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .wt-stations button { padding: 7px; }
  .wt-stations b { font-size: 14px; }
}
</style>
