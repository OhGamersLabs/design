<script setup lang="ts">
import { withBase } from 'vitepress'
import OrbitDial from './OrbitDial.vue'
import PlateStar from './PlateStar.vue'

defineProps<{
  art: { id: string; web: { path: string; width: number; height: number } }
  alt: string
  label: string
  title: string
  subtitle: string
}>()
</script>

<template>
  <header class="scenic">
    <figure class="release-image panorama" :data-asset-id="art.id">
      <img :src="withBase(art.web.path)" :width="art.web.width" :height="art.web.height"
        :alt="alt" fetchpriority="high" decoding="async" />
    </figure>
    <OrbitDial />
    <div class="frontispiece">
      <div class="legend"><PlateStar />{{ label }}<i></i></div>
      <div class="lettering">
        <h1>{{ title }}</h1>
        <span lang="en">{{ subtitle }}</span>
        <slot />
      </div>
      <div class="imprint"><slot name="imprint" /></div>
    </div>
    <slot name="corner" />
  </header>
</template>

<style scoped>
.scenic {
  --shine: #ffb15f;
  --night: #101e31;
  container-type: inline-size;
  position: relative;
  isolation: isolate;
  color: #fffcf5;
  background: var(--night);
  overflow: hidden;
}
.scenic .panorama {
  position: absolute;
  z-index: -2;
  inset: 0 0 0 23%;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
}
.panorama img { width: 100%; height: 100%; object-fit: cover; object-position: 53% 42%; }
.panorama::after {
  position: absolute;
  inset: 0;
  content: '';
  background: linear-gradient(90deg, var(--night) 0%, #101e31ed 13%, #101e3199 27%, transparent 51%),
              linear-gradient(0deg, #081b31ad, transparent 27%);
}
.orbit-dial {
  width: 64%;
  position: absolute;
  top: -25%;
  left: -24%;
  z-index: -1;
  opacity: .19;
  color: #f8dfac;
  mask-image: linear-gradient(60deg, black 48%, transparent 90%);
}
.frontispiece {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 30px;
  padding: 3.15cqw 4.2cqw;
  min-height: 42.37cqw;
}
.legend, .imprint { display: flex; align-items: center; gap: 1.2em; }
.legend { font: 600 max(12px, .96cqw)/1.6 var(--vp-font-family-base); letter-spacing: .22em; }
.legend svg { width: max(30px, 3cqw); color: var(--shine); }
.legend i { width: 4em; border-top: 1px solid #ffdb9a88; }
.lettering h1 { font: 700 6.15cqw/1.15 var(--artbook-serif); letter-spacing: .016em; margin: 0 0 0 -.05em; color: inherit; }
.lettering > span { display: block; font: italic 3.1cqw/1.15 var(--artbook-display-en); letter-spacing: .02em; color: var(--shine); margin-top: .5cqw; }
.imprint { color: #d9e0e8; font-size: max(12px, .92cqw); letter-spacing: .12em; }
@media (max-width: 760px) {
  .scenic .panorama { position: relative; inset: auto; aspect-ratio: 1.69; }
  .panorama::after { background: linear-gradient(0deg, var(--night) 0%, transparent 35%); }
  .orbit-dial { width: 100%; left: 0; top: auto; bottom: -18%; }
  .frontispiece { padding: 0 6cqw 6cqw; margin-top: -5cqw; min-height: auto; gap: 5cqw; }
  .lettering h1 { font-size: min(11cqw, 56px); }
  .lettering > span { font-size: min(6.5cqw, 32px); }
  .legend { gap: .85em; letter-spacing: .13em; }
  .legend svg { width: 25px; }
}
</style>
