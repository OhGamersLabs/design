<script setup lang="ts">
import { withBase } from 'vitepress'
import WorldImage from './WorldImage.vue'

const mainRibbonPath = 'M 79.52 103.85 A 48 48 0 1 1 108.00 60.00 A 48 48 0 1 0 204.00 60.00 L 167.50 60.00'
const detachedCapPath = 'M 136.48 16.15 A 48 48 0 0 1 192.23 28.51'
const vectorSvgDataUri =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 224 128" width="448" height="256"><g fill="none" stroke="#EE5A18" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"><path d="${mainRibbonPath}"/><path d="${detachedCapPath}"/></g></svg>`,
  )

const topologyRules = [
  {
    code: '01 · TANGENT TWIN-CIRCLE GRID',
    title: '等径双圆公切骨架（R = 48 · 中心距 2R = 96）',
    body: '全标建立在两枚半径严格相等、圆心距恰好等于 2R 的水平并列基准圆之上，两圆中心线在中央 (108, 60) 处共享同一条竖直公切线，线宽恒定为 0.5R（24 单位），端头统一取半圆封口。',
  },
  {
    code: '02 · OPEN LOOP & CONTINUOUS S-BRIDGE',
    title: '画面左侧开口环与中央一笔 S 形连桥',
    body: '画面左侧 O 环在约五点钟方向断开收圆头，逆时针绕顶后顺竖直公切线丝滑折入画面右侧 G 环底弧，一路回升至三点钟位置折向内侧水平横梁，一笔贯通不断裂。',
  },
  {
    code: '03 · DETACHED UPPER ARC CAP',
    title: '画面右上方独立悬浮圆头短弧',
    body: '画面右侧 G 环顶部为一段同心独立圆头短弧（约十一点钟至两点钟区间），两端与中央连桥及下方横梁均保持净空断离，严禁粘连闭合成封闭圆圈。',
  },
  {
    code: '04 · GARMENT & MEDALLION UNIFICATION',
    title: '角色服饰丝印与核心纪念币同源统一',
    body: '从邦妮角色左臂兜盖白色丝印、初代三周年阻波黄铜币同色冲压浮雕，到克露丝二代透波金瓷壳纯金浮雕及品牌高反差铂银镶嵌徽章，全系资产统一采用该连体拓扑，杜绝混入普通分离字体 O+G。',
  },
]
</script>

<template>
  <section class="brand-emblem-sec" aria-label="OhGamers 品牌连体徽记与纪念币制图规范">
    <div class="brand-cad-grid">
      <!-- CAD Vector Blueprint Card -->
      <article class="brand-cad-card">
        <header class="brand-cad-card__head">
          <span class="brand-cad-card__code">VECTOR TOPOLOGY BLUEPRINT · 216 × 120 GRID</span>
          <h3>连体丝带「OG」标准几何制图与反例对照</h3>
        </header>

        <div class="brand-svg-stage">
          <svg
            class="brand-cad-svg"
            viewBox="-16 -18 248 156"
            role="img"
            aria-label="OhGamers 连体丝带徽记双圆公切几何构造图"
          >
            <!-- Subtle construction grid & twin tangent circles -->
            <line x1="-8" y1="60" x2="224" y2="60" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="3 3" />
            <line x1="60" y1="-6" x2="60" y2="126" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="3 3" />
            <line x1="108" y1="-6" x2="108" y2="126" stroke="#EE5A18" stroke-width="1.1" stroke-dasharray="4 3" opacity="0.7" />
            <line x1="156" y1="-6" x2="156" y2="126" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="3 3" />

            <circle cx="60" cy="60" r="48" fill="none" stroke="#94A3B8" stroke-width="1.1" stroke-dasharray="4 3" />
            <circle cx="156" cy="60" r="48" fill="none" stroke="#94A3B8" stroke-width="1.1" stroke-dasharray="4 3" />

            <!-- Official Ribbon OG Vector -->
            <g fill="none" stroke="#181C24" stroke-width="24" stroke-linecap="round" stroke-linejoin="round">
              <path :d="mainRibbonPath" />
              <path :d="detachedCapPath" stroke="#EE5A18" />
            </g>

            <!-- Centerline overlay showing exact compass tangency -->
            <g fill="none" stroke="#FAF7F1" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.85">
              <path :d="mainRibbonPath" />
              <path :d="detachedCapPath" />
            </g>

            <circle cx="60" cy="60" r="2.6" fill="#EE5A18" />
            <circle cx="108" cy="60" r="3" fill="#EE5A18" />
            <circle cx="156" cy="60" r="2.6" fill="#EE5A18" />
          </svg>

          <div class="brand-dont-row">
            <div class="brand-pill brand-pill--ok">
              <b>标准正例</b>
              <span>画面左侧开口环 · 中央公切连桥 · 画面右上独立短弧</span>
            </div>
            <div class="brand-pill brand-pill--ban">
              <b>禁用反例：分离纯字母「O + G」</b>
              <span>严禁用常规无衬线或斜体字库拼写替代连体徽记</span>
            </div>
          </div>
        </div>

        <div class="brand-cad-links">
          <a :href="vectorSvgDataUri" download="ohgamers-official-og-logo.svg">下载标准矢量徽记 SVG</a>
          <a :href="withBase('/world/#coin-pact')">前往世界观核心信物总览 →</a>
        </div>
      </article>

      <!-- Four Rules Column -->
      <div class="brand-rules-col">
        <article v-for="rule in topologyRules" :key="rule.code" class="base-body-rule-card brand-rule-item">
          <span class="brand-cad-card__code">{{ rule.code }}</span>
          <h3>{{ rule.title }}</h3>
          <p>{{ rule.body }}</p>
        </article>
      </div>
    </div>

    <!-- 2x2 Master Medallion & Badge Plate -->
    <div class="brand-plate-card">
      <div class="brand-plate-card__head">
        <div>
          <span class="brand-cad-card__code">OFFICIAL EMBLEM &amp; MEDALLION MASTER SHEET</span>
          <h3>连体徽记四态标准母版：暗底丝带原标、初代阻波黄铜币与二代暗晶环双配色正圆币</h3>
        </div>
      </div>

      <WorldImage
        id="og-emblem-and-coin-standard-latest"
        caption="OhGamers 品牌连体徽记与两代纪念币正视四态母版"
        detail="画面左上方暗底丝带原标 · 画面右上方初代阻波黄铜币 · 画面左下方二代纯金浮雕币 · 画面右下方铂银高反差头像徽章"
        group="brand-emblem-standard"
      />

      <div class="brand-quad-notes">
        <div class="brand-quad-note">
          <b>画面左上方 · 曜黑底丝带标准徽记</b>
          <span>适用于深色界面、服饰反白丝印与品牌角标，收尾处带有柔和明度过渡以强调丝带穿插层次。</span>
        </div>
        <div class="brand-quad-note">
          <b>画面右上方 · 初代三周年阻波黄铜正圆币</b>
          <span>伦恩以波导铋黄铜一体冲压的街机店庆纪念币正面，素底无车轮放射线，中央凸起同色黄铜连体徽记。</span>
        </div>
        <div class="brand-quad-note">
          <b>画面左下方 · 二代零点透波金瓷纯金浮雕款</b>
          <span>克露丝重制的旋锁式金瓷战术外皮世界内实物正面，环形透波暗晶窗围绕暖金拉丝连体浮雕徽记。</span>
        </div>
        <div class="brand-quad-note">
          <b>画面右下方 · 官号数字头像铂银高反差镶嵌款</b>
          <span>专为社媒圆形小尺寸缩略场景定制的香槟铂银镶嵌样式，缩至 24–36 px 评论区尺寸仍保持清晰轮廓反差。</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.brand-emblem-sec {
  margin: 16px 0 36px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.brand-cad-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
  align-items: stretch;
}

@media (min-width: 960px) {
  .brand-cad-grid {
    grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
  }
}

.brand-cad-card,
.brand-plate-card {
  padding: 20px 22px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.brand-cad-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
}

.brand-cad-card__code {
  display: block;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--bunny-orange, #ee5a18);
}

.brand-cad-card__head h3,
.brand-plate-card__head h3 {
  margin: 4px 0 0 !important;
  font-size: 18px !important;
  line-height: 1.4 !important;
}

.brand-svg-stage {
  padding: 16px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid var(--vp-c-divider);
}

.brand-cad-svg {
  display: block;
  width: 100%;
  max-height: 220px;
  margin: 0 auto;
}

.brand-dont-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  margin-top: 14px;
}

@media (min-width: 640px) {
  .brand-dont-row {
    grid-template-columns: 1fr 1fr;
  }
}

.brand-pill {
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 12.5px;
  line-height: 1.5;
}

.brand-pill b {
  display: block;
  font-size: 13px;
}

.brand-pill--ok {
  background: #f3faf6;
  border: 1px solid #b7e1c8;
  color: #184f32;
}

.brand-pill--ban {
  background: #fdf3f2;
  border: 1px solid #f2b8b5;
  color: #7f1d1d;
}

.brand-cad-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  font-size: 13.5px;
  font-weight: 600;
}

.brand-rules-col {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.brand-rule-item {
  margin: 0 !important;
}

.brand-rule-item h3 {
  margin: 4px 0 6px !important;
}

.brand-plate-card__head {
  margin-bottom: 14px;
}

.brand-quad-notes {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-top: 14px;
}

@media (min-width: 768px) {
  .brand-quad-notes {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.brand-quad-note {
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  font-size: 13px;
  line-height: 1.6;
}

.brand-quad-note b {
  display: block;
  margin-bottom: 2px;
  color: var(--vp-c-text-1);
}

.brand-quad-note span {
  color: var(--vp-c-text-2);
}
</style>
