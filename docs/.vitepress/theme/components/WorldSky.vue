<script setup lang="ts">
import { computed, ref } from 'vue'
import { data as archive } from '../../data/white-tower-streets.data.mjs'
import ReleaseImage from './ReleaseImage.vue'

type View = { key: string; label: string; note: string }
const { hours, looks, status, scope }: {
  hours: (View & { time: string })[]
  looks: (View & { site: string })[]
  status: string
  scope: string
} = archive.sky
const current = ref(hours.length - 1)
const hour = computed(() => hours[current.value])
const plate = (key: string) => '/site/skies/' + key + '.webp'
</script>

<template>
  <section id="starport-sky" class="skybook" aria-labelledby="sky-title">
    <div class="bunny-section-heading">
      <h2 id="sky-title">迎星观海台五时与母域星空</h2>
      <p>在万帆云廊看白塔从晨光走入星河。选择时刻，帆与塔的位置不变。</p>
    </div>
    <div role="group" aria-label="迎星观海台的时刻" class="hours">
      <button v-for="(h, i) in hours" :key="h.key" type="button"
        :aria-pressed="i === current" @click="current = i">
        {{ h.label }}<time :datetime="h.time">{{ h.time }}</time>
      </button>
    </div>
    <div class="dome">
      <ReleaseImage :src="plate(hour.key)" :width="1440" :height="810"
        :alt="'迎星观海台 · ' + hour.label" :lightbox-caption="hour.time + '　' + hour.note" />
      <p aria-live="polite"><b>{{ hour.time }}　{{ hour.label }}</b>{{ hour.note }}</p>
    </div>
    <div class="intro">
      <h3>从塔顶到海湾</h3>
      <p><b>{{ status }}</b>{{ scope }}</p>
    </div>
    <div class="places">
      <article v-for="v in looks" :key="v.key">
        <ReleaseImage :src="plate(v.key)" :width="1440" :height="810" :alt="v.site + ' · ' + v.label"
          :lightbox-caption="v.label + '　' + v.note" group="city-sky" />
        <small>{{ v.site }}</small>
        <h4>{{ v.label }}</h4>
        <p>{{ v.note }}</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.skybook { color:var(--bunny-ink); scroll-margin-top:82px; container-type:inline-size; --navy:#192e48; }
.hours { display:grid; grid-template-columns:repeat(5, 1fr); border-block:1px solid var(--bunny-rule); }
.hours button { background:none; cursor:pointer; font-size:16px; line-height:1.4; padding:13px 0; font-weight:600; color:inherit; }
.hours time { font:13px var(--vp-font-family-mono,monospace); margin-inline-start:8px; }
.hours button:hover { background:#7789b520; }
.hours [aria-pressed=true] { color:#fff7e4; background:var(--navy); }
.hours button:focus-visible { outline:2px solid #d59a4b; outline-offset:-4px; }
.dome { background:var(--navy); color:#f4f7ff; padding:clamp(6px, 1.4cqw, 17px); }
.dome :deep(.release-image__caption a) { color:#f2cf94; }
.dome p { margin:12px 10px 4px; line-height:1.85; }
.dome b { color:#f2cf94; margin-inline-end:1.4em; white-space:nowrap; }
.intro { display:flex; flex-wrap:wrap; gap:8px 26px; align-items:baseline; margin:32px 0 16px; }
.intro h3 { font-size:22px; margin:0; }
.intro p { flex:1 1 36em; font-size:14px; }
.intro b { margin-inline-end:1em; }
.places { display:grid; gap:32px 18px; grid-template-columns:repeat(3,minmax(0,1fr)); }
.places small { display:block; margin-top:14px; font-size:13px; letter-spacing:.04em; }
.places h4 { font-size:20px; margin:4px 0; }
.intro p, .places p { margin:0; line-height:1.75; text-wrap:pretty; }
.places p { font-size:15px; }
@container (max-width: 860px) { .places { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@container (max-width: 600px) {
  .places { grid-template-columns:minmax(0,1fr); gap:22px; }
  .dome b, .hours time { display:block; margin:4px 0; }
  .hours button { padding:9px 0 5px; font-size:15px; }
}
</style>
