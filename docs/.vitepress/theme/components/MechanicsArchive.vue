<script setup lang="ts">
import { data as assets } from '../../data/mechanics.data.mjs'
import WorldImage from './WorldImage.vue'
import WorldRelicMeasurements from './WorldRelicMeasurements.vue'
import WorldOriginFactions from './WorldOriginFactions.vue'
import WorldCoreStructure from './WorldCoreStructure.vue'
import WorldMysteryOnboarding from './WorldMysteryOnboarding.vue'
import WorldCoinInteractive from './WorldCoinInteractive.vue'
import WorldArkGenerations from './WorldArkGenerations.vue'
</script>

<template>
  <div class="vp-doc">
    <WorldOriginFactions />
    <WorldCoreStructure />
    <WorldRelicMeasurements />
    <article class="world-relic-card">
      <div class="world-relic-card__head">
        <span class="world-pillar-card__code">RELIC PROP SHEET 01 · TWO-GENERATION SHELL EVOLUTION</span>
        <h3>两代外皮演进：初代三周年阻波黄铜币、切刀崩刃剥皮与克露丝重制「二代零点全透波金瓷壳」</h3>
      </div>
      <WorldImage :assets="assets"
        id="og-arcade-shell-board-latest"
        caption="两代外皮演进 · 初代阻波黄铜币、克露丝二代零点全透波金瓷壳与波导腰匣设定板"
        detail="初代波导黄铜阻波伪装 · 二代掺金硅碳复合金瓷环形透晶窗零损耗透波"
        group="world-relic-props"
      />
      <div class="world-relic-badges">
        <div class="world-relic-badge">
          <b>画面左上方 · 初代阻波三周年铜币与边缝</b>
          <span>十年前雷恩以波导废黄铜无缝紧包母核冲压为三周年店庆纪念币（防误投街机口且锁死零点波），肉搏硬磕仅裂一条币边细缝。</span>
        </div>
        <div class="world-relic-badge">
          <b>画面右上方 · 钨钢切刀崩刃与剥除初代铜皮</b>
          <span>第 02 话克露丝切刀探缝触芯当场崩断，遂剥下完成潜伏使命的初代软黄铜外衣（由罗伊珍藏纪念父母），显露无损暗晶母核。</span>
        </div>
        <div class="world-relic-badge">
          <b>画面左下方 · 克露丝二代「零点全透波金瓷壳」</b>
          <span>采用不阻挡零点波的暖金钛瓷合成材料配四向旋锁卡口，正面围绕 OG 嵌环形透波暗晶窗，战后分制日冕阳壳与月蚀阴壳背面。</span>
        </div>
        <div class="world-relic-badge">
          <b>画面右下方 · 波导屏蔽腰匣与全功率拔币激振</b>
          <span>平时插回加装波导内衬的角色右腰黑橙磁吸匣即锁死 0.00（对齐立绘外观）；拔出二代透波币即由环形透晶窗全功率激振。</span>
        </div>
      </div>
    </article>

    <article class="world-relic-card">
      <div class="world-relic-card__head">
        <span class="world-pillar-card__code">RELIC PROP SHEET 02 · THREE ZERO-GATE RELIC SHARDS</span>
        <h3>零号母门一物裂三方：阴阳分体真核、天秤六角空腔外模伪币及暗环剥夺残环</h3>
      </div>
      <WorldImage :assets="assets"
        id="zero-gate-three-relics-latest"
        caption="零号母门正邪三碎片 · 三方核心信物对比设定板"
        detail="两代外皮与阴阳星榫真核 · 六角蜂巢统御外模伪币 · 断裂半圈剥夺护环"
        group="world-relic-props"
      />
      <div class="world-relic-badges">
        <div class="world-relic-badge">
          <b>画面左列 · 达罗兄妹「共担真核与两代外皮」</b>
          <span>真核负责连接两处空间。分开的阳片与阴片装入双生腕环，分别开启和锚定通路。</span>
        </div>
        <div class="world-relic-badge">
          <b>中列 · 索伦·韦恩「空间固化空腔六角外模」</b>
          <span>冷银拼黑曜空腔六角圣匣外模，借六角周期晶格衍生全城空间固化封锁力场与执印院空间阻滞短杖，死盯零号母门裂隙与五长老动向。</span>
        </div>
        <div class="world-relic-badge">
          <b>画面右列 · 德雷克·莫罗「剥夺残环」</b>
          <span>两端焦黑撕裂的半圈远古金钛导能护环，加装粗糙黑钢胸骨外科抓扣与紫铜抽吸线圈，强行榨取异族炉心嫁接自身。</span>
        </div>
      </div>
    </article>

    <WorldMysteryOnboarding />
    <WorldCoinInteractive />
    <WorldArkGenerations />
  </div>
</template>

<style scoped src="../world-plates.css"></style>
