<script setup lang="ts">
import { computed, ref } from 'vue'
import ReleaseImage from './ReleaseImage.vue'

const props = defineProps<{
  area: string
  dense: boolean
  skyline: string
  elevation?: string
  vessel?: { id: string; quay: string; name: string; form: string; light: string }
  lift?: { site: string; name: string; to: string; destination: string; roof: string }
  corner?: { site: string; name: string; action: string; reset: string; setting: string; result: string; reprise?: string }
  access: string[]
  entrances: { key: string; name: string; site: string; via: string }[]
}>()
const index = ref(0)
type Plate = [file: string, caption: string]
type Study = { label: string; heading: string; text: string; shots: Plate[] }
const stop = computed(() => props.corner?.site || (props.elevation === 'foot' ? 'T1' : 'roses'))
const studies = computed<Study[]>(() => {
  const c = props.corner
  const lift = props.lift
  const station: Study[] = lift ? [{
    label: '垂运站', heading: lift.name + '站',
    text: lift.roof + '这站通往' + lift.destination + '。',
    shots: [[lift.site + '-lift', '站亭正面 · ' + lift.name]],
  }] : []
  if (!c) return props.elevation === 'foot' ? [{
    label: '柱脚风场', heading: '风从塔下过',
    text: '先看塔根扶壁与风道的位置。来到海侧的平台，风旗压向一边，风速计沿着立杆旋转。',
    shots: [['T1-roof', '礁岛上的塔根'], ['T1', '风旗与风灯']],
  }, ...station] : [{
    label: '东翼温室', heading: '108 层观景窗',
    text: '从气闸进入，绕过喷泉就能看见东窗。站在 +5,865 m 的花廊内，朝正东俯看 28°，可以看见上城的环形水道、街坊和远处的海面。',
    shots: [['garden', '从气闸望向花廊'], ['window-night', '入夜后俯瞰上城']],
  }]
  const items: Study[] = [
    {
      label: '街角互动', heading: c.name, text: c.setting + c.result,
      shots: [[c.site + '-closed', '初始状态'], [c.site + '-open', c.action + '后']],
    },
    {
      label: '天际线', heading: props.area, text: props.skyline,
      shots: [[c.site + '-roof', '分区鸟瞰']],
    },
  ]
  if (props.entrances.length) {
    items.push({
      label: '出入口', heading: '从街上进入', text: props.access.join(''),
      shots: props.entrances.map(e => [e.key, e.name + ' · ' + e.via]),
    })
  }
  if (c.reprise) {
    items.push({
      label: '合奏', heading: '花影台的星钟', text: c.reprise,
      shots: [['music', '双层星环'], ['music-night', '入夜后的合奏']],
    })
  }
  if (props.vessel) {
    const v = props.vessel
    items.push({
      label: '港船', heading: v.name, text: v.form + v.light,
      shots: [['boat-' + v.id, '日间 · 船身与甲板'], ['boat-' + v.id + '-night', '夜间 · 舷灯与尾流']],
    })
  }
  return [...items, ...station]
})
const study = computed(() => studies.value[index.value])
</script>

<template>
  <section class="proof" :class="{ dense }" :aria-label="area + '的实机画面'" :data-stop="stop">
    <div class="proof-bar">
      <small>漫游版实机</small>
      <div v-if="studies.length > 1" role="group" aria-label="切换实机画面">
        <button v-for="(s, i) in studies" :key="s.label" type="button"
          :aria-pressed="index === i" @click="index = i">{{ s.label }}</button>
      </div>
    </div>
    <div class="impressions" :class="{ single: study.shots.length === 1 }">
      <div class="description">
        <h4>{{ study.heading }}</h4>
        <p>{{ study.text }}</p>
        <span v-if="corner && index === 0" class="cycle">{{ corner.action }}　↔　{{ corner.reset }}</span>
      </div>
      <ReleaseImage v-for="[file, caption] in study.shots" :key="file"
        :src="'/site/streets/' + file + '.webp'" :width="1280" :height="720"
        :alt="area + ' · ' + study.heading + ' · ' + caption"
        :group="'street-proof-' + stop" :caption="caption" :lightbox-caption="area + ' · ' + study.heading + ' · ' + caption" />
    </div>
  </section>
</template>

<style scoped>
.proof { grid-column: 1 / -1; border-top: var(--line); padding-top: 10px; }
.proof-bar { display: flex; align-items: center; flex-wrap: wrap; column-gap: 20px; margin-bottom: 12px; }
.proof-bar small { font-size: 12px; color: var(--bunny-ink-2); letter-spacing: .1em; }
.proof-bar div { display: flex; flex-wrap: wrap; column-gap: clamp(10px, 1.65vw, 24px); }
.proof-bar button { padding: 8px 0; border-bottom: 2px solid transparent; font-size: 13px; }
.proof-bar button[aria-pressed=true] { color: #923d27; border-color: var(--artbook-vermilion); font-weight: 600; }
.impressions { display: grid; grid-template-columns: minmax(175px, .81fr) repeat(2, minmax(0, 1fr)); gap: 16px; }
.impressions.single { grid-template-columns: minmax(200px, 1fr) minmax(0, 2.28fr); }
.description { align-self: start; }
.description h4 { font-family: inherit; margin: 2px 0 10px; font-size: 19px; line-height: 1.5; }
.description p { margin: 0; color: var(--bunny-ink-2); font-size: 14px; line-height: 1.77; }
.cycle { display: block; margin: 12px 0 0; font-size: 12px; color: #81552b; }
.impressions :deep(.release-image) { margin: 0; min-width: 0; }
.impressions :deep(.release-image__trigger) { width: 100%; padding: 0; margin: 0; border-radius: 0; background: var(--bunny-table); }
.impressions :deep(.release-image__trigger img) { display: block; width: 100%; aspect-ratio: 16/9; height: auto; border-radius: 0; }
.impressions :deep(.release-image__caption) { font-size: 13px; line-height: 1.5; margin: 6px 0 0; }
.proof.dense .impressions { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.proof.dense .impressions.single { grid-template-columns: minmax(0, 1fr); }
.proof.dense .description { grid-column: 1 / -1; }
@media (max-width: 940px) {
  .impressions, .impressions.single { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .description, .single :deep(.release-image) { grid-column: 1 / -1; }
}
@media (max-width: 580px) {
  .proof-bar small { width: 100%; }
  .proof-bar div { flex-wrap: wrap; }
  .proof-bar button { font-size: 12px; }
  .impressions, .proof.dense .impressions { grid-template-columns: minmax(0,1fr); }
}
</style>
