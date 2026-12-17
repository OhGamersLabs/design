<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as world } from '../../data/world.data.mjs'

const { title, subtitle, intro, city, facts } = world.starport
const { terrace } = city
const url = (id: string) => withBase(city.atlas + '#' + id)
const detail = (id: string) => withBase(city.atlas + 'detail/#' + id)
const examples = [
  ['B000/shop/1', 'B000-shop', '廊下早市', '走东阶上楼，让菜筐走第五间。'],
  ['B018/faces', 'B018-faces', '星环学苑', '从遮光窗、暗廊看到主观测厅的铜穹。'],
  ['B169/grade', 'B169-grade', '东湾上驿', '对照原坡与地坪，看低侧如何架起石廊。'],
  ['rose/rose/2', 'rose-rose', '白玫瑰东门', '向海打开两扇门，环廊仍可绕行。'],
  ['H132/bank/2', 'H132-bank', '回响镇东渡口', '从山巷下到候船席，行李沿侧轨去栈桥。'],
  ['B000/use/1', 'B000-use', '提篮与人', '从装筐到收件，按站姿查操作高度。'],
]
const chapters = [
  { name: '山海与主城', level: 'L3 / L3.5', ids: ['01', '02'] },
  { name: '街道与聚落', level: 'L4', ids: ['03', '04', '05', '06', '24', '25', '29'] },
  { name: '从塔脚到花园', level: 'L5', ids: ['07', '22', '23'] },
  { name: '西鞍与北麓', level: 'L5', ids: ['08', '09', '10', '11', '12'] },
  { name: '悬街与展场', level: 'L5', ids: ['13', '14', '20', '21'] },
  { name: '南肩与桥阶', level: 'L5', ids: ['17', '18', '19', '26', '28'] },
  { name: '东坡与海岸', level: 'L5', ids: ['15', '16', '27'] },
]
</script>

<template>
  <section id="starport-plan" class="mountain" aria-labelledby="city-heading">
    <div class="mast">
      <div>
        <div class="eyebrow">WHITE TOWER　 /　 L3 – L7</div>
        <h1 id="city-heading">{{ title }}</h1>
      </div>
      <div class="directory">
        <a class="open" :href="url('02')" target="_blank" rel="noopener">打开交互图册 ↗</a>
        <a class="open" :href="detail('B000')" target="_blank" rel="noopener">L6–L7 详图 ↗</a>
      </div>
    </div>
    <p class="intro">{{ intro }}</p>
    <figure class="plan">
      <a :href="url('02')" target="_blank" rel="noopener" aria-label="打开图 02，塔庭与五片街坊">
        <img :src="withBase('/characters/world/white-tower/wt-02-latest.svg')" width="2100" height="1485"
          fetchpriority="high" alt="西鞍沿山脊接入白塔，北麓与南肩围住塔庭，向东在悬街和东坡汇合" />
      </a>
      <figcaption>
        <b>02　{{ subtitle }}</b>
        <span>北向朝上　·　等高距 10 m</span>
      </figcaption>
    </figure>
    <dl class="heights">
      <div v-for="fact in facts" :key="fact.term">
        <dt>{{ fact.term }}</dt>
        <dd>{{ fact.value }}<small>{{ fact.note }}</small></dd>
      </div>
    </dl>

    <section id="starport-streets">
      <div class="eyebrow">L3.5　 /　 L4</div>
      <h2>塔下四条街，沿途十二种风貌</h2>
      <p>从关楼走到塔庭，向北穿过秤厅和学苑，向南沿着炉墙走到涡轮殿。两条路都通往悬街。山坡在这里成了两层街面，早市摊廊在脚下，屋顶是回家的路。</p>
      <div class="places">
        <article v-for="place in city.places" :key="place.letter">
          <h3><span>{{ place.letter }}</span>{{ place.name }}</h3>
          <p>{{ place.purpose }}</p>
          <div class="links">
            <a v-for="style in place.styles" :key="style.sheet" :href="url(style.sheet)" target="_blank" rel="noopener"
              :title="style.origin + ' · ' + city.sheets[style.sheet]">
              <small>{{ style.sheet }}</small>{{ style.zone }}
            </a>
          </div>
        </article>
      </div>
      <p class="note">图中的 A 至 F 方便定位，沿途可以跨街坊通行。故事里沿用的区号可按风貌查找，例如下三区的烟火运河对应悬街的烟火街。<a :href="url('03')" target="_blank" rel="noopener">查看风貌与门址 ↗</a></p>
    </section>

    <section id="starport-terrace" class="terrace">
      <a class="garden" :href="url('23')" target="_blank" rel="noopener" aria-label="查看图 23 并开关花园东门">
        <img :src="withBase('/characters/world/white-tower/wt-23-latest.svg')" width="2100" height="1485" loading="lazy"
          alt="白玫瑰环廊绕塔一周，花园东面接半圆露台，三级台阶通向海湾" />
      </a>
      <div>
        <div class="eyebrow">L5　 /　 23　·　{{ terrace.option }} 档</div>
        <h2>白玫瑰环廊与东露台</h2>
        <p>从塔庭向上三百米，环廊绕塔一周，外径 {{ terrace.diameter }} 米。打开东门，下三级台阶，从 +{{ terrace.garden }} 米的花园走到 +{{ terrace.balcony }} 米的露台。</p>
        <p><strong>宽 {{ terrace.width }} 米，外挑 {{ terrace.projection }} 米，净深约 {{ terrace.clearDepth }} 米。</strong></p>
        <a :href="url('23')" target="_blank" rel="noopener">切换东门开合 ↗</a>
      </div>
    </section>

    <section id="starport-walks">
      <div class="eyebrow">L4　 /　 L5</div>
      <h2>沿山路走到海湾</h2>
      <div class="walks">
        <article>
          <h3>迎星林谷</h3>
          <p>从东湾上驿走到回响镇，1.47 公里的林谷下降约 268 米。北线经过金秤镇，南线通往炉溪镇，六处村驿散在山海之间。</p>
          <div class="links">
            <a :href="url('01')" target="_blank" rel="noopener"><small>01</small>全境与山道</a>
            <a :href="url('27')" target="_blank" rel="noopener"><small>27</small>东渡口</a>
          </div>
        </article>
        <article>
          <h3>活动面与景观面</h3>
          <p>绿色标出可以走入的街巷、庭院和屋顶，红色标出岩壁深处的景观面。两者之间的山林可供探索。换个时辰，还能看见街坊的行走路线发生变化。</p>
          <div class="links">
            <a :href="url('05')" target="_blank" rel="noopener"><small>05</small>范围与植被</a>
            <a :href="url('06')" target="_blank" rel="noopener"><small>06</small>居民的一天</a>
          </div>
        </article>
        <article>
          <h3>同一座早市，两层街</h3>
          <p>从 +386 米的摊廊往上走七米，就是 +393 米的屋顶街。图册切换这两层时，视角和缩放位置保持不变。</p>
          <div class="links">
            <a :href="url('14')" target="_blank" rel="noopener"><small>14</small>廊下早市</a>
            <a :href="url('20')" target="_blank" rel="noopener"><small>20</small>屋顶街</a>
          </div>
        </article>
        <article>
          <h3>归航号离场之后</h3>
          <p>展场按归航号从谷底移展至山城的设想布置。船在时绕行 234 米，升空后穿庭只需 80 米。图中 96 × 36 米的斜纹框用来试排通道，船型与尺寸待定。</p>
          <div class="links">
            <a :href="url('21')" target="_blank" rel="noopener"><small>21</small>对照两条走法</a>
          </div>
        </article>
      </div>
    </section>

    <section id="starport-detail">
      <div class="eyebrow">L6　 /　 L7　　建筑细部与人物尺度</div>
      <h2>从山坡走到门前</h2>
      <p>沿巷子走到门口，有时能平着进屋，有时脚下已经是邻家的屋顶。对照四面立面和原坡剖面，看看门槛落在哪一级。走进屋里，再用 1.70 米的站姿试一试秤杆、铜闩和提篮台。</p>
      <div class="examples">
        <article v-for="[target, image, name, caption] in examples" :key="image">
          <a :href="detail(target)" target="_blank" rel="noopener">
            <img :src="withBase('/characters/world/white-tower/wt-detail-' + image.toLowerCase() + '-latest.svg')" width="1680" height="1188"
              loading="lazy" :alt="name + '的尺寸与构造图'" />
            <strong>{{ name }} ↗</strong>
          </a>
          <p>{{ caption }}</p>
        </article>
      </div>
      <div class="links">
        <a :href="detail('B000')" target="_blank" rel="noopener">进详图目录 ↗</a>
        <a :href="detail('B012/door/1')" target="_blank" rel="noopener">窄墙上翻门</a>
        <a :href="detail('tower')" target="_blank" rel="noopener">塔庭换乘</a>
        <a :href="detail('carA')" target="_blank" rel="noopener">六种交通</a>
        <a :href="detail('yard')" target="_blank" rel="noopener">归航号离场</a>
        <a :href="detail('H182')" target="_blank" rel="noopener">茶村晾筛</a>
      </div>
    </section>

    <section id="starport-checks" class="checks">
      <div class="eyebrow">L6　 /　 L7　　设计核验</div>
      <h2>每一处标高都能回到原图</h2>
      <p>查 474 个地块和 463 条门前巷，逐条对照门位与接街高度。12 栋入口层另查 48 条室内步线。早市单独检查货台、东阶和两层街，塔肋检查四个入口能否绕行。</p>
      <p class="note">图纸是空间设计提案。核验记录里会列出计算取值、尚待实机复测的动作，以及仍未确定的船型与设备条件。</p>
      <a class="open" :href="detail('audit')" target="_blank" rel="noopener">查看设计核验记录 ↗</a>
    </section>

    <section id="starport-index">
      <div class="eyebrow">ATLAS　 /　 01 — 29</div>
      <h2>白塔山城平面图册</h2>
      <p class="note"><b>设计范围</b>　{{ city.layout }}{{ city.studies }}</p>
      <p>点图名可直接阅图。输入地点、B169 或 H132，查看主城 222 处和村镇 252 处建筑与构筑物的地块剖面。图册支持量距、切换图层和导出矢量图。</p>
      <div v-for="chapter in chapters" :key="chapter.name" class="chapter">
        <h3><small>{{ chapter.level }}</small>{{ chapter.name }}</h3>
        <div>
          <a v-for="id in chapter.ids" :id="'wt-plate-' + id" :key="id" :href="url(id)" target="_blank" rel="noopener">
            <small>{{ id }}</small>{{ city.sheets[id] }}
          </a>
        </div>
      </div>
    </section>
  </section>
</template>

<style scoped>
.mountain {
  --pine: #134e4d;
  --rust: #974425;
  --ink: var(--vp-c-text-1);
  --muted: var(--vp-c-text-2);
  --line: var(--vp-c-divider);
  --wash: #35756b0c;
  container: tower / inline-size;
  margin-bottom: 62px;
}
:global(.dark) .mountain { --pine: #94d0c7; --rust: #ffae82; --wash: #8aa59c12; }
.mountain .mast, .plan figcaption { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.mountain .eyebrow, .mountain small { font: 600 12px/1.5 var(--vp-font-family-mono); color: var(--rust); letter-spacing: .08em; }
.mountain h1 { margin: 5px 0 0; font: 700 clamp(32px, 5cqw, 54px)/1.12 var(--artbook-serif); letter-spacing: .06em; }
.mountain section { margin: 46px 0 0; }
.mountain section h2 { margin: 6px 0 14px; color: var(--ink); font: 700 clamp(21px, 3.3cqw, 30px)/1.45 var(--artbook-serif); }
.mountain article h3 { margin: 0; font: 700 20px/1.3 var(--artbook-serif); color: var(--pine); }
.mountain article h3 span { color: var(--rust); font: 600 14px var(--vp-font-family-mono); margin-right: 14px; }
.mountain p { font-size: 15px; color: var(--muted); margin: 10px 0 14px; line-height: 1.82; }
.mountain p.intro { margin: 17px 0 20px; color: var(--ink); font-size: 16px; }
.mountain a { text-decoration: none; color: var(--pine); font-weight: 600; font-size: 14px; }
.mountain a:hover { color: var(--rust); text-decoration: underline; text-underline-offset: .24em; }
.mountain .open { padding: 12px 18px; border-radius: 3px; background: #164d4a; color: #fffaf0; }
.mountain .open:hover { background: #23635c; color: white; text-decoration: none; }
.open span { margin-left: 10px; font-size: 17px; color: #efd194; }
.mountain figure, .mountain img { margin: 0; display: block; width: 100%; height: auto; }
.plan { background: #123f40; overflow: hidden; border-radius: 4px; }
/* Only the plan field (x 50, y 158, w 1460, h 1140) of the 2100 × 1485 A3 viewBox. */
.plan a, .garden { display: block; background: #f4efdf; position: relative; aspect-ratio: 1460 / 1140; overflow: hidden; }
.mountain .plan img, .mountain .garden img {
  position: absolute;
  width: calc(100% * 2100 / 1460);
  max-width: none;
  top: calc(-100% * 158 / 1140);
  left: calc(-100% * 50 / 1460);
}
.plan figcaption { color: #f6f2e5; padding: 12px 18px; font-size: 14px; }
.plan figcaption span { color: #daded3; font-size: 12px; }
.mountain .heights { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding: 18px 0; border-bottom: 1px solid var(--line); margin: 0; }
.heights dt, .heights dd small { font: 12px/1.6 var(--vp-font-family-base); color: var(--muted); display: block; letter-spacing: 0; }
.heights dd { font-size: 16px; line-height: 1.7; font-weight: 600; margin: 0; color: var(--ink); }
.places, .walks { display: grid; grid-template-columns: 1fr 1fr; gap: 0 28px; }
.mountain article { border-top: 1px solid var(--line); padding: 19px 0; display: flex; flex-direction: column; align-items: flex-start; }
.mountain article p { font-size: 14px; margin: 8px 0; }
.mountain .links { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: auto; }
.links a, .chapter a { display: inline-flex; align-items: baseline; gap: 8px; padding: 5px 0; line-height: 1.65; }
.mountain .note { padding: 14px 18px; border-left: 2px solid var(--pine); background: var(--wash); font-size: 14px; }
.terrace { display: grid; grid-template-columns: 48% 1fr; gap: 28px; align-items: center; }
.terrace .garden { border-radius: 4px; overflow: hidden; }
.mountain .chapter { padding: 14px 0; display: grid; gap: 12px; grid-template-columns: 146px 1fr; border-top: 1px solid var(--line); }
.chapter div { display: grid; align-content: start; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 0 20px; }
.mountain .chapter h3 { margin: 0; font: 600 16px/1.4 var(--artbook-serif); }
.mountain .chapter h3 small { display: block; font-size: 11px; }
.mountain section, .mountain a[id], .mountain { scroll-margin-top: calc(var(--vp-nav-height) + 24px); }
@container tower (max-width: 700px) {
  .mountain .heights { grid-template-columns: repeat(2, 1fr); gap: 12px 20px; }
  .terrace { grid-template-columns: 1fr; gap: 20px; }
  .places, .walks { gap: 0 15px; }
  .mountain .chapter { grid-template-columns: 118px 1fr; }
}
@container tower (max-width: 530px) {
  .places, .walks, .mountain .chapter { grid-template-columns: 1fr; }
  .mountain .open { font-size: 13px; padding: 9px 11px; }
  .mountain .open span { margin-left: 4px; font-size: inherit; }
  .mountain p.intro { font-size: 15px; }
  .mast .eyebrow { font-size: 10px; letter-spacing: .03em; }
  .plan figcaption { gap: 3px; padding: 10px 12px; }
  .mountain .chapter h3 small { display: inline; margin-right: 12px; }
  .mountain .chapter div { grid-template-columns: 1fr; }
}
.directory { display: flex; flex-wrap: wrap; gap: 8px; }
.examples { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px 20px; margin: 26px 0; }
.examples img { aspect-ratio: 420 / 297; background: #f8f4e9; border: 1px solid var(--line); }
.examples strong { display: block; margin-top: 12px; font-size: 17px; }
.examples article p { font-size: 14px; line-height: 1.6; margin: 4px 0; }
.examples a:hover img { outline: 2px solid var(--pine); }
.mountain .checks { border-block: 1px solid var(--line); padding: 26px 0; }
.checks .open { margin-top: 8px; }
@container tower (max-width: 550px) {
  .examples { grid-template-columns: minmax(0, 1fr); }
}
</style>
