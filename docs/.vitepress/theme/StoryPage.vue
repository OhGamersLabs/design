<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as world } from '../data/world.data.mjs'
import { data as book } from '../data/student.data.mjs'
import OrbitDial from './components/OrbitDial.vue'
import PlateStar from './components/PlateStar.vue'
import WorldImage from './components/WorldImage.vue'

const chapters = [
  { id: 'bonnie', range: '城内 · 数公里', title: '岔路口', place: '抛币与换位', link: '/world/#coin-pact' },
  { id: 'cruz', range: '近轨 · 约两千公里', title: '归航号的中继台', place: '归航号展场', link: '/world/starport#starport-walks' },
  { id: 'gunnar', range: '边陲 · 四十光年', title: '零号母门', place: '母门的启动与通航', link: '/world/starport#wt-space-zero-gate-activation-latest' },
]
</script>

<template>
  <main data-page-content class="story-index">
    <header id="episode">
      <OrbitDial />
      <div class="story-kicker">
        <PlateStar />主线故事<i></i><h1>人族篇</h1>
      </div>
      <a class="cover" :href="withBase('/story/student-half-price')" aria-label="阅读第一话《学生半价》">
        <img :src="withBase(book.pages[0].image)" alt="《学生半价》开篇，达罗兄妹在清晨的白塔运河冲浪"
          width="1010" height="1515" fetchpriority="high">
      </a>
      <div class="episode-info">
        <div class="issue">零点之下　/　第一话</div>
        <h2 id="episode-title">{{ book.title }}</h2>
        <p>清早六点，雾里有个东西翻了个身。罗伊和罗娅有个老规矩，谁输谁下水。</p>
        <div class="read-row">
          <a class="read" :href="withBase('/story/student-half-price')">开始阅读　→</a>
          <span>{{ book.pageCount }} 页 · {{ book.scenes.length }} 场 · {{ book.panels }} 格</span>
        </div>
      </div>
      <div class="issue-status">{{ book.status }}</div>
    </header>

    <div class="story-intro">
      <h2>从白塔出发</h2>
      <p>一枚硬币，一艘停泊四百年的船。达罗兄妹第一次联系到的伙伴就在城里，第三次，信号穿过了四十光年。</p>
    </div>
    <div class="spread">
      <div>
        <article v-for="(chapter,i) in chapters" :id="chapter.id" :key="chapter.id">
          <span class="label">0{{ i+1 }}　/　{{ chapter.range }}</span>
          <h2>{{ chapter.title }}</h2>
          <p>{{ world.characters[chapter.id].pactScene }}</p>
          <nav :aria-label="chapter.title">
            <a :href="withBase('/characters/'+chapter.id+'/')">{{ world.characters[chapter.id].name }} ↗</a>
            <a :href="withBase(chapter.link)">{{ chapter.place }} ↗</a>
          </nav>
        </article>
      </div>
      <aside>
        <WorldImage id="wt-starchart-terran-domain-latest" caption="人类母域与三条航线" />
        <a :href="withBase('/world/starport#starport-macro')">打开母域星图与观测点 ↗</a>
      </aside>
    </div>
    <nav class="next" aria-label="关联资料">
      <a :href="withBase('/world/cast')">查阅剧情人物 →</a>
      <a :href="withBase('/history/first-issue')">往期档案 · 第一话早期刊本 ↗</a>
    </nav>
  </main>
</template>

<style scoped>
.story-index { max-width: var(--bunny-max-width); margin: 0 auto; padding: 20px var(--bunny-pad) 80px; }
h2 { font: 700 clamp(24px,2.4vw,32px)/1.3 var(--artbook-serif); margin: 12px 0; }
.label { font: 600 13px/1.6 ui-monospace, Menlo, monospace; letter-spacing: .09em; color: #ab3b24; }
p { color: #514b44; font-size: 16px; line-height: 1.9; }
.spread { display: grid; grid-template-columns: 1fr 1fr; gap: 6%; }
article { border-top: 1px solid var(--bunny-rule-strong); padding: 28px 0 36px; scroll-margin-top: 92px; }
nav { display: flex; flex-wrap: wrap; gap: 10px 22px; margin-top: 18px; }
a { font-size: 14px; font-weight: 600; color: #ad3722; }
a:hover { text-decoration: underline; text-underline-offset: 4px; }
aside { align-self: start; position: sticky; top: calc(var(--vp-nav-height) + 20px); }
aside :deep(.release-image) { margin-top: 0; }
.next { border-top: 1px solid var(--bunny-ink); justify-content: space-between; padding-top: 24px; }
#episode {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 53% 47%;
  grid-template-rows: auto 1fr auto;
  overflow: hidden;
  color: #fffaf2;
  background: linear-gradient(122deg, #111e31 25%, #27384f 56%, #897572 100%);
}
#episode::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(ellipse at 75% 75%, #ffe5bc40, transparent 51%),
    repeating-linear-gradient(145deg, transparent 0 7px, #ffebca12 7px 8px);
  mask-image: linear-gradient(to right, transparent 43%, black);
}
.orbit-dial { position: absolute; width: 80%; left: -28%; bottom: -15%; color: #efc895; opacity: .16; z-index: -1; }
.story-kicker, .episode-info, .issue-status { grid-column: 1; padding-left: 12%; }
.story-kicker, .issue-status { display: flex; gap: 1em; align-items: center; font: 600 14px/1.6 var(--vp-font-family-base); letter-spacing: .18em; }
.story-kicker { padding-top: 8%; }
.story-kicker svg { width: 38px; color: #ffbd77; }
.story-kicker i { height: 1em; border-left: 1px solid #fff6; }
.story-kicker h1 { font: inherit; margin: 0; }
.cover { grid-column: 2; grid-row: 1 / 4; display: block; margin: 6% auto; width: 61%; border: 5px solid #fff9ee; box-shadow: 0 12px 35px #09152461; }
.cover img { width: 100%; height: auto; display: block; }
.episode-info { grid-row: 2; align-self: center; padding-block: 32px; }
.issue { font-size: clamp(15px,1.35vw,19px); letter-spacing: .22em; color: #ffbd77; }
.episode-info h2 { font-size: clamp(40px,5.8vw,84px); letter-spacing: .06em; margin: .14em 0 .28em -.04em; }
.episode-info p { max-width: 21em; color: #e3e9f3; font-size: clamp(15px,1.3vw,18px); text-wrap: pretty; }
.read-row { display: flex; align-items: center; gap: 12px 22px; flex-wrap: wrap; margin-top: clamp(20px,2.5vw,32px); font-size: 13px; color: #e6edf5; }
.read { display: inline-block; padding: 13px 24px; background: #ffb15f; color: #101e31; font-size: 16px; }
.read:hover { background: #ffca8c; text-decoration: none; }
.issue-status { padding-bottom: 8%; font-weight: 400; }
.issue-status::before { content: ''; background: #ffb15f; width: 6px; height: 6px; transform: rotate(45deg); }
.story-intro { padding-block: clamp(28px,4vw,56px); display: grid; grid-template-columns: 30% 1fr; gap: 6%; align-items: center; }
.story-intro h2 { font-size: clamp(28px,3vw,42px); }
.story-intro p { max-width: 37em; }
@media (max-width: 760px) {
  .story-index { padding-top: 12px; }
  #episode { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 20px 6% 30px; }
  #episode::before { background: radial-gradient(ellipse at 80% 15%, #fbc79842, transparent 60%), linear-gradient(transparent 22%, #101e31 98%); mask-image: none; }
  .story-kicker, .episode-info, .issue-status { padding: 0; }
  .story-kicker { align-self: flex-start; font-size: 12px; gap: .6em; }
  .story-kicker svg { width: 27px; }
  .issue-status { position: absolute; top: 20px; right: 6%; font-size: 12px; letter-spacing: .04em; gap: 7px; }
  .cover { width: min(64%, 232px); margin-block: 18px; border-width: 3px; }
  .episode-info h2 { font-size: 36px; margin-block: 4px; }
  .episode-info p { font-size: 14px; text-wrap: balance; }
  .issue { font-size: 13px; }
  .read-row { margin-top: 14px; gap: 12px; justify-content: center; }
  .read { padding: 11px 15px; font-size: 14px; }
  .story-intro, .spread { display: block; }
  aside { position: static; margin-bottom: 36px; }
}
</style>
