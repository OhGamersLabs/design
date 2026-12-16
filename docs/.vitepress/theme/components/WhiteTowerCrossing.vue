<script setup lang="ts">
import { computed, ref } from 'vue'
import { data } from '../../data/world.data.mjs'

defineProps<{ copied: string }>()
const emit = defineEmits<{ copy: [query: string] }>()
const { stations, profile } = data.starport!.relief
const destination = stations.length - 1
const total = stations[destination].metres
const selected = ref(0)
const start = computed(() => stations[selected.value])
const reverse = ref(false)
const query = computed(() => {
  const initial = reverse.value ? destination : 0
  return '?trail=through' + (reverse.value ? '&back=1' : '') +
    (selected.value === initial ? '' : '&from=' + start.value.id)
})
const remaining = computed(() => reverse.value ? start.value.metres : total - start.value.metres)
const px = (m: number) => 12 + 896 * m / total
const py = (m: number) => 135 - m / 4
const slope = profile.map(([x,y]) => px(x) + ',' + py(y)).join(' ')
function depart(i: number) {
  selected.value = i
  if (!i || i === destination) reverse.value = !!i
}
function turn() {
  if (!selected.value || selected.value === destination) depart(destination - selected.value)
  else reverse.value = !reverse.value
}
</script>

<template>
  <div id="starport-crossing" class="wt-chapter">
    <p class="wt-folio">L3　/　沿街高程</p>
    <h2>山海长线与八个街口</h2>
    <p>沿下城总图的红线走，西山桥头到回响酒馆全程 {{ (total / 1000).toFixed(2) }} 公里。曲线按道路折点绘制，纵向已放大。选一处出发，再把复制的参数加在游戏地址末尾。</p>
    <svg class="wt-slope" viewBox="0 0 920 151" role="img" aria-label="沿路逐渐下山，峡湾浮台海拔九十五米，过桥市后贴近海岸">
      <path v-for="y in [10, 72.5, 135]" :key="y" :d="'M12 ' + y + 'h896'" stroke="currentColor" stroke-dasharray="4 4" opacity=".26" />
      <polygon :points="'12,146 ' + slope + ' 908,146'" fill="currentColor" opacity=".12" />
      <polyline :points="slope" stroke="currentColor" stroke-width="3" fill="none" />
      <g v-for="(s,i) in stations" :key="s.id" :transform="'translate(' + px(s.metres) + ',' + py(s.elevation) + ')'">
        <circle :r="i === selected ? 10 : 5" :fill="i === selected ? 'var(--wt-rust)' : 'currentColor'" stroke="var(--bunny-paper)" stroke-width="2" />
        <text :y="i ? -17 : 32" text-anchor="middle" :fill="i === selected ? 'var(--wt-rust)' : 'currentColor'">{{ i+1 }}</text>
      </g>
    </svg>
    <div class="wt-stations" role="group" aria-label="选择长线出发街口">
      <button v-for="(s, i) in stations" type="button" :key="s.id" :aria-pressed="i === selected" @click="depart(i)">
        <b>{{ i + 1 }}　{{ s.name }}</b>
        <span>海拔 {{ s.elevation }} m</span>
        <span>距西端 {{ (s.metres / 1000).toFixed(2) }} km</span>
      </button>
    </div>
    <div class="wt-trail-foot wt-crossing">
      <div>
        <b aria-live="polite">{{ start.name }} → {{ stations[reverse ? 0 : destination].name }}　{{ (remaining / 1000).toFixed(2) }} km</b>
        <button type="button" @click="turn">调转方向</button>
      </div>
      <div>
        <span>在街头按 Q 打开山海步道，按 G 切换跟走。</span>
        <button type="button" @click="emit('copy', query)" :aria-label="'复制山海长线参数 ' + query">
          <code>{{ query }}</code>
          <span aria-live="polite">{{ copied === query ? '已复制' : copied === 'manual-' + query ? '请手动复制' : '复制参数' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wt-slope { display: block; width: 100%; margin: 18px 0; color: var(--wt-water); font: 700 20px var(--artbook-display-en); }
.wt-stations { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 5px; margin: 12px 0; }
.wt-stations button { display: grid; padding: 11px; text-align: left; background: var(--bunny-fabric); color: var(--wt-water); line-height: 1.6; }
.wt-stations button:hover { box-shadow: inset 0 0 0 1px var(--wt-rust); }
.wt-stations button[aria-pressed="true"] { background: var(--wt-water); color: var(--bunny-paper); }
.wt-stations b { font-size: 15px; }
.wt-stations span { font-size: 13px; font-variant-numeric: tabular-nums; }
.wt-crossing button { max-width: 100%; overflow-wrap: anywhere; }
.wt-crossing code { white-space: normal; }
@container (max-width: 735px) {
  .wt-stations { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .wt-stations button { padding: 7px; }
  .wt-stations b { font-size: 14px; }
}
</style>
