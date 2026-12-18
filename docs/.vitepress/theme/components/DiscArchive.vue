<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data } from '../../data/disc.data.mjs'
import WorldDiscStreets from './WorldDiscStreets.vue'
import WorldFinish from './WorldFinish.vue'
import WorldImage from './WorldImage.vue'

const { archive, assets } = data
// Old bookmarks still point at sector and kit IDs. Mount those plates only on demand.
const archiveOpen = ref(false)

// Keep a static, browsable image index even when the long-form notes are collapsed.
const archiveGroups = [
  { title: '总体与舰船', plates: archive.references },
  { title: '外环六井', plates: archive.modulePlates },
  ...archive.zones.map((zone) => ({
    title: ['中枢', '金秤与冷港', '万帆与东海湾', '学苑与运河', '瓷阶与风索', '锻炉与无名坊', '静谧院与灰隙'][Number(zone.id.slice(-2))],
    plates: [...zone.blueprints, zone.vernacularPlate, zone.kitPlate, ...zone.povPlates].filter(Boolean),
  })),
  { title: '构件与边界', plates: archive.vernacularKitMatrices?.plates ?? [] },
]
const archiveIds = new Set([
  'starport-pillars', 'starport-zones', 'starport-kit-matrices',
  ...archive.zones.map(zone => zone.id),
])

async function followArchiveLink() {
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
</script>

<template>
  <div class="vp-doc">
    <section id="starport-archive" class="disc-archive">
      <p>这里收录双层圆盘时期的中枢、六扇区、构件图和归航号造型研究，方便查找早期图号。</p>
      <div class="sources">
        <a :href="withBase('/catalog/world/wt-city-archive.md')" download>圆盘城技术手稿 ↓</a>
        <a :href="withBase('/catalog/world/wt-city-archive.json')" download>圆盘城数据 ↓</a>
        <a :href="withBase('/history/relief')">五公里双层城手稿 →</a>
      </div>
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
              <WorldImage :assets="assets" :id="plate.id" :caption="plate.caption" :detail="plate.detail" group="white-tower-disc" />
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
              <WorldImage :assets="assets"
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
                <WorldImage :assets="assets"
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
                  <WorldImage :assets="assets"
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
                  <WorldImage :assets="assets"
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
                <WorldImage :assets="assets"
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
                <WorldImage :assets="assets"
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
  </div>
</template>

<style scoped src="../world-plates.css"></style>
<style scoped>
.sources { display: flex; flex-wrap: wrap; gap: 10px 22px; font-size: 14px; }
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
</style>
