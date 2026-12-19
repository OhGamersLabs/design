<script setup lang="ts">
import WhiteTowerCrossing from './WhiteTowerCrossing.vue'
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { data as city } from '../../data/white-tower-relief.data.mjs'
import WorldImage from './WorldImage.vue'
import ReleaseImage from './ReleaseImage.vue'

const { hero, trails, survey } = city.relief
const reserved = survey.candidates.reduce((sum, item) => sum + item.area, 0)
const signed = (n: number) => (n > 0 ? '+' : '−') + Math.abs(n).toFixed(2)
const streetEntry = (key: string) => '?trail=' + key + '&street=walk'
const plan = defineModel<string>('plan', { default: 'lower' })
const plans = [
  { id: 'lower', name: '下城山海', detail: '按山势深浅着色。红线串起西山、炉坊、峡湾、运河与回响酒馆。青线分别通往炉街眺台和松岭眺台。' },
  { id: 'upper', name: '上城环渠', detail: '三道环渠半径约 667、1,050、1,433 米。浅青色径向带为九条透光晶廊，黑色空心圆为六座主井。' },
]
const plate = (id: string) => `/characters/world/wt-survey-${id}-latest.svg`
const copied = ref('')

function entry(key: string, way: number) {
  return '?trail=' + key + (way ? '&way=' + way : '')
}

async function copyTrail(query: string) {
  try {
    await navigator.clipboard.writeText(query)
    copied.value = query
  } catch {
    copied.value = 'manual-' + query
  }
}
</script>

<template>
  <section id="starport-relief" class="wt-atlas">
    <header class="wt-opening">
      <p class="wt-folio">{{ city.subtitle }}</p>
      <h3 class="world-detail-title">{{ city.title }} · 双层城存档</h3>
      <p class="wt-lead">{{ city.intro }}</p>
      <WorldImage :assets="city.assets" :id="hero.id" :caption="hero.caption" :detail="hero.detail" group="mountain-studies" />
      <dl class="wt-datums">
        <div v-for="fact in city.facts" :key="fact.term">
          <dt>{{ fact.term }}</dt>
          <dd>{{ fact.value }}<small>{{ fact.note }}</small></dd>
        </div>
      </dl>
    </header>

    <div id="disc-plan" class="wt-chapter">
      <p class="wt-folio">L3　/　山海总平面</p>
      <h2>一条山脊接入上下城</h2>
      <div class="wt-plan">
        <div>
          <div class="wt-switch" role="group" aria-label="切换上城与下城平面">
            <button v-for="p in plans" :key="p.id" type="button" :aria-pressed="plan === p.id"
              :aria-controls="'wt-plan-' + p.id" @click="plan = p.id">{{ p.name }}</button>
          </div>
          <div v-for="p in plans" v-show="plan === p.id" :id="'wt-plan-' + p.id" :key="p.id">
            <ReleaseImage single-file :src="plate(p.id)" :width="2560" :height="2160"
              :alt="p.name + '总平面'" :caption="p.name" :detail="p.detail" group="mountain-drawings" />
          </div>
        </div>
        <aside class="wt-index" aria-label="总图读法与手稿索引">
          <h3>沿山脊读图</h3>
          <p>以塔轴为原点，正东为 +X，正北为 −Z。切换上下两图时，白塔、六井和步桥都在原处。</p>
          <p>规划圆每侧比上盘多出 500 米，山口和岸线从这里见天。三处码头伸到圆外，西山继续向大陆延展。</p>
          <nav aria-label="四处山海手稿">
            <a v-for="(t, i) in trails" :key="t.key" :href="'#trail-' + t.key">
              <b>0{{ i + 2 }}</b><span>{{ t.title }}</span><span aria-hidden="true">↓</span>
            </a>
          </nav>
        </aside>
      </div>
    </div>

    <div id="starport-section" class="wt-chapter">
      <p class="wt-folio">L3　/　东西纵剖</p>
      <h2>从西山桥头到东海湾</h2>
      <ReleaseImage single-file :src="plate('section')" :width="3200" :height="1320" group="mountain-drawings"
        alt="西山与东海湾等比例剖面，白塔在海拔五百米的上城街面以上再升五百米"
        caption="沿塔轴取 Z = 0" detail="横纵同尺，地形按 12.5 米网格取样。六座主井均在剖切线以外。" />
      <div class="wt-columns">
        <p><b>山肩与塔脚</b>从 +285 米的山肩到 +18 米的塔脚，水平走过 1,960 米，地势降低 267 米。红线的平均坡度为 13.62%（7.76°）。实际街道随山谷折返。</p>
        <p><b>桥上与桥下</b>桥西端 +498.5 米，东端接入 +500 米街面。盘底的 +420 米是海拔，桥下街道越往山里走，头顶与上盘的距离越短。</p>
      </div>
    </div>

    <WhiteTowerCrossing :copied="copied" @copy="copyTrail" />

    <div id="starport-trails" class="wt-chapter">
      <p class="wt-folio">L4　/　四处山海手稿</p>
      <h2>从画里找到下脚的地方</h2>
      <p>设定画看气氛，局部图看实际路径。图纸上北下南，入口坐标依次为 X、Z，路线长度均为平距，单位为米。</p>
      <p>仅限五公里双层城原型。在街头按 <kbd>Q</kbd> 打开街区图，选择「山海步道」。也可以把下方参数加在游戏地址末尾。<kbd>G</kbd> 切换跟走和自由步行，<kbd>E</kbd> 操作沿途设施。</p>
      <article v-for="(t, i) in trails" :id="'trail-' + t.key" :key="t.key" class="wt-trail">
        <div class="wt-trail-head">
          <h3><em>0{{ i + 2 }}</em>{{ t.title }}</h3>
          <a :href="withBase('/history/disc#zone-' + t.zone)">下 {{ t.zone }} 区 · {{ t.ecosystem }}</a>
        </div>
        <div class="wt-columns">
          <WorldImage :assets="city.assets" :id="t.id" :caption="t.title + ' · 设定画'" group="mountain-studies" />
          <ReleaseImage single-file :src="plate(t.key)" :width="1760" :height="990" :alt="t.title + '路线平面'"
            :caption="t.title + ' · 路线图'" group="mountain-drawings" />
        </div>
        <p class="wt-route">{{ t.route }}</p>
        <div class="wt-columns">
          <p>{{ t.wayfinding }}</p>
          <p>{{ t.landscape }}</p>
        </div>
        <p class="wt-action"><b>{{ t.action }}</b>{{ t.feedback }}</p>
        <div class="wt-trail-foot">
          <span>入口　{{ t.location }}　{{ t.x }} / {{ t.z }}</span>
          <div>
            <span>从{{ t.street }}走到入口　{{ t.lead }} m</span>
            <button type="button" @click="copyTrail(streetEntry(t.key))" :aria-label="'复制从' + t.street + '出发的游戏参数'">
              <span aria-live="polite">{{ copied === streetEntry(t.key) ? '已复制' : copied === 'manual-' + streetEntry(t.key) ? streetEntry(t.key) : '复制沿街跟走参数' }}</span>
            </button>
          </div>
          <div v-for="(r, way) in t.routes" :key="r.name">
            <span>{{ r.name }}　{{ r.meters }} m</span>
            <button type="button" @click="copyTrail(entry(t.key, way))" :aria-label="'复制游戏参数 ' + entry(t.key, way)">
              <code>{{ entry(t.key, way) }}</code>
              <span aria-live="polite">{{ copied === entry(t.key, way) ? '已复制' : copied === 'manual-' + entry(t.key, way) ? '请手动复制' : '复制参数' }}</span>
            </button>
          </div>
        </div>
      </article>
    </div>

    <div id="starport-survey" class="wt-chapter">
      <p class="wt-folio">L3.5　/　下城步行复测</p>
      <h2>{{ survey.title }}</h2>
      <p>北部裸岩与潮滩增加了可通行的地面。山脊和溪谷仍减少约 14.2 公顷，主要是陡坡增多。炉后新石阶为山舍接回约 1.2 公顷的通路。</p>
      <ReleaseImage single-file :src="plate('access')" :width="2800" :height="1970" alt="重构前后下城自然用地和街道的双向连通对照"
        caption="下城步行复测 · 绿色为通过双向检查的格点，橙色为未通过的候选地" group="mountain-drawings" />
      <div class="wt-land">
        <div class="wt-total">
          <strong>{{ survey.connected.toFixed(2) }} km²</strong>
          <span>通过静态双向检查的格点折算面积</span>
          <p>约占下城干陆地的 {{ (survey.connected / survey.land * 100).toFixed(1) }}%。比改造前增加 {{ (survey.connected - survey.baseline).toFixed(2) }} km²。</p>
        </div>
        <dl>
          <div v-for="item in survey.candidates" :key="item.label">
            <dt>{{ item.label }}<small>{{ item.detail }}</small></dt>
            <dd>{{ item.linked.toFixed(2) }} km²<small>较原来 {{ signed(item.linked-item.before) }} km²</small></dd>
          </div>
        </dl>
      </div>
      <div class="wt-method"><b>筛查方法与限制</b>
        <p>{{ survey.basis }}</p>
        <p>每隔 1.5625 米取样。{{ survey.land.toFixed(2) }} km² 干陆地中，入选 {{ reserved.toFixed(2) }} km²，可站立 {{ survey.standing.toFixed(2) }} km²。{{ survey.note }}</p>
        <p>松岭山径从桥下穿过，实走连通。图上只按水平坐标取一层地面，桥下接出的约 1.55 公顷林地仍按未连通处理。</p>
        <div class="wt-sampling">
          <b>取样间距如何影响面积</b>
          <p>粗网格可能跨过一整条狭长通路。把间距从 3.125 米再减半，两次算出的净增量都约为 0.43 km²。上图采用间距最小的一组。</p>
          <div class="wt-check" v-for="r in survey.resolutions" :key="r.step">
            <span>间距 {{ r.step }} m</span><span>{{ r.before.toFixed(3) }} → {{ r.after.toFixed(3) }} km²</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


<style scoped>
.wt-atlas {
  --wt-water: #1c5559;
  --wt-rust: #a6331f;
  color: var(--bunny-ink);
  container-type: inline-size;
  margin-bottom: 60px;
}
.wt-atlas, .wt-chapter, .wt-trail { scroll-margin-top: calc(var(--vp-nav-height) + 20px); }
.wt-atlas :deep(.release-image__trigger) { padding: 0; background: transparent; }
.wt-atlas :deep(.release-image__trigger img) { width: 100%; max-height: none; height: auto; }
.wt-atlas :deep(.release-image__trigger:has(img[src*="wt-survey-"]) .release-image__hint) { display: none; }
.wt-atlas :deep(.release-image__caption) { margin: 8px 0 0; }
.wt-atlas :deep(.release-image + .release-image) { margin-top: 0; }
.wt-atlas .wt-folio {
  margin: 0 0 8px;
  color: var(--wt-rust);
  font-size: 13px;
  font-weight: 650;
  letter-spacing: .09em;
}
.wt-atlas .wt-opening h1 {
  margin: 0;
  font: 700 clamp(30px,5cqw,52px)/1.2 var(--artbook-serif);
}
.wt-opening .wt-lead { margin: 14px 0 23px; max-width: 44em; font-size: clamp(15px,1.8cqw,18px); }
.wt-atlas .wt-datums {
  display: grid;
  grid-template-columns: repeat(4,1fr);
  margin: 25px 0 0;
  padding: 16px 0;
  border-block: 1px solid var(--bunny-rule-strong);
}
.wt-datums > div { padding-inline: 16px; border-left: 1px solid var(--bunny-rule); }
.wt-datums > div:first-child { padding-left: 0; border-left: none; }
.wt-datums dt, .wt-atlas small { display: block; font: 400 13px/1.55 var(--vp-font-family-base); color: var(--bunny-ink-2); }
.wt-datums dd {
  margin: 3px 0 0;
  font: 600 clamp(23px,3.3cqw,34px)/1.3 var(--artbook-display-en);
  color: var(--wt-water);
}
.wt-chapter { margin-top: 52px; }
.wt-atlas .wt-chapter h2 { margin: 0 0 18px; font: 700 clamp(23px,3.6cqw,34px)/1.3 var(--artbook-serif); }
.wt-atlas .wt-chapter h3 { margin: 0; font: 700 21px/1.4 var(--artbook-serif); }
.wt-plan { display: grid; grid-template-columns: minmax(0,2.45fr) minmax(180px,1fr); gap: clamp(18px,3cqw,36px); }
.wt-switch { display: flex; margin-bottom: 12px; border-bottom: 1px solid var(--bunny-rule-strong); }
.wt-switch button { padding: 7px 18px; border-bottom: 3px solid transparent; color: var(--bunny-ink-2); }
.wt-switch [aria-pressed="true"] { color: var(--wt-rust); font-weight: 700; border-bottom-color: var(--wt-rust); }
.wt-atlas .wt-index { padding: 64px 0 0; }
.wt-index p { margin: 9px 0 16px; }
.wt-index nav { border-top: 1px solid var(--bunny-rule-strong); }
.wt-atlas .wt-index a { display: flex; align-items: center; gap: 10px; padding: 12px 0; border-bottom: 1px solid var(--bunny-rule); text-decoration: none; }
.wt-index b, .wt-atlas em { color: var(--wt-rust); font: 700 24px/1.15 var(--artbook-display-en); }
.wt-index a span:last-child { margin-left: auto; color: var(--wt-rust); }
.wt-atlas .wt-index a:hover { color: var(--wt-rust); }
.wt-atlas .wt-columns { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 10px 24px; }
.wt-atlas .wt-columns p { margin: 6px 0; }
.wt-atlas .wt-columns b { display: block; margin-top: 14px; color: var(--wt-water); }
.wt-trail { margin: 32px 0; padding-top: 16px; border-top: 1px solid var(--bunny-rule-strong); }
.wt-trail-head, :deep(.wt-trail-foot div) { display: flex; flex-wrap: wrap; gap: 6px 16px; justify-content: space-between; align-items: center; font-size: 14px; }
.wt-trail-head { margin-bottom: 16px; }
.wt-trail-head em { margin-right: 12px; font-size: 29px; }
.wt-atlas .wt-route { margin: 15px 0 3px; color: var(--wt-water); font-weight: 650; }
.wt-atlas .wt-action { margin: 8px 0 15px; }
.wt-action b { color: var(--wt-rust); margin-right: 1em; }
:deep(.wt-trail-foot) { padding-top: 10px; border-top: 1px solid var(--bunny-rule); color: var(--bunny-ink-2); font-size: 14px; }
:deep(.wt-trail-foot div) { margin-top: 6px; }
:deep(.wt-trail-foot button) { padding: 6px 10px; color: var(--wt-water); background: var(--bunny-fabric); }
:deep(.wt-trail-foot button:hover) { background: var(--bunny-bone); }
:deep(.wt-trail-foot button code) { user-select: all; color: inherit; font-size: 14px; padding: 0; margin-right: .8em; background: transparent; }
.wt-land { display: grid; grid-template-columns: 1fr 1.45fr; gap: 10px 24px; margin-top: 18px; }
.wt-land dd { text-align: right; font-variant-numeric: tabular-nums; }
.wt-land dd small { font-weight: 400; }
.wt-check { display: flex; justify-content: space-between; gap: .4em; flex-wrap: wrap; max-width: 38em; border-bottom: 1px solid var(--bunny-rule); padding: .6em 0; font-variant-numeric: tabular-nums; }
.wt-sampling { padding: 15px 0; }
.wt-sampling b { color: var(--wt-water); }
.wt-land dl { margin: 0; }
.wt-land dl > div { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid var(--bunny-rule); }
.wt-land dd { margin: 0; color: var(--wt-water); font-weight: 700; }
.wt-total { padding: 18px; background: var(--wt-water); color: var(--bunny-paper); }
.wt-total strong { display: block; font: 700 34px/1.25 var(--artbook-display-en); }
.wt-total p { margin: 12px 0 0; font-size: 14px; }
.wt-method { margin-top: 16px; color: var(--bunny-ink-2); font-size: 14px; }
@container (max-width: 735px) {
  .wt-atlas .wt-datums { grid-template-columns: 1fr 1fr; row-gap: 13px; }
  .wt-datums > div:nth-child(odd) { padding-left: 0; border: 0; }
  .wt-datums > div { padding-right: 0; }
  .wt-atlas .wt-index { padding-top: 0; }
  .wt-plan, .wt-land, .wt-atlas .wt-columns { grid-template-columns: minmax(0,1fr); }
  .wt-chapter { margin-top: 36px; }
  .wt-atlas .wt-index nav { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 0 20px; }
  .wt-atlas .wt-index a { gap: 6px; font-size: 14px; }
  :deep(.wt-trail-foot button) { padding-block: 10px; }
}
@container (max-width: 355px) {
  .wt-atlas .wt-index nav { grid-template-columns: minmax(0,1fr); }
}
</style>
