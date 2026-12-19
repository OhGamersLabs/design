<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data } from '../data/site.data.mjs'
import { data as baseBodies } from '../data/base-bodies.data.mjs'
import { data as world } from '../data/world.data.mjs'
import CoverPlate from './components/CoverPlate.vue'

const activeRaceFilter = ref('all')
const matchCount = computed(() => data.roster.filter(item =>
  activeRaceFilter.value === 'all' || world.characters[item.id]?.raceId === activeRaceFilter.value).length)
const features = [
  { name: '白塔山城', path: '/world/starport', note: '塔庭与五片街坊', plate: 'A' },
  { name: '零号母门', path: '/world/starport#wt-space-zero-gate-activation-latest', note: '启动与归航号通航', plate: 'B' },
  { name: '学生半价', path: '/story/student-half-price', note: '第一话 · 最新审阅稿', plate: 'C' },
  { name: '通用规范', path: '/standards/', note: '素体、表演与徽记', plate: 'D' },
]
const topics = [
  { title: '白塔山城', text: '从塔庭走向东海湾，查阅平面、剖面和建筑细部。', path: '/world/starport', svg: 'wt-02' },
  { title: '母域与航线', text: '在星图上找到三号船坞、零号母门和边陲要塞。', path: '/world/starport#starport-macro', asset: world.assets['wt-starchart-terran-domain-latest'] },
  { title: '抛币与换位', text: '切换硬币的两面，看看罗伊和邦妮会去哪里。', path: '/world/#coin-pact', asset: world.assets['wt-prop-mother-core-bracelets-latest'] },
]
</script>

<template>
  <main data-page-content class="roster-shell library">
    <CoverPlate />
    <nav class="features" aria-label="专题直达">
      <a v-for="item in features" :key="item.path" :href="withBase(item.path)">
        <i>{{ item.plate }}</i>
        <div><b>{{ item.name }}</b><small>{{ item.note }}</small></div>
        <span aria-hidden="true">↗</span>
      </a>
    </nav>

    <section id="roster-archive" class="roster-section artbook-roster-section" aria-labelledby="squad-heading">
      <div class="roster-section__header">
        <div>
          <p class="roster-section__label">01　/　CHARACTERS</p>
          <h2 id="squad-heading" class="roster-section__title">星环小队</h2>
          <p class="roster-section__intro">达罗兄妹共用一份档案。打开图卡可查阅多视图、分层装备与人物小传。</p>
        </div>
        <div v-if="world?.races?.length" class="artbook-filter-bar" role="group" aria-label="按种族筛选小队角色">
          <button
            type="button"
            class="artbook-filter-pill"
            :class="{ 'is-active': activeRaceFilter === 'all' }"
            :aria-pressed="activeRaceFilter === 'all'"
            @click="activeRaceFilter = 'all'"
          >全部</button>
          <button
            v-for="race in world.races"
            :key="race.id"
            type="button"
            class="artbook-filter-pill"
            :class="{ 'is-active': activeRaceFilter === race.id }"
            :aria-pressed="activeRaceFilter === race.id"
            @click="activeRaceFilter = race.id"
          >{{ race.name }}</button>
        </div>
      </div>

      <div class="character-grid">
        <a
          v-for="(character, index) in data.roster"
          :key="character.id"
          class="character-card"
          :href="withBase(character.home)"
          :data-character-id="character.id"
          :data-asset-id="character.portrait.asset"
          :style="character.accent ? { '--card-accent': character.accent } : undefined"
          :hidden="activeRaceFilter !== 'all' && world.characters[character.id]?.raceId !== activeRaceFilter"
        >
          <div class="roster-picture">
            <span class="character-card__index" aria-hidden="true">Nº {{ String(index + 1).padStart(2, '0') }}</span>
            <img :src="withBase(character.portrait.path)" :width="character.portrait.width" :height="character.portrait.height" alt="" loading="lazy" decoding="async">
          </div>
          <div class="character-card__copy">
            <span v-if="world.characters[character.id]?.enName" class="cast-name" lang="en">
              {{ world.characters[character.id].enName }}
            </span>
            <h2 class="character-card__name">{{ character.name }}</h2>
            <p class="character-card__role">{{ character.role }}</p>
            <p v-if="world.characters[character.id]?.raceLabel" class="character-card__race">{{ world.characters[character.id].raceLabel }}</p>
            <p class="roster-updated">最近更新 <time :datetime="character.updated">{{ character.updated }}</time></p>
          </div>
        </a>
      </div>
      <div class="cast-link">
        <span aria-live="polite">{{ matchCount }} 份角色档案</span>
        <a v-if="data.majorCast.length" :href="withBase(data.majorCast[0].home)">索伦·韦恩 ↗</a>
        <a :href="withBase('/world/cast')">剧情人物与外环支线 ↗</a>
      </div>
    </section>

    <section class="roster-section" aria-labelledby="world-heading">
      <div class="roster-section__header">
        <div>
          <p class="roster-section__label">02　/　WORLD</p>
          <h2 id="world-heading" class="roster-section__title">世界与地景</h2>
        </div>
        <a class="roster-section__more" :href="withBase('/world/')">浏览世界总览 ↗</a>
      </div>
      <div class="topics">
        <a v-for="item in topics" :key="item.path" :href="withBase(item.path)">
          <figure class="release-image" :data-asset-id="item.asset?.id">
            <img :src="withBase(item.asset?.thumb.path ?? '/characters/world/white-tower/' + item.svg + '-latest.svg')"
                 loading="lazy" alt="">
          </figure>
          <h3>{{ item.title }} <span aria-hidden="true">↗</span></h3>
          <p>{{ item.text }}</p>
        </a>
      </div>
    </section>

    <section v-if="baseBodies?.tiers?.length" class="roster-section" aria-labelledby="base-bodies-heading">
      <div class="roster-section__header">
        <div>
          <p class="roster-section__label">03　/　STANDARDS</p>
          <h2 id="base-bodies-heading" class="roster-section__title">通用素体与制作规范</h2>
          <p class="roster-section__intro">{{ baseBodies.intro }}</p>
        </div>
        <a class="roster-section__more" :href="withBase('/standards/')">比例、神态与徽记规范 <span aria-hidden="true">↗</span></a>
      </div>
      <div class="base-body-grid base-body-grid--home">
        <a
          v-for="tier in baseBodies.tiers"
          :key="tier.id"
          class="base-body-card"
          :href="withBase(tier.path)"
          :data-base-body-id="tier.id"
          :data-asset-id="tier.portrait.asset"
        >
          <div class="roster-picture">
            <img
              :src="withBase(tier.portrait.path)"
              :width="tier.portrait.width"
              :height="tier.portrait.height"
              alt=""
              loading="lazy"
              decoding="async"
            >
            <span class="base-body-card__badge">{{ tier.scale }}</span>
          </div>
          <div class="base-body-card__copy">
            <div class="base-body-card__head">
              <h3 class="base-body-card__name">{{ tier.name }}</h3>
              <span class="base-body-card__ratio">{{ tier.headRatio }}</span>
            </div>
            <p class="base-body-card__role">{{ tier.role }}</p>
            <p class="roster-updated">A 姿三视 · T 姿四视 · 最近更新 <time :datetime="baseBodies.updated">{{ baseBodies.updated }}</time></p>
          </div>
        </a>
      </div>
    </section>
    <a class="history-entry" :href="withBase('/history/')">
      <div><b>往期档案</b><span>查阅早期画稿、漫画和交互原型</span></div>
      <span aria-hidden="true">↗</span>
    </a>
  </main>
</template>

<style scoped>
.library { max-width: 1440px; padding-top: 20px; }
.features { border-bottom: 1px solid var(--bunny-rule-strong); display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); }
.features a { display: flex; align-items: baseline; padding: 24px 8%; gap: 8%; }
.features a + a { border-inline-start: 1px solid var(--bunny-rule); }
.features i { color: #a9531f; font: italic 25px var(--artbook-display-en); }
.features span, .topics span { margin-inline-start: auto; font-size: 16px; }
.features b { font-weight: 650; font-size: 17px; }
.features small, .topics p { display: block; margin-top: 4px; color: var(--vp-c-text-2); font-size: 14px; line-height: 1.7; }
.features a:hover, .history-entry:hover { background: var(--bunny-fabric); }
.library .roster-section { margin: clamp(48px, 5.5vw, 78px) 0 0; }
.library .roster-section__label { font: 600 12px/1.4 var(--vp-font-family-base); color: #935127; letter-spacing: .2em; }
.library .roster-section__title { font: 800 clamp(28px,3vw,42px)/1.3 var(--artbook-serif); letter-spacing: -.025em; }
.library .character-card[hidden] { display: none; }
.library .character-card__copy { display: flex; flex-direction: column; padding: 16px 0 12px; }
.library .character-card__name { font-size: clamp(19px, 1.48vw, 22px); }
.library .character-card__race { font-size: 12px; }
.library .roster-updated { font-size: 12px; }
.cast-link { display: flex; flex-wrap: wrap; gap: 8px 24px; margin-top: 24px; align-items: center; font-size: 14px; }
.cast-link span { margin-right: auto; color: var(--vp-c-text-2); }
.cast-link a { font-weight: 600; }
.cast-link a:hover, .topics a:hover h3 { color: var(--artbook-vermilion); }
.topics { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 24px; }
.topics figure { padding: 0; margin: 0 0 16px; border: 1px solid var(--bunny-rule); }
.topics img { width: 100%; aspect-ratio: 1.65; object-fit: cover; }
.topics h3, .history-entry b { display: flex; font: 700 23px/1.4 var(--artbook-serif); }
.history-entry { margin-top: 56px; padding: 24px 8px; border-block: 1px solid var(--bunny-rule-strong); display: flex; justify-content: space-between; align-items: center; }
.history-entry div { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 20px; font-size: 14px; color: var(--vp-c-text-2); }
.history-entry b { color: var(--bunny-ink); }
.history-entry > span { font-size: 24px; }
@media (max-width: 880px) {
  .features { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .features a:nth-child(odd) { border: none; }
  .features a:nth-child(n+3) { border-top: 1px solid var(--bunny-rule); }
  .features a { padding: 14px 6%; gap: 6%; }
  .features b { font-size: 15px; }
  .features i { font-size: 18px; }
  .features small { font-size: 12px; }
  .library .character-card__copy { padding: 12px 0; }
  .library .character-card__name { font-size: clamp(15px, 4.15vw, 19px); }
}
@media (max-width: 640px) {
  .library { padding-top: 12px; }
  .topics { grid-template-columns: minmax(0,1fr); }
  .features span { display: none; }
  .cast-link span { width: 100%; }
  .library .roster-section__header { align-items: flex-start; gap: 16px; }
}
</style>
