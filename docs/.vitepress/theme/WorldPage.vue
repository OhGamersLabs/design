<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DiscReliefStudy from './components/DiscReliefStudy.vue'
import WorldFinish from './components/WorldFinish.vue'
import WhiteTowerPlan from './components/WhiteTowerPlan.vue'
import { useData, withBase } from 'vitepress'
import { data as world } from '../data/world.data.mjs'
import { data as site } from '../data/site.data.mjs'
import { readingNeighbors } from './character-site.mjs'
import WorldDiscStreets from './components/WorldDiscStreets.vue'
import WorldOriginFactions from './components/WorldOriginFactions.vue'
import WorldCoreStructure from './components/WorldCoreStructure.vue'
import WorldRelicMeasurements from './components/WorldRelicMeasurements.vue'
import WorldMysteryOnboarding from './components/WorldMysteryOnboarding.vue'
import WorldCoinInteractive from './components/WorldCoinInteractive.vue'
import WorldArkGenerations from './components/WorldArkGenerations.vue'
import WorldObservations from './components/starport/WorldObservations.vue'
import { chartAnchor, domainPlate } from './components/starport/observations.mjs'
import CharacterPersona from './components/CharacterPersona.vue'
import WorldImage from './components/WorldImage.vue'
import ReleaseImage from './components/ReleaseImage.vue'

const { frontmatter, page } = useData()

const mode = computed(() => {
  const value: unknown = frontmatter.value.pageType
  if (value === 'overview' || value === 'starport' || value === 'races' || value === 'cast') return value
  throw new Error(`Unknown world page layout: ${String(value)}`)
})

// Old bookmarks still point at sector and kit IDs. Mount those plates only on demand.
const archiveOpen = ref(false)
const archive = world.starport?.discArchive
// Keep a static, browsable image index even when the long-form notes are collapsed.
const archiveGroups = archive ? [
  { title: '总体与舰船', plates: archive.references },
  { title: '外环六井', plates: archive.modulePlates },
  ...archive.zones.map((zone) => ({
    title: ['中枢', '金秤与冷港', '万帆与东海湾', '学苑与运河', '瓷阶与风索', '锻炉与无名坊', '静谧院与灰隙'][Number(zone.id.slice(-2))],
    plates: [...zone.blueprints, zone.vernacularPlate, zone.kitPlate, ...zone.povPlates].filter(Boolean),
  })),
  { title: '构件与边界', plates: archive.vernacularKitMatrices?.plates ?? [] },
] : []
const archiveIds = new Set([
  'starport-pillars', 'starport-zones', 'starport-kit-matrices',
  ...(archive?.zones.map((zone: { id: string }) => zone.id) ?? []),
])

async function followArchiveLink() {
  if (mode.value !== 'starport') return
  const anchor = window.location.hash.slice(1)
  if (!archiveIds.has(anchor)) return
  archiveOpen.value = true
  await nextTick()
  document.getElementById(anchor)?.scrollIntoView()
}

function toggleArchive() {
  archiveOpen.value = !archiveOpen.value
  if (!archiveOpen.value && archiveIds.has(window.location.hash.slice(1))) {
    window.history.replaceState(window.history.state, '', '#starport-archive')
  }
}

onMounted(() => {
  followArchiveLink()
  window.addEventListener('hashchange', followArchiveLink)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', followArchiveLink))
watch(mode, () => {
  archiveOpen.value = false
  followArchiveLink()
}, { flush: 'post' })

const neighbors = computed(() => {
  const currentPath = `/${page.value.relativePath.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1')}`
  return readingNeighbors(world.readingOrder, currentPath)
})

const rosterById = computed(() => Object.fromEntries([...site.roster, ...(site.majorCast ?? [])].map((entry) => [entry.id, entry])))

function characterMbtiBadges(characterId: string): string[] {
  const personas = world.characters[characterId]?.personas ?? []
  const withMbti = personas.filter((p: { mbti?: string }) => Boolean(p.mbti))
  if (!withMbti.length) return []
  if (personas.length > 1) {
    return withMbti.map((p: { id: string; name: string; mbti: string }) => {
      const prefix = p.id === 'roy' ? '罗伊' : p.id === 'roya' ? '罗娅' : p.name
      return `${prefix} · ${p.mbti}`
    })
  }
  return withMbti.map((p: { mbti: string }) => p.mbti)
}

function plateCountZh(count: number): string {
  return ({ 2: '两', 3: '三', 4: '四', 6: '六', 8: '八', 9: '九' } as Record<number, string>)[count] ?? String(count)
}

function faceCountZh(count: number): string {
  return ({ 6: '六', 9: '九', 12: '十二', 18: '十八', 28: '二十八', 30: '三十' } as Record<number, string>)[count] ?? String(count)
}

function castGearLabel(npcId: string): string {
  if (npcId === 'lorn-vele') return '天羽生物柔羽耳与装束状态'
  if (npcId === 'child-roy' || npcId === 'child-roya') return '船坞日常与暴雨夜状态'
  return '刚性镜具与工坊起居切换态'
}

function castSpectrumNote(npcId: string, plateCount: number): string {
  const count = plateCountZh(plateCount)
  if (npcId === 'lorn-vele') return `就近对照上方${count}张分板特写，逐格核验双侧白至冰青生物柔羽耳动势、锁芯明灭与面部微肌肉运动`
  if (npcId === 'child-roy' || npcId === 'child-roya') return `就近对照上方${count}张分板特写，逐格核验八岁幼态骨相、随身信物与面部微肌肉运动`
  return `就近对照上方${count}张分板特写，逐格核验刚性镜具状态与面部微肌肉运动`
}
</script>

<template>
  <main
    class="bunny-page world-page"
    :class="mode === 'overview' ? 'world-page--overview' : `bunny-page--inner world-page--${mode}`"
  >
    <aside v-if="mode === 'races'" class="bunny-side-card world-side-card" aria-label="种族谱系导航">
      <div class="bunny-reference-card__heading">
        <p class="bunny-side-card__home">
          <a :href="withBase('/world/')">世界观总览</a> / <span>五大种族</span>
        </p>
        <p class="bunny-side-card__title">五大种族谱系</p>
        <p class="bunny-layer-card__position">生理特征 · 文明栖地 · 姓氏规则</p>
      </div>
      <nav class="bunny-reference-card__contents" aria-label="种族目录">
        <a v-for="race in world.races" :key="race.id" :href="`#${race.id}`">
          {{ race.name }} · {{ race.enName }}
        </a>
      </nav>
      <p class="bunny-side-card__callout">
        <b>姓氏与种族</b>五族姓氏各自遵循独立的构词文化：人族沿袭家族行会，天羽族取自苍穹古音，硅碳族承继精瓷工坊，智械族立于锻炉炉心，星兽族守望物种图腾。
      </p>
    </aside>

    <aside v-else-if="mode === 'starport' && world.starport" class="bunny-side-card world-side-card mountain-side" aria-label="白塔星城与星港导航">
      <div class="bunny-reference-card__heading">
        <p class="bunny-side-card__home"><a :href="withBase('/world/')">世界观总览</a> / 人类母域</p>
        <p class="bunny-side-card__title">白塔星城与星港</p>
        <p class="bunny-layer-card__position">地表山城 · 外海基地 · 轨道星港</p>
      </div>
      <nav class="bunny-reference-card__contents" aria-label="白塔星城图鉴目录">
        <a href="#starport-plan">塔庭与五片街坊</a>
        <a href="#starport-streets">十二种建筑风貌</a>
        <a href="#starport-terrace">白玫瑰环廊与东露台</a>
        <a href="#starport-walks">山道、早市与归航号展场</a>
        <a href="#starport-detail">建筑与人 · L6–L7 详图</a>
        <a href="#starport-checks">设计核验记录</a>
        <a href="#starport-index">平面图册 · 全部 29 张</a>
        <a href="#starport-macro">母域星海与外围节点</a>
        <a href="#starport-observations">星图 02 · 锈骨舰墓与冰封废星</a>
        <a v-if="world.starport.aerialPlates.length" href="#starport-aerial">基地与星港全景</a>
        <a v-if="world.starport.macroPlates.some(plate => plate.id === 'wt-space-zero-gate-activation-latest')" href="#wt-space-zero-gate-activation-latest">零号母门与归航号通航</a>
        <a href="#starport-scales">尺度索引 · L0–L7</a>
        <a v-if="world.starport.groundBase" href="#starport-ground-base">白塔轨道地面基地</a>
        <a v-if="world.starport.orbitalStarport" href="#starport-orbital-port">白塔轨道星港</a>
        <a v-if="world.starport.l7Assets" href="#starport-l7-assets">舰船、载具与道具</a>
        <a href="#starport-archive">圆盘方案存档</a>
        <a href="#disc-relief">五公里双层城手稿</a>
      </nav>
      <p class="bunny-side-card__callout">
        <b>沿山读图</b>图 01 看全境，图 02 看主城。打开图 03，点屋顶查高程，点图号看入口层。
      </p>
    </aside>

    <aside v-else-if="mode === 'cast' && world.storyCast" class="bunny-side-card world-side-card" aria-label="剧情角色导航">
      <div class="bunny-reference-card__heading">
        <p class="bunny-side-card__home">
          <a :href="withBase('/world/')">世界观总览</a> / <span>剧情角色图鉴</span>
        </p>
        <p class="bunny-side-card__title">剧情与敌方图鉴</p>
        <p class="bunny-layer-card__position">重点全拆解档 · 普通单张角色卡档</p>
      </div>
      <nav class="bunny-reference-card__contents" aria-label="剧情角色目录">
        <a href="#tier-rules">资产分级标准</a>
        <a href="#major-cast">重点角色 · 索伦·韦恩</a>
        <a v-for="npc in world.storyCast.standardCards" :key="npc.id" :href="`#${npc.id}`">
          角色卡 · {{ npc.name }}
        </a>
      </nav>
      <p class="bunny-side-card__callout">
        <b>双轨制资产规范</b>核心反派首领纳入重点角色档，严格配齐标准通用素体与多层着装拆解；财团兵种与单元剧见证者归入普通角色档，交付独立全身角色卡。
      </p>
    </aside>

    <div class="bunny-page__body">
      <template v-if="mode === 'overview'">
        <section class="world-hero" aria-label="世界观提要">
          <div class="world-hero__main">
            <p class="roster-section__label">OhGamers · World Bible</p>
            <h1 class="world-hero__title">{{ world.title }}</h1>
            <p class="world-hero__subtitle">{{ world.subtitle }}</p>
            <p class="world-hero__intro">{{ world.intro }}</p>
            <div class="world-hero__actions">
              <a class="roster-section__more" :href="`#coin-pact`">查看外壳与无字母核蓝图（含七组交互图解） <span aria-hidden="true">↓</span></a>
              <a class="world-hero__secondary" :href="withBase('/world/starport')">浏览白塔星城平面图册与星港设定</a>
              <a class="world-hero__secondary" :href="withBase('/world/races')">浏览五大种族与姓氏谱系</a>
              <a class="world-hero__secondary" :href="withBase('/world/cast')">浏览剧情角色与敌方图鉴</a>
            </div>
          </div>
          <aside class="bunny-idcard world-hero__card" aria-label="世界档案概览">
            <dl class="bunny-facts">
              <div v-for="fact in world.facts" :key="fact.term">
                <dt>{{ fact.term }}</dt>
                <dd>{{ fact.value }}<small v-if="fact.note">{{ fact.note }}</small></dd>
              </div>
            </dl>
            <dl class="bunny-status">
              <div><dt>状态</dt><dd>{{ world.status }}</dd></div>
              <div><dt>最近更新</dt><dd><time :datetime="world.updated">{{ world.updated }}</time></dd></div>
            </dl>
          </aside>
        </section>

        <nav class="bunny-chapters world-chapters" aria-label="本页章节">
          <a v-for="chapter in world.overviewChapters" :key="chapter.id" :href="`#${chapter.id}`">{{ chapter.label }}</a>
        </nav>

        <div class="vp-doc">
          <div class="bunny-section-heading">
            <h2 id="stage">创世原点与三大宿敌</h2>
            <p>{{ world.originAndFactions.lead }}</p>
          </div>

          <WorldOriginFactions />

          <div class="world-three-grid">
            <article v-for="faction in world.originAndFactions.factions" :key="faction.code" class="base-body-rule-card world-pillar-card">
              <span class="world-pillar-card__code">{{ faction.code }}</span>
              <h3>{{ faction.title }}</h3>
              <p>{{ faction.body }}</p>
            </article>
          </div>

          <div class="bunny-section-heading">
            <h2 id="coin-pact">外壳内胆与单核铁律</h2>
            <p>{{ world.coinPact.lead }}</p>
          </div>

          <WorldCoreStructure />

          <WorldRelicMeasurements />

          <div class="world-relic-list" aria-label="核心信物与正邪三碎片设定板">
            <article class="world-relic-card">
              <div class="world-relic-card__head">
                <span class="world-pillar-card__code">RELIC PROP SHEET 01 · TWO-GENERATION SHELL EVOLUTION</span>
                <h3>两代外皮演进：初代三周年阻波黄铜币、切刀崩刃剥皮与克露丝重制「二代零点全透波金瓷壳」</h3>
              </div>
              <WorldImage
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
                <span class="world-pillar-card__code">RELIC PROP SHEET 02 · SEPARABLE YANG &amp; YIN MOTHER CORE</span>
                <h3>可分体「炽环母核」专项六视设定：外平内扣咬合半剖、开拓阳片（凸阶星榫）、锚定阴片（凹阶星卯）与准晶透视</h3>
              </div>
              <WorldImage
                id="astral-mother-core-board-latest"
                caption="可分体先驱炽环母核 · 六视图合体星榫半剖、开拓阳片、锚定阴片与准晶透视设定板"
                detail="合体上下纯平严密包芯 · 分体阳片十重凸阶星榫与阴片十重凹阶星卯精密互补"
                group="world-relic-props"
              />
              <div class="world-relic-badges">
                <div class="world-relic-badge">
                  <b>画面左上方 · 合体纯平圆饼与星榫半剖</b>
                  <span>合体态上下外表面绝对纯平平行；切面展示上层阳片凸阶星榫与下层阴片凹阶星卯零间隙咬合锁死。</span>
                </div>
                <div class="world-relic-badge">
                  <b>画面上中 · 开拓阳片（兄）内外双面</b>
                  <span>外表面为纯平环冠面（哑光外环与十重游标微刻）；内耦合面隆起十重微星芒正圆凸阶星榫台与暖白金日冕轨。</span>
                </div>
                <div class="world-relic-badge">
                  <b>画面右上方 · 锚定阴片（妹）内外双面</b>
                  <span>外表面为纯平同平面偏心月蚀双圆面；内耦合面内沉互补的十重微星芒正圆凹阶星卯槽与冰青银月蚀轨。</span>
                </div>
                <div class="world-relic-badge">
                  <b>画面左下方 · 环冠相与蚀日相激振发光</b>
                  <span>拇指生物电激振瞬间，环冠相亮起闭合冷白金星环与天顶星芒共链；蚀日相燃起炽珀赤金贝利珠日冕残弧解限。</span>
                </div>
                <div class="world-relic-badge">
                  <b>画面下中 · 双生生物电「子母星榫轴向分离」</b>
                  <span>物理刀锯不可撬开；唯达罗双生生物电谐振解锁零点场，阳片十重凸阶星榫台方从阴片凹阶星卯槽中平滑退出。</span>
                </div>
                <div class="world-relic-badge">
                  <b>画面右下方 · 十重彭罗斯准晶与九激发晶胞</b>
                  <span>干涉仪透视揭示极高硬度根源：无滑移面十重非周期菱形准晶键合网，浅层点亮九颗激发晶胞、深层嵌套休眠晶海。</span>
                </div>
              </div>
            </article>

            <article class="world-relic-card">
              <div class="world-relic-card__head">
                <span class="world-pillar-card__code">RELIC PROP SHEET 03 · THREE ZERO-GATE RELIC SHARDS</span>
                <h3>零号母门一物裂三方：两代外皮与阴阳分体真核、天秤六角空腔外模伪币及暗环剥夺残环</h3>
              </div>
              <WorldImage
                id="zero-gate-three-relics-latest"
                caption="零号母门正邪三碎片 · 三方核心信物对比设定板"
                detail="两代外皮与阴阳星榫真核 · 六角蜂巢统御外模伪币 · 断裂半圈剥夺护环"
                group="world-relic-props"
              />
              <div class="world-relic-badges">
                <div class="world-relic-badge">
                  <b>画面左列 · 达罗兄妹「共担真核与两代外皮」</b>
                  <span>初代三周年铜皮、克露丝二代透波金瓷 OG 壳、分离态凸星榫阳片与凹星卯阴片及波导快抽腰匣，力量归伙伴而负荷归己身。</span>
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

            <article class="world-relic-card">
              <div class="world-relic-card__head">
                <span class="world-pillar-card__code">RELIC PROP SHEET 04 · OFFICIAL OG EMBLEM &amp; MEDALLION FACES</span>
                <h3>连体丝带「OG」正面精修四态：曜黑底标准原标、初代阻波黄铜币与二代透波金瓷双配色正圆母版</h3>
              </div>
              <WorldImage
                id="og-emblem-and-coin-standard-latest"
                caption="品牌连体徽记与两代纪念币正视四态母版"
                detail="画面左上方曜黑底丝带原标 · 画面右上方初代阻波黄铜正圆币 · 画面左下方二代纯金浮雕币 · 画面右下方铂银镶嵌高反差徽章"
                group="world-relic-props"
              />
              <div class="world-relic-badges">
                <div class="world-relic-badge">
                  <b>画面上方 · 品牌连体拓扑与初代阻波黄铜币</b>
                  <span>统一采用双圆公切连体丝带「OG」造型（具体几何规范见通用规范页）；初代三周年铜币正面冲压同色黄铜浮雕徽记。</span>
                </div>
                <div class="world-relic-badge">
                  <b>画面下方 · 二代透波金瓷纯金款与官号头像铂银款</b>
                  <span>世界内实物正面采用同色暖金拉丝浮雕徽记，社媒圆形头像与极小尺寸数字徽章衍生香槟铂银高反差镶嵌款。</span>
                </div>
              </div>
            </article>
          </div>

          <WorldMysteryOnboarding />
          <WorldCoinInteractive />

          <div class="world-axiom-grid">
            <article v-for="axiom in world.coinPact.axioms" :key="axiom.code" class="base-body-rule-card world-pillar-card world-axiom-card">
              <span class="world-pillar-card__code">{{ axiom.code }}</span>
              <h3>{{ axiom.title }}</h3>
              <p>{{ axiom.body }}</p>
            </article>
          </div>

          <div class="bunny-section-heading">
            <h2 id="echoes-ark">归航号与跨代回响</h2>
            <p>{{ world.echoesAndArk.lead }}</p>
          </div>

          <WorldArkGenerations />

          <div class="world-three-grid">
            <article v-for="card in world.echoesAndArk.cards" :key="card.code" class="base-body-rule-card world-pillar-card">
              <span class="world-pillar-card__code">{{ card.code }}</span>
              <h3>{{ card.title }}</h3>
              <p>{{ card.body }}</p>
            </article>
          </div>

          <div class="bunny-section-heading">
            <h2 id="pillars">科技与能量法则</h2>
            <p>贯穿全队十套设定与武装的底层世界观逻辑。</p>
          </div>
          <div class="base-body-rules-grid">
            <article v-for="pillar in world.pillars" :key="pillar.code" class="base-body-rule-card world-pillar-card">
              <span class="world-pillar-card__code">{{ pillar.code }}</span>
              <h3>{{ pillar.title }}</h3>
              <p>{{ pillar.body }}</p>
            </article>
          </div>

          <div class="bunny-section-heading">
            <h2 id="races">五大种族总览</h2>
            <p>每种生命形态都有清晰的生理特征、寿命尺度、栖地生态与专属姓氏构词规则。</p>
          </div>
          <div class="world-race-grid">
            <article v-for="race in world.races" :key="race.id" class="world-race-card">
              <div class="world-race-card__head">
                <h3><a :href="withBase(`/world/races#${race.id}`)">{{ race.name }}</a></h3>
                <span class="world-race-card__en">{{ race.enName }}</span>
              </div>
              <p class="world-race-card__tagline">{{ race.tagline }}</p>
              <p class="world-race-card__rule"><b>姓氏谱系：</b>{{ race.surnameRule }}</p>
              <div class="world-race-card__members">
                <a
                  v-for="memberId in race.members"
                  :key="memberId"
                  class="world-member-pill"
                  :href="withBase(`/characters/${memberId}/`)"
                >{{ world.characters[memberId]?.name }}</a>
              </div>
            </article>
          </div>

          <div class="bunny-section-heading">
            <h2 id="squad">初代十人名录</h2>
            <p>正式中英文全名、种族归属、职业定位、人格坐标与共鸣特质速览。</p>
          </div>
          <div class="base-body-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>中文全名</th>
                  <th>英文名</th>
                  <th>种族谱系</th>
                  <th>职业定位</th>
                  <th>共鸣特质与人物速写</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="entry in site.roster" :key="entry.id">
                  <td>
                    <a :href="withBase(entry.home)">{{ entry.name }}</a>
                    <small v-if="world.characters[entry.id]?.twinNote" class="world-table-note">{{ world.characters[entry.id].twinNote }}</small>
                    <div v-if="characterMbtiBadges(entry.id).length" class="world-table-mbti-list">
                      <span v-for="badge in characterMbtiBadges(entry.id)" :key="badge" class="character-persona__mbti world-table-mbti">{{ badge }}</span>
                    </div>
                  </td>
                  <td>{{ world.characters[entry.id]?.enName ?? '—' }}</td>
                  <td>
                    <a v-if="world.characters[entry.id]?.raceId" :href="withBase(`/world/races#${world.characters[entry.id].raceId}`)">{{ world.characters[entry.id].raceLabel }}</a>
                    <span v-else>—</span>
                  </td>
                  <td>{{ entry.role }}</td>
                  <td>
                    <b v-if="world.characters[entry.id]?.pactTrait" class="world-table-trait">{{ world.characters[entry.id].pactTrait }}</b>
                    <span>{{ world.characters[entry.id]?.tagline ?? '—' }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <template v-else-if="mode === 'starport' && world.starport">
        <div class="vp-doc">
          <WhiteTowerPlan />
          <div class="bunny-section-heading">
            <h2 id="starport-macro">母域星海与外围节点</h2>
            <p>从白塔母星出发，沿着人类航线可以找到三号船坞、内环跃迁门、四十光年外的零号要塞和纷争圈矿带双星。</p>
          </div>
          <div class="world-starport-plates">
            <article v-for="plate in world.starport.macroPlates" :key="plate.id"
                     :id="plate.id === domainPlate ? chartAnchor : undefined"
                     :tabindex="plate.id === domainPlate ? -1 : undefined"
                     class="world-relic-card world-starport-plate">
              <div class="world-relic-card__head">
                <span class="world-pillar-card__code">{{ plate.level }}</span>
                <h3 :id="plate.id" tabindex="-1">{{ plate.caption }}</h3>
              </div>
              <WorldImage
                :id="plate.id"
                :caption="plate.caption"
                :detail="plate.detail"
                group="white-tower-macro"
              />
              <WorldObservations v-if="plate.id === domainPlate" :source="world.assets[plate.id].web" />
            </article>
          </div>

          <template v-if="world.starport.aerialPlates.length">
            <div class="bunny-section-heading">
              <h2 id="starport-aerial">外海基地与轨道星港全景</h2>
              <p>离开山城，穿过东海湾，火山礁链上的投射轨把穿梭舰送向太空。轨道星港在海拔 1,600 公里处接收来舰。</p>
            </div>
            <div class="world-starport-plates">
              <article v-for="plate in world.starport.aerialPlates" :key="plate.id" class="world-relic-card world-starport-plate">
                <div class="world-relic-card__head">
                  <span class="world-pillar-card__code">{{ plate.level }}</span>
                  <h3>{{ plate.caption }}</h3>
                </div>
                <WorldImage
                  :id="plate.id"
                  :caption="plate.caption"
                  :detail="plate.detail"
                  group="white-tower-aerial"
                />
              </article>
            </div>
          </template>

          <div class="bunny-section-heading">
            <h2 id="starport-scales">从星海到街口 · L0–L7</h2>
            <p>图中的距离以各幅标尺为准。主城地块可在交互图册内查看地形剖面。</p>
          </div>
          <div class="base-body-rules-grid">
            <article v-for="item in world.starport.scaleLadder" :key="item.code" class="base-body-rule-card world-pillar-card">
              <span class="world-pillar-card__code">{{ item.code }}</span>
              <h3>{{ item.title }}</h3>
              <p>{{ item.body }}</p>
            </article>
          </div>

          <section v-if="world.starport.groundBase" id="starport-ground-base" class="world-race-detail world-starport-zone">
            <div class="bunny-section-heading">
              <h2>{{ world.starport.groundBase.title }}</h2>
              <p>{{ world.starport.groundBase.intro }}</p>
            </div>
            <dl v-if="world.starport.groundBase.facts.length" class="world-starport-facts">
              <div v-for="fact in world.starport.groundBase.facts" :key="fact.term" class="world-starport-fact">
                <dt>{{ fact.term }}</dt>
                <dd>{{ fact.value }}<small v-if="fact.note">{{ fact.note }}</small></dd>
              </div>
            </dl>
            <div class="world-starport-plates">
              <article v-for="bp in world.starport.groundBase.blueprints" :key="bp.id" class="world-relic-card world-starport-plate">
                <div class="world-relic-card__head">
                  <span class="world-pillar-card__code">{{ bp.level }}</span>
                  <h3>{{ bp.caption }}</h3>
                </div>
                <WorldImage
                  :id="bp.id"
                  :caption="bp.caption"
                  :detail="bp.detail"
                  group="white-tower-ground-base-bp"
                />
              </article>
            </div>
            <div v-if="world.starport.groundBase.povPlates.length" class="world-starport-pov">
              <div class="world-cast-expressions__head">
                <div>
                  <span class="world-pillar-card__code">GROUND BASE POV · ANIME STILLS</span>
                  <h3>白塔轨道地面基地 · 第一人称关键实景视角</h3>
                </div>
                <p>涵盖 22.4 km 跨海磁浮高架抵岛、A 区南翼灰区货运夜场双铅封走私，以及 C 区 11 km 超导质量投射轨发射大厅发车全流程。</p>
              </div>
              <div class="world-starport-pov__grid">
                <WorldImage
                  v-for="pov in world.starport.groundBase.povPlates"
                  :key="pov.id"
                  :id="pov.id"
                  :caption="pov.caption"
                  :detail="pov.detail"
                  group="white-tower-ground-base-pov"
                />
              </div>
            </div>
          </section>

          <section v-if="world.starport.orbitalStarport" id="starport-orbital-port" class="world-race-detail world-starport-zone">
            <div class="bunny-section-heading">
              <h2>{{ world.starport.orbitalStarport.title }}</h2>
              <p>{{ world.starport.orbitalStarport.intro }}</p>
            </div>
            <dl v-if="world.starport.orbitalStarport.facts.length" class="world-starport-facts">
              <div v-for="fact in world.starport.orbitalStarport.facts" :key="fact.term" class="world-starport-fact">
                <dt>{{ fact.term }}</dt>
                <dd>{{ fact.value }}<small v-if="fact.note">{{ fact.note }}</small></dd>
              </div>
            </dl>
            <div class="world-starport-plates">
              <article v-for="bp in world.starport.orbitalStarport.blueprints" :key="bp.id" class="world-relic-card world-starport-plate">
                <div class="world-relic-card__head">
                  <span class="world-pillar-card__code">{{ bp.level }}</span>
                  <h3>{{ bp.caption }}</h3>
                </div>
                <WorldImage
                  :id="bp.id"
                  :caption="bp.caption"
                  :detail="bp.detail"
                  group="white-tower-orbital-port-bp"
                />
              </article>
            </div>
            <div v-if="world.starport.orbitalStarport.povPlates.length" class="world-starport-pov">
              <div class="world-cast-expressions__head">
                <div>
                  <span class="world-pillar-card__code">ORBITAL STARPORT POV · ANIME STILLS</span>
                  <h3>白塔轨道星港 · 第一人称舱内与泊位实景视角</h3>
                </div>
                <p>从 1.00 G 封闭装甲奥尼尔居住筒内壁廊道、中轴零重调度大厅，到腹侧自由船台探险泊位与背侧重装甲军港眺望 Ø 40 km 内环局域跃迁门。</p>
              </div>
              <div class="world-starport-pov__grid">
                <WorldImage
                  v-for="pov in world.starport.orbitalStarport.povPlates"
                  :key="pov.id"
                  :id="pov.id"
                  :caption="pov.caption"
                  :detail="pov.detail"
                  group="white-tower-orbital-port-pov"
                />
              </div>
            </div>
          </section>

          <section v-if="world.starport.l7Assets" id="starport-l7-assets" class="world-race-detail world-starport-zone">
            <div class="bunny-section-heading">
              <h2>{{ world.starport.l7Assets.title }}</h2>
              <p>{{ world.starport.l7Assets.intro }}</p>
            </div>
            <div class="world-starport-plates">
              <article v-for="plate in world.starport.l7Assets.plates" :key="plate.id" class="world-relic-card world-starport-plate">
                <div class="world-relic-card__head">
                  <span class="world-pillar-card__code">{{ plate.level }}</span>
                  <h3>{{ plate.caption }}</h3>
                </div>
                <WorldImage
                  :id="plate.id"
                  :caption="plate.caption"
                  :detail="plate.detail"
                  group="white-tower-l7-assets"
                />
              </article>
            </div>
          </section>

          <section v-if="archive" id="starport-archive" class="disc-archive">
            <h2>圆盘方案存档</h2>
            <p>这里收录双层圆盘时期的中枢、六扇区、构件图和归航号造型研究，方便查找早期图号。山城布局与尺寸以页首的平面图册为准。</p>
            <WorldDiscStreets />
            <button type="button" :aria-expanded="archiveOpen" aria-controls="disc-studies" @click="toggleArchive">
              {{ archiveOpen ? '收起详注，返回图板索引' : '展开分区详注与原图' }}
            </button>
            <div id="disc-studies">
              <div v-if="!archiveOpen" class="disc-index">
                <div v-for="group in archiveGroups" :key="group.title">
                  <h3>{{ group.title }}</h3>
                  <div class="disc-index__plates">
                    <figure v-for="(plate, n) in group.plates" :key="plate.id" class="release-image" :data-asset-id="plate.id">
                      <a :href="withBase(plate.image.original.path)" :title="plate.caption" target="_blank" rel="noopener">
                        <img :src="withBase(plate.image.thumb.path)" :width="plate.image.thumb.width" :height="plate.image.thumb.height"
                          :alt="group.title + '图板 ' + (n + 1)" loading="lazy" decoding="async" />
                      </a>
                    </figure>
                  </div>
                </div>
              </div>
              <template v-else>
                <nav aria-label="圆盘方案分区索引">
                  <a href="#starport-pillars">外环六井</a>
                  <a href="#starport-zones">中枢与六扇区</a>
                  <a v-for="zone in archive.zones" :key="zone.id" :href="'#' + zone.id">{{ zone.code }} · {{ zone.name }}</a>
                  <a href="#starport-kit-matrices">构件与边界</a>
                </nav>
                <div class="world-starport-plates">
                  <article v-for="plate in archive.references" :key="plate.id" class="world-relic-card world-starport-plate">
                    <div class="world-relic-card__head">
                      <span class="world-pillar-card__code">圆盘方案存档 · {{ plate.level }}</span>
                      <h3>{{ plate.caption }}</h3>
                    </div>
                    <WorldImage :id="plate.id" :caption="plate.caption" :detail="plate.detail" group="white-tower-disc" />
                  </article>
                  <a :href="withBase('/characters/world/wt-l1-v3-urban-masterplan-blueprint.png')" target="_blank" rel="noopener">
                    圆盘方案 · 分区总规与垂直电梯网蓝图 ↗
                  </a>
                </div>

                <div class="bunny-section-heading">
                  <h2 id="starport-pillars">圆盘方案存档 · 六井与升降模块</h2>
                  <p>六座 800 m 级外环六角主井沿 12 km 圆盘外缘按 60° 均匀分布，统筹城内垂运巨井、大气层穿梭艇起降台与排涝通风主井，构筑上盘与盘底之间的垂向交通大动脉。</p>
                </div>
                <div class="world-three-grid">
                  <article v-for="pillar in archive.pillars" :key="pillar.code" class="base-body-rule-card world-pillar-card">
                    <span class="world-pillar-card__code">{{ pillar.code }} · {{ pillar.clock }}</span>
                    <h3>{{ pillar.title }}</h3>
                    <p>{{ pillar.detail }}</p>
                  </article>
                </div>
                <div class="world-starport-plates world-starport-plates--spaced">
                  <article v-for="plate in archive.modulePlates" :key="plate.id" class="world-relic-card world-starport-plate">
                    <div class="world-relic-card__head">
                      <span class="world-pillar-card__code">{{ plate.level }}</span>
                      <h3>{{ plate.caption }}</h3>
                    </div>
                    <WorldImage
                      :id="plate.id"
                      :caption="plate.caption"
                      :detail="plate.detail"
                      group="white-tower-modules"
                    />
                  </article>
                </div>

                <div class="bunny-section-heading">
                  <h2 id="starport-zones">圆盘方案存档 · 中枢与六扇区</h2>
                  <p>按 00 号白塔主塔与顺时针六大扇区展开，呈现各区因地制宜的 L4 扇区工程总图、L5 街区与干坞总图、L6 真人体尺度施工图及上盘与盘底第一人称实景视角。</p>
                </div>

                <section v-for="zone in archive.zones" :key="zone.id" :id="zone.id" class="world-race-detail world-starport-zone">
                  <div class="world-starport-zone__head">
                    <div>
                      <span class="world-pillar-card__code">圆盘方案存档 · {{ zone.code }} · {{ zone.orientation }}</span>
                      <h3>{{ zone.name }}</h3>
                    </div>
                  </div>
                  <dl class="world-race-detail__dl">
                    <div>
                      <dt>上盘 · {{ zone.upperTitle }}</dt>
                      <dd>{{ zone.upperSummary }}</dd>
                    </div>
                    <div>
                      <dt>盘底 · {{ zone.lowerTitle }}</dt>
                      <dd>{{ zone.lowerSummary }}</dd>
                    </div>
                    <div>
                      <dt>工程结构</dt>
                      <dd>{{ zone.structureNote }}</dd>
                    </div>
                    <div>
                      <dt>剧情锚点</dt>
                      <dd>{{ zone.storyAnchor }}</dd>
                    </div>
                  </dl>

                  <div class="world-starport-plates">
                    <article v-for="bp in zone.blueprints" :key="bp.id" class="world-relic-card world-starport-plate">
                      <div class="world-relic-card__head">
                        <span class="world-pillar-card__code">{{ bp.level }}</span>
                        <h4>{{ bp.caption }}</h4>
                      </div>
                      <WorldImage
                        :id="bp.id"
                        :caption="bp.caption"
                        :detail="bp.detail"
                        :group="`starport-${zone.id}-bp`"
                      />
                    </article>
                  </div>

                  <div v-if="zone.vernacularPlate || zone.kitPlate || zone.vernacularArchitecture" class="world-starport-vernacular">
                    <div class="world-cast-expressions__head">
                      <div>
                        <span class="world-pillar-card__code">EVERYDAY VERNACULAR &amp; KIT-OF-PARTS · {{ zone.vernacularPlate?.level || 'L5.5' }} / {{ zone.kitPlate?.level || 'L5.6' }}</span>
                        <h4>{{ zone.name }} · 普通建筑风貌与 2×6 建筑构件解构图鉴</h4>
                      </div>
                      <p>占本区 85% 街块肌理的日常/普通建筑原型及 6 大模组构件解构（基座柱廊 / 窗墙开间 / 转角陡坡 / 冠顶檐口 / 附着构件 / 接地收口），锚定 1.75 m 纯人族人体尺度与共享 Trimsheet 色卡。</p>
                    </div>

                    <div v-if="zone.vernacularPlate || zone.kitPlate" class="world-starport-plates">
                      <article v-if="zone.vernacularPlate" class="world-relic-card world-starport-plate">
                        <div class="world-relic-card__head">
                          <span class="world-pillar-card__code">{{ zone.vernacularPlate.level }}</span>
                          <h4>{{ zone.vernacularPlate.caption }}</h4>
                        </div>
                        <WorldImage
                          :id="zone.vernacularPlate.id"
                          :caption="zone.vernacularPlate.caption"
                          :detail="zone.vernacularPlate.detail"
                          :group="`starport-${zone.id}-vernacular`"
                        />
                      </article>
                      <article v-if="zone.kitPlate" class="world-relic-card world-starport-plate">
                        <div class="world-relic-card__head">
                          <span class="world-pillar-card__code">{{ zone.kitPlate.level }}</span>
                          <h4>{{ zone.kitPlate.caption }}</h4>
                        </div>
                        <WorldImage
                          :id="zone.kitPlate.id"
                          :caption="zone.kitPlate.caption"
                          :detail="zone.kitPlate.detail"
                          :group="`starport-${zone.id}-vernacular`"
                        />
                      </article>
                    </div>

                    <div v-if="zone.vernacularArchitecture" class="world-starport-vernacular__grid">
                      <article
                        v-for="(tier, tierKey) in { upper: zone.vernacularArchitecture.upper, lower: zone.vernacularArchitecture.lower }"
                        :key="tier.subdistrictId"
                        class="world-vernacular-tier"
                      >
                        <div class="world-vernacular-tier__head">
                          <span class="world-pillar-card__code">{{ tierKey === 'upper' ? 'UPPER TIER · 上盘普通建筑' : 'LOWER TIER · 盘底普通建筑' }} · {{ tier.subdistrictId }}</span>
                          <h5>{{ tier.title }}</h5>
                          <p class="world-vernacular-tier__dna"><WorldFinish :value="tier.dna" /></p>
                        </div>

                        <div class="world-vernacular-meta">
                          <span class="world-vernacular-swatches" aria-label="色卡">
                            <i
                              v-for="hex in tier.paletteHex"
                              :key="hex"
                              class="world-vernacular-swatch"
                              :style="{ backgroundColor: hex }"
                              :title="hex"
                            />
                          </span>
                          <span class="world-vernacular-tag">绿化率 {{ Math.round(tier.greeneryRatio * 100) }}%</span>
                          <span v-for="trim in tier.trimsheets" :key="trim" class="world-vernacular-tag">{{ trim.split('_').slice(0, 2).join('_') }}</span>
                        </div>

                        <dl class="world-vernacular-grammar">
                          <div>
                            <dt>基座 Podium</dt>
                            <dd><WorldFinish :value="tier.facadeGrammar.podium" /></dd>
                          </div>
                          <div>
                            <dt>墙身与窗型</dt>
                            <dd><WorldFinish :value="tier.facadeGrammar.bayAndFenestration" /></dd>
                          </div>
                          <div>
                            <dt>冠顶与檐口</dt>
                            <dd><WorldFinish :value="tier.facadeGrammar.rooflineAndCornice" /></dd>
                          </div>
                        </dl>

                        <div class="world-relic-badges">
                          <div v-for="arch in tier.archetypes" :key="arch.name" class="world-relic-badge">
                            <b>{{ arch.name }} <small>({{ arch.floors }} · {{ arch.heightM }} · 面宽 {{ arch.frontageM }})</small></b>
                            <span><WorldFinish :value="arch.use" /><template v-if="arch.signs.length"> · {{ arch.signs.join(' / ') }}</template></span>
                          </div>
                        </div>

                        <p class="world-vernacular-notes">
                          <b>光影：</b><WorldFinish :value="tier.lightingMood" />
                          <br />
                          <b>红线：</b>{{ tier.prohibitions.join('；') }}
                        </p>
                      </article>
                    </div>
                  </div>

                  <div v-if="zone.povPlates.length" class="world-starport-pov">
                    <div class="world-cast-expressions__head">
                      <div>
                        <span class="world-pillar-card__code">FIRST-PERSON POV · ANIME STILLS</span>
                        <h4>{{ zone.name }} · 上盘与盘底第一人称实景视角</h4>
                      </div>
                      <p>严格依据本区建筑设计图以人眼高度构图，展现上盘晴空与盘底巨构阴影的实景光影反差。</p>
                    </div>
                    <div class="world-starport-pov__grid">
                      <WorldImage
                        v-for="pov in zone.povPlates"
                        :key="pov.id"
                        :id="pov.id"
                        :caption="pov.caption"
                        :detail="pov.detail"
                        :group="`starport-${zone.id}-pov`"
                      />
                    </div>
                  </div>
                </section>

                <section v-if="archive.vernacularKitMatrices" id="starport-kit-matrices" class="world-race-detail world-starport-zone">
                  <div class="bunny-section-heading">
                    <span class="world-pillar-card__code">{{ archive.vernacularKitMatrices.subtitle }}</span>
                    <h2>{{ archive.vernacularKitMatrices.title }}</h2>
                    <p>{{ archive.vernacularKitMatrices.intro }}</p>
                  </div>
                  <div class="world-starport-plates">
                    <article v-for="plate in archive.vernacularKitMatrices.plates" :key="plate.id" class="world-relic-card world-starport-plate">
                      <div class="world-relic-card__head">
                        <span class="world-pillar-card__code">{{ plate.level }}</span>
                        <h3>{{ plate.caption }}</h3>
                      </div>
                      <WorldImage
                        :id="plate.id"
                        :caption="plate.caption"
                        :detail="plate.detail"
                        group="white-tower-kit-matrices"
                      />
                    </article>
                  </div>
                  <div v-if="archive.vernacularKitMatrices.boundaryTransitions.length" class="world-starport-vernacular">
                    <div class="world-cast-expressions__head">
                      <div>
                        <span class="world-pillar-card__code">RADIAL SECTOR SEAMS · 12 BOUNDARY TRANSITIONS</span>
                        <h3>全城十二条跨扇区边界过渡与硬隔离规范</h3>
                      </div>
                      <p>沿 0° / 60° / 120° / 180° / 240° / 300° 六条放射轴锁死上盘 320 m 礼仪/交通脊与盘底封锁闸口的材质渐变、绿化硬切线与防卫隔离。</p>
                    </div>
                    <div class="base-body-table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>方位 / 层位</th>
                            <th>相邻扇区</th>
                            <th>风貌衔接与材质过渡规则</th>
                            <th>硬隔离 / 关卡红线</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="seam in archive.vernacularKitMatrices.boundaryTransitions" :key="seam.id">
                            <td><b>{{ seam.azimuthDeg }}</b><small class="world-table-note">{{ seam.tier }}</small></td>
                            <td>{{ seam.sectors }}</td>
                            <td>{{ seam.blendRule }}</td>
                            <td>{{ seam.hardBarrier }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              </template>
            </div>
          </section>
          <DiscReliefStudy />
        </div>

        <nav class="bunny-pager" aria-label="相邻页面">
          <a v-if="neighbors.prev" class="bunny-pager__prev" :href="withBase(neighbors.prev.path)">
            <small>上一页</small><b>{{ neighbors.prev.title }}</b>
          </a>
          <a v-if="neighbors.next" class="bunny-pager__next" :href="withBase(neighbors.next.path)">
            <small>下一页</small><b>{{ neighbors.next.title }}</b>
          </a>
        </nav>
      </template>

      <template v-else-if="mode === 'races'">
        <div class="vp-doc">
          <h1 class="world-detail-title">五大种族与姓氏谱系</h1>
          <p class="world-detail-lead">炽环星域由五大生命谱系共同构筑。各族在生理构造、寿命跨度、栖居生态与能源驾驭上各具边界，其姓氏体系亦直接映照族群文化与来处。</p>

          <section v-for="race in world.races" :key="race.id" class="world-race-detail">
            <h2 :id="race.id">{{ race.name }} <small>{{ race.enName }}</small></h2>
            <p class="world-race-detail__tagline">{{ race.tagline }}</p>
            <dl class="world-race-detail__dl">
              <div>
                <dt>生命形态</dt>
                <dd>{{ race.physiology }}</dd>
              </div>
              <div>
                <dt>文明栖地</dt>
                <dd>{{ race.homeland }}</dd>
              </div>
              <div>
                <dt>姓氏规则</dt>
                <dd>{{ race.surnameRule }}</dd>
              </div>
            </dl>
            <div class="world-race-detail__members">
              <p class="world-race-detail__members-label">小队代表成员</p>
              <div class="world-member-cards">
                <a
                  v-for="memberId in race.members"
                  :key="memberId"
                  class="world-member-card"
                  :href="withBase(`/characters/${memberId}/`)"
                >
                  <div class="world-member-card__head">
                    <b>{{ world.characters[memberId]?.name }}</b>
                    <span>{{ world.characters[memberId]?.enName }}</span>
                  </div>
                  <p class="world-member-card__role">{{ rosterById[memberId]?.role ?? world.characters[memberId]?.role }}</p>
                  <p class="world-member-card__copy">{{ world.characters[memberId]?.tagline }}</p>
                </a>
              </div>
            </div>
          </section>
        </div>

        <nav class="bunny-pager" aria-label="相邻页面">
          <a v-if="neighbors.prev" class="bunny-pager__prev" :href="withBase(neighbors.prev.path)">
            <small>上一页</small><b>{{ neighbors.prev.title }}</b>
          </a>
          <a v-if="neighbors.next" class="bunny-pager__next" :href="withBase(neighbors.next.path)">
            <small>下一页</small><b>{{ neighbors.next.title }}</b>
          </a>
        </nav>
      </template>

      <template v-else-if="mode === 'cast' && world.storyCast">
        <div class="vp-doc">
          <h1 class="world-detail-title">{{ world.storyCast.title }}</h1>
          <p class="world-detail-lead">{{ world.storyCast.intro }}</p>

          <section id="tier-rules" class="world-cast-tiers">
            <div class="world-race-grid">
              <article v-for="rule in world.storyCast.tierRules" :key="rule.code" class="base-body-rule-card world-pillar-card">
                <span class="world-pillar-card__code">{{ rule.code }}</span>
                <h3>{{ rule.title }}</h3>
                <p>{{ rule.body }}</p>
              </article>
            </div>
          </section>

          <section id="major-cast" class="world-race-detail world-major-cast-box">
            <h2>重点角色名录 <small>MAJOR ANTAGONIST · FULL LAYER BREAKDOWN TIER</small></h2>
            <p class="world-race-detail__tagline">配齐通用素体基准与多层服装、暗藏探测机构及核心信物拆解的主线首领档案</p>
            <article v-for="boss in world.storyCast.majorCharacters" :key="boss.id" :id="boss.id" class="world-major-cast-item">
              <div class="world-cast-card__grid">
                <a
                  v-if="rosterById[boss.id]"
                  class="npc-roster-card npc-roster-card--major"
                  :href="withBase(boss.home)"
                  :data-npc-id="boss.id"
                  :data-asset-id="rosterById[boss.id].portrait.asset"
                >
                  <div class="npc-roster-card__picture">
                    <img
                      :src="withBase(rosterById[boss.id].portrait.path)"
                      :width="rosterById[boss.id].portrait.width"
                      :height="rosterById[boss.id].portrait.height"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    >
                    <span class="npc-roster-card__badge npc-roster-card__badge--major">{{ boss.tier }}</span>
                  </div>
                </a>
                <div>
                  <div class="world-major-cast-item__head">
                    <div>
                      <h3><a :href="withBase(boss.home)">{{ boss.name }}</a> <span>{{ boss.enName }}</span></h3>
                      <p class="world-major-cast-item__meta">{{ boss.faction }} · {{ boss.raceLabel }} · {{ boss.debut }}</p>
                    </div>
                    <a class="roster-section__more" :href="withBase(boss.home)">进入全衣层拆解专页（L0–L3） <span aria-hidden="true">↗</span></a>
                  </div>
                  <dl class="world-race-detail__dl">
                    <div>
                      <dt>人物定位</dt>
                      <dd>{{ boss.tagline }}</dd>
                    </div>
                    <div>
                      <dt>素体基准</dt>
                      <dd><a :href="withBase('/standards/male-standard')">{{ boss.bodyScale }}</a></dd>
                    </div>
                    <div>
                      <dt>衣层结构</dt>
                      <dd>{{ boss.layerSpec }}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </article>
          </section>

          <div class="bunny-section-heading">
            <h2 id="standard-cast">剧情与往昔时期角色卡档案</h2>
            <p>完整收录《第 01 话：0.00 的游戏币》中的零号考察队先辈父母、十年前副领队时期索伦、八岁遗孤时期达罗兄妹，以及天秤财团清剿兵种、受控卫兵与获救见证者的 4K 角色设定卡。</p>
          </div>

          <section
            v-for="npc in world.storyCast.standardCards"
            :key="npc.id"
            :id="npc.id"
            class="world-race-detail world-cast-card"
          >
            <div class="world-cast-card__grid">
              <div class="world-cast-card__media">
                <ReleaseImage
                  v-if="npc.image"
                  :src="npc.image.web.path"
                  :original="npc.image.original.path"
                  :width="npc.image.web.width"
                  :height="npc.image.web.height"
                  :alt="npc.image.name"
                  :caption="`${npc.name} · 角色设定卡`"
                  :lightbox-caption="npc.image.name"
                  :detail="npc.debut"
                  group="ep01-standard-cast"
                  :asset-id="npc.asset"
                />
                <ReleaseImage
                  v-if="npc.expressionsImage"
                  :src="npc.expressionsImage.web.path"
                  :original="npc.expressionsImage.original.path"
                  :width="npc.expressionsImage.web.width"
                  :height="npc.expressionsImage.web.height"
                  :alt="npc.expressionsImage.name"
                  :caption="`${npc.name} · 3×4 性格与日常习惯演技表`"
                  :lightbox-caption="npc.expressionsImage.name"
                  detail="12 格多角度衣领与随身物件微演技基准"
                  group="ep01-standard-cast"
                  :asset-id="npc.expressionsAsset"
                />
              </div>
              <div class="world-cast-card__body">
                <div class="world-cast-card__head">
                  <div>
                    <h2>{{ npc.name }} <small>{{ npc.enName }}</small></h2>
                    <p class="world-race-detail__tagline">{{ npc.tagline }}</p>
                  </div>
                  <span class="world-cast-tier-pill">{{ npc.tier }}</span>
                </div>
                <dl class="world-race-detail__dl">
                  <div>
                    <dt>所属阵营</dt>
                    <dd>{{ npc.faction }}</dd>
                  </div>
                  <div>
                    <dt>谱系编制</dt>
                    <dd>{{ npc.raceLabel }}</dd>
                  </div>
                  <div>
                    <dt>登场话数</dt>
                    <dd>{{ npc.debut }}（最近更新 <time :datetime="npc.updated">{{ npc.updated }}</time>）</dd>
                  </div>
                  <div>
                    <dt>外观识别</dt>
                    <dd>{{ npc.signature }}</dd>
                  </div>
                  <div>
                    <dt>剧情职能</dt>
                    <dd>{{ npc.story }}</dd>
                  </div>
                </dl>
                <p v-if="npc.profileLink" class="character-lore__link">
                  <a :href="withBase(npc.profileLink)">{{ npc.profileLinkLabel ?? '查看关联角色专页' }} <span aria-hidden="true">↗</span></a>
                </p>
              </div>
            </div>

            <CharacterPersona
              v-if="npc.persona"
              class="world-cast-persona"
              :section="npc.expressionPlates?.length ? 'profile' : 'all'"
              :personas="[npc.persona]"
              :spectrum-href="`#${npc.id}-expressions`"
              :gear-label="castGearLabel(npc.id)"
            />

            <div
              v-if="npc.expressionPlates?.length"
              :id="`${npc.id}-expressions`"
              class="world-cast-expressions"
              :aria-label="`${npc.name}${plateCountZh(npc.expressionPlates.length)}板${faceCountZh(npc.persona?.actingSpectrum?.reduce((sum, g) => sum + g.count, 0) ?? 18)}面孔神态谱系`"
            >
              <div class="world-cast-expressions__head">
                <div>
                  <span class="world-pillar-card__code">ACTING SPECTRUM · {{ npc.expressionPlates.length }} PLATES</span>
                  <h3>{{ npc.name }} · 七情六欲分板神态设定（{{ npc.expressionPlates.length }} 板 {{ npc.persona?.actingSpectrum?.reduce((sum, g) => sum + g.count, 0) ?? 18 }} 张独立面孔）</h3>
                </div>
                <p>按人格认知功能栈、九型防御路径与时期骨相逐板展开，点开任意图板可用左右键翻看原图细节。</p>
              </div>

              <div class="world-cast-expressions__grid">
                <ReleaseImage
                  v-for="plate in npc.expressionPlates"
                  :key="plate.id"
                  :src="plate.image.web.path"
                  :original="plate.image.original.path"
                  :width="plate.image.web.width"
                  :height="plate.image.web.height"
                  :alt="plate.image.name"
                  :caption="plate.caption"
                  :lightbox-caption="plate.image.name"
                  :detail="plate.detail"
                  :group="`${npc.id}-expressions-spectrum`"
                  :asset-id="plate.id"
                />
              </div>

              <CharacterPersona
                v-if="npc.persona?.actingSpectrum?.length"
                section="spectrum"
                :personas="[npc.persona]"
                :spectrum-note="castSpectrumNote(npc.id, npc.expressionPlates.length)"
              />
            </div>
          </section>
        </div>

        <nav class="bunny-pager" aria-label="相邻页面">
          <a v-if="neighbors.prev" class="bunny-pager__prev" :href="withBase(neighbors.prev.path)">
            <small>上一页</small><b>{{ neighbors.prev.title }}</b>
          </a>
          <a v-if="neighbors.next" class="bunny-pager__next" :href="withBase(neighbors.next.path)">
            <small>下一页</small><b>{{ neighbors.next.title }}</b>
          </a>
        </nav>
      </template>
    </div>
  </main>
</template>

<style scoped>
.world-relic-list {
  display: grid;
  gap: 24px;
  margin: 20px 0 36px;
}
.world-cast-card__media {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.world-cast-persona {
  margin-top: 22px;
}
.world-cast-expressions {
  margin-top: 26px;
  padding-top: 22px;
  border-top: 1px solid var(--vp-c-divider);
}
.world-cast-expressions__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px 24px;
  margin-bottom: 18px;
}
.world-cast-expressions__head h3 {
  margin: 4px 0 0 !important;
  font-size: 19px !important;
  font-weight: 700 !important;
  line-height: 1.35 !important;
}
.world-cast-expressions__head p {
  margin: 0 !important;
  color: var(--vp-c-text-2);
  font-size: 13.5px;
  line-height: 1.6 !important;
}
.world-cast-expressions__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  align-items: start;
}
.world-cast-expressions__grid :deep(.release-image) {
  margin: 0 !important;
}
@media (max-width: 760px) {
  .world-cast-expressions__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.world-relic-card {
  padding: 22px 24px 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg);
}
.world-relic-card__head h3,
.world-relic-card__head h4 {
  margin: 6px 0 0;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.4;
}
.mountain-side {
  max-height: calc(100dvh - var(--vp-nav-height) - 36px);
  overflow-y: auto;
  scrollbar-width: thin;
}
.disc-archive { border-top: 1px solid var(--vp-c-divider); padding-top: 28px; }
.disc-archive > button {
  padding: 10px 16px;
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  font-size: 14px;
}
.disc-index > div { padding: 14px 0; border-bottom: 1px solid var(--vp-c-divider); }
.disc-index > div > h3 { margin: 0 0 8px; font-size: 15px; }
.disc-index__plates { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100px, 100%), 1fr)); gap: 10px; }
.disc-index__plates .release-image { margin: 0; padding: 0; }
.disc-index__plates img { width: 100%; height: auto; }
.disc-index__plates a:focus-visible img, .disc-index__plates a:hover img { outline: 2px solid var(--bunny-orange); }
.disc-archive nav { display: flex; flex-wrap: wrap; gap: 6px 18px; margin-top: 16px; }
.disc-archive [id] { scroll-margin-top: calc(var(--vp-nav-height) + 16px); }
@media (max-width: 760px) {
  .world-page--starport.bunny-page--inner { display: flex; flex-direction: column; gap: 22px; }
  .mountain-side { position: static; order: 2; width: 100%; max-height: none; }
  .world-page--starport > .bunny-page__body { width: 100%; }
}
.world-starport-facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
  margin: 20px 0 32px;
}
.world-starport-fact {
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.world-starport-fact dt {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 600;
}
.world-starport-fact dd {
  margin: 4px 0 0;
  color: var(--vp-c-text-1);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
}
.world-starport-fact dd small {
  display: block;
  margin-top: 2px;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 400;
}
.world-starport-plates {
  display: grid;
  gap: 22px;
  margin: 18px 0 28px;
}
#starport-chart-02 {
  scroll-margin-top: calc(var(--vp-nav-height) + 16px);
}
.world-starport-plates--spaced {
  margin-top: 22px;
}
.world-starport-zone__head h3 {
  margin: 6px 0 10px !important;
  font-size: 22px !important;
  font-weight: 700 !important;
}
.world-starport-pov {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
}
.world-starport-vernacular {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
}
.world-starport-vernacular__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 18px;
}
.world-vernacular-tier {
  padding: 18px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.world-vernacular-tier__head h5 {
  margin: 5px 0 4px;
  font-size: 16.5px;
  font-weight: 700;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}
.world-vernacular-tier__dna {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
.world-vernacular-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.world-vernacular-swatches {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-right: 4px;
}
.world-vernacular-swatch {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 3px;
  border: 1px solid var(--vp-c-divider);
}
.world-vernacular-tag {
  padding: 2px 7px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}
.world-vernacular-grammar {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}
.world-vernacular-grammar dt {
  margin: 0;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--vp-c-text-2);
}
.world-vernacular-grammar dd {
  margin: 2px 0 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--vp-c-text-1);
}
.world-vernacular-tier .world-relic-badge small {
  font-weight: 500;
  color: var(--vp-c-text-2);
}
.world-vernacular-notes {
  margin: 0;
  padding-top: 8px;
  border-top: 1px dashed var(--vp-c-divider);
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
.world-vernacular-notes b {
  color: var(--vp-c-text-1);
}
@media (max-width: 900px) {
  .world-starport-vernacular__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.world-starport-pov__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  align-items: start;
}
.world-starport-pov__grid :deep(.release-image) {
  margin: 0 !important;
}
@media (max-width: 760px) {
  .world-starport-pov__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.world-relic-card :deep(.release-image) {
  margin: 16px 0 18px;
}
.world-relic-badges {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px 12px;
}
.world-relic-badge {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}
.world-relic-badge b {
  color: var(--vp-c-text-1);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.45;
}
.world-relic-badge span {
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  line-height: 1.55;
}
@media (max-width: 640px) {
  .world-relic-card {
    padding: 16px;
  }
}
</style>
