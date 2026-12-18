<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as world } from '../data/world.data.mjs'
import { data as book } from '../data/student.data.mjs'
import WorldImage from './components/WorldImage.vue'

const chapters = [
  { id: 'bonnie', range: '城内 · 数公里', title: '岔路口', place: '抛币与换位', link: '/world/#coin-pact' },
  { id: 'cruz', range: '近轨 · 约两千公里', title: '归航号的中继台', place: '归航号展场', link: '/world/starport#starport-walks' },
  { id: 'gunnar', range: '边陲 · 四十光年', title: '零号母门', place: '母门的启动与通航', link: '/world/starport#wt-space-zero-gate-activation-latest' },
]
</script>

<template>
  <main data-page-content class="story-index">
    <header>
      <div class="label">OHGAMERS　/　STORY</div>
      <h1>人族篇</h1>
      <p>一枚硬币，一艘停泊四百年的船。达罗兄妹从白塔出发，第一次联系到的伙伴就在城里，第三次，信号穿过了四十光年。</p>
    </header>
    <section id="episode" aria-labelledby="episode-title">
      <a class="cover" :href="withBase('/story/student-half-price')" aria-label="阅读第一话《学生半价》">
        <img :src="withBase(book.pages[0].image)" alt="《学生半价》题图，清晨的白塔与运河" width="1010" height="1515">
      </a>
      <div class="episode-info">
        <div class="label">零点之下　/　第一话　·　{{ book.status }}</div>
        <h2 id="episode-title">{{ book.title }}</h2>
        <p>清早六点，雾里有个东西翻了个身。罗伊和罗娅有个老规矩，谁输谁下水。</p>
        <div class="read-row">
          <a class="read" :href="withBase('/story/student-half-price')">开始阅读　→</a>
          <span>{{ book.pageCount }} 页 · {{ book.scenes.length }} 场 · {{ book.panels }} 格</span>
        </div>
      </div>
    </section>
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
.story-index { width: min(100% - 2 * var(--bunny-pad), 1240px); margin: 0 auto; padding: clamp(36px,6vw,92px) 0; }
h1, h2 { font: 800 clamp(38px,5vw,66px)/1.3 var(--artbook-serif); margin: 12px 0; }
h2 { font-size: clamp(24px,2.4vw,32px); }
header { max-width: 700px; margin-bottom: 40px; }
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
#episode { display: grid; grid-template-columns: 1.25fr 1fr; gap: 5%; align-items: center; margin: 0 0 clamp(40px,6vw,78px); border-block: 1px solid var(--bunny-rule-strong); padding-block: 14px; }
.cover { align-self: center; display: block; aspect-ratio: 1.64; overflow: hidden; }
.cover img { display: block; width: 100%; height: auto; }
.episode-info { padding: 20px 5% 20px 0; }
.episode-info h2 { font-size: clamp(34px,4vw,50px); }
.read-row { display: flex; align-items: center; gap: 12px 20px; flex-wrap: wrap; margin-top: 22px; font-size: 13px; color: var(--bunny-ink-2); }
.read { display: inline-block; padding: 12px 21px; background: var(--bunny-ink); color: var(--bunny-table); }
.read:hover { background: #a23824; text-decoration: none; }
@media (max-width: 760px) {
  #episode { display: block; }
  .episode-info { padding-right: 0; }
  .spread { display: block; }
  aside { position: static; margin-bottom: 36px; }
}
</style>
