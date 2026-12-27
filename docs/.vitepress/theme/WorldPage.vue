<script setup lang="ts">
import { computed } from 'vue'
import ScenicCover from './components/ScenicCover.vue'
import SpatialPact from './components/SpatialPact.vue'
import WhiteTowerPlan from './components/WhiteTowerPlan.vue'
import { useData, withBase } from 'vitepress'
import { data as world } from '../data/world.data.mjs'
import { data as site } from '../data/site.data.mjs'
import { readingNeighbors } from './character-site.mjs'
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
        <b>姓氏与种族</b>各族姓氏各有来处。人族沿袭家族行会，天羽族取自苍穹古音，硅碳族承继精瓷工坊，弥拉瑟隆族取自锻炉与炉心，星兽族守望物种图腾。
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
        <p class="bunny-layer-card__position">达罗一家、白塔居民与外环人物</p>
      </div>
      <nav class="bunny-reference-card__contents" aria-label="剧情角色目录">
        <a href="#tier-rules">资产分级标准</a>
        <a href="#major-cast">索伦·韦恩</a>
        <a v-for="npc in world.storyCast.standardCards" :key="npc.id" :href="`#${npc.id}`">
          {{ npc.name }}
        </a>
      </nav>
      <p class="bunny-side-card__callout">
        <b>双轨制资产规范</b>核心反派首领纳入重点角色档，严格配齐标准通用素体与多层着装拆解；财团兵种与单元剧见证者归入普通角色档，交付独立全身角色卡。
      </p>
    </aside>

    <div class="bunny-page__body">
      <template v-if="mode === 'overview'">
        <ScenicCover class="world-hero" :art="world.assets['wt-hero-orbital-starport-latest']"
          alt="白塔轨道星港的船坞横跨星球上空" label="OHGAMERS　/　世界观"
          :title="world.title" subtitle="The World of Astral Ring">
          <p class="world-hero__subtitle">从山城的街巷出发，循着航线走向四十光年外的零号母门。</p>
          <nav class="world-hero__actions" aria-label="查阅世界观">
            <a :href="withBase('/world/mirathelon')">弥拉瑟隆文明史 ↗</a>
            <a :href="withBase('/world/starport')">白塔星城图册 ↗</a>
            <a :href="withBase('/world/races')">五大种族 ↗</a>
            <a :href="withBase('/world/cast')">剧情人物 ↗</a>
          </nav>
          <template #imprint>
            <a class="coin-shortcut" href="#coin-pact">↓　推演正面唤入与反面换位</a>
          </template>
        </ScenicCover>

        <nav class="bunny-chapters world-chapters" aria-label="本页章节">
          <a v-for="chapter in world.overviewChapters" :key="chapter.id" :href="`#${chapter.id}`">{{ chapter.label }}</a>
        </nav>

        <section class="world-facts" aria-label="世界档案概览">
          <div>
            <h2>{{ world.subtitle }}</h2>
            <p>{{ world.intro }}</p>
            <p class="world-version">{{ world.status }}　·　<time :datetime="world.updated">{{ world.updated }}</time></p>
          </div>
          <dl class="bunny-facts">
            <div v-for="fact in world.facts" :key="fact.term">
              <dt>{{ fact.term }}</dt>
              <dd>{{ fact.value }}<small v-if="fact.note">{{ fact.note }}</small></dd>
            </div>
          </dl>
        </section>

        <div class="vp-doc">
          <div class="bunny-section-heading">
            <h2 id="stage">创世原点与三大宿敌</h2>
            <p>{{ world.originAndFactions.lead }}</p>
          </div>

          <div class="world-three-grid">
            <article v-for="faction in world.originAndFactions.factions" :key="faction.code" class="base-body-rule-card world-pillar-card">
              <span class="world-pillar-card__code">{{ faction.code }}</span>
              <h3>{{ faction.title }}</h3>
              <p>{{ faction.body }}</p>
            </article>
          </div>

          <div class="bunny-section-heading">
            <h2 id="coin-pact">母核与空间规则</h2>
            <p>{{ world.coinPact.lead }}</p>
          </div>

          <SpatialPact />

          <div class="world-relic-list" aria-label="炽环母核设定板">
            <article class="world-relic-card">
              <div class="world-relic-card__head">
                <span class="world-pillar-card__code">RELIC PROP SHEET 01 · SEPARABLE YANG &amp; YIN MOTHER CORE</span>
                <h3>炽环母核 · 阳片与阴片如何咬合</h3>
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
          </div>

          <div class="world-axiom-grid">
            <article v-for="axiom in world.coinPact.axioms" :key="axiom.code" class="base-body-rule-card world-pillar-card world-axiom-card">
              <span class="world-pillar-card__code">{{ axiom.code }}</span>
              <h3>{{ axiom.title }}</h3>
              <p>{{ axiom.body }}</p>
            </article>
          </div>

          <p class="bunny-section-links"><a :href="withBase('/history/mechanics')">往期档案 · 双币外壳、三碎片图解与战斗推演 ↗</a></p>

          <div class="bunny-section-heading">
            <h2 id="echoes-ark">归航号与跨代回响</h2>
            <p>{{ world.echoesAndArk.lead }}</p>
          </div>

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
            <h2 id="squad">星环小队 · 十席十一人</h2>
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
                <p v-if="plate.id === 'wt-ship-guihang-gate-transit-latest'" class="transit-note">
                  本图用于对照入门和出门时的视角。船型与尺寸待定，图中数字只供比例参考。
                </p>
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
              <article v-for="plate in world.starport.l7Assets.plates" :id="plate.id" :key="plate.id" class="world-relic-card world-starport-plate">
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
          <p class="world-detail-lead">这里收录星环小队成员所属的五个族群。由他们的名字读起，看看他们从哪里来，又怎样在各自的家园生活。</p>

          <section v-for="race in world.races" :key="race.id" class="world-race-detail">
            <h2 :id="race.id">{{ race.name }} <small>{{ race.enName }}</small></h2>
            <p class="world-race-detail__tagline">{{ race.tagline }}</p>
            <p v-if="race.id === 'automaton'">
              <a :href="withBase('/world/mirathelon')">读《零点之下》弥拉瑟隆文明史 ↗</a>
            </p>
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
            <h2 id="standard-cast">白塔人物与外环支线</h2>
            <p>依次查阅十年前的勘探队与达罗家、今天的白塔居民和外环支线人物。</p>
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
                  :lightbox-caption="[npc.image.name, npc.plateNote].filter(Boolean).join(' · ')"
                  :detail="[npc.debut, npc.plateNote].filter(Boolean).join(' · ')"
                  group="story-cast"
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
                  group="story-cast"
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
                    <dt>故事归属</dt>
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
.transit-note { margin: 8px 0 0; font-size: 14px; color: var(--vp-c-text-2); }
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
</style>
<style scoped src="./world-plates.css"></style>
