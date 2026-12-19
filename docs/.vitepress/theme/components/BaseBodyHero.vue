<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { data } from '../../data/base-bodies.data.mjs'
import BaseBodyImage from './BaseBodyImage.vue'
import PlateStar from './PlateStar.vue'

const tabs = data.overview.tabs
const active = ref<string | undefined>(tabs[0]?.key)
const instanceId = useId()
const activeTab = computed(() => tabs.find(tab => tab.key === active.value))

function panelClass(key: string) {
  if (key === 'scale') return 'bunny-hero__panel--card'
  return 'bunny-hero__panel--four'
}

function onTabKeydown(event: KeyboardEvent, index: number) {
  const count = tabs.length
  if (!count) return
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % count
  else if (event.key === 'ArrowLeft') next = (index + count - 1) % count
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = count - 1
  else return
  const tab = tabs[next]
  if (!tab) return
  event.preventDefault()
  active.value = tab.key
  document.getElementById(`${instanceId}-tab-${tab.key}`)?.focus()
}
</script>

<template>
  <div data-base-body-hero class="bunny-hero base-body-hero">
    <div class="bunny-hero__viewer">
      <div class="bunny-hero__stage">
        <div
          v-for="tab in tabs"
          :id="`${instanceId}-panel-${tab.key}`"
          :key="tab.key"
          class="bunny-hero__panel"
          :class="panelClass(tab.key)"
          :data-hero-panel="tab.key"
          role="tabpanel"
          :aria-labelledby="`${instanceId}-tab-${tab.key}`"
          :hidden="active !== tab.key"
          tabindex="0"
        >
          <BaseBodyImage
            v-for="assetId in tab.assets"
            :id="assetId"
            :key="assetId"
            :group="tab.assets.length > 1 ? `base-body-hero-${tab.key}` : undefined"
          />
        </div>
      </div>
      <div class="bunny-hero__tabbar">
        <div class="bunny-hero__tabs" role="tablist" aria-label="通用素体总览图">
          <button
            v-for="(tab, index) in tabs"
            :id="`${instanceId}-tab-${tab.key}`"
            :key="tab.key"
            type="button"
            role="tab"
            :aria-controls="`${instanceId}-panel-${tab.key}`"
            :aria-selected="active === tab.key"
            :tabindex="active === tab.key ? 0 : -1"
            @click="active = tab.key"
            @keydown="onTabKeydown($event, index)"
          >{{ tab.label }}</button>
        </div>
        <p class="bunny-hero__view-caption" aria-live="polite">{{ activeTab?.caption }}</p>
      </div>
    </div>
    <aside class="bunny-idcard base-body-idcard" :aria-labelledby="`${instanceId}-name`">
      <div class="standard-plate"><PlateStar /> OHGAMERS　/　STANDARDS</div>
      <p :id="`${instanceId}-name`" class="bunny-idcard__name base-body-idcard__name">{{ data.title }}</p>
      <p class="bunny-idcard__role">{{ data.subtitle }}</p>
      <dl class="bunny-facts">
        <div v-for="fact in data.overview.facts" :key="fact.term">
          <dt>{{ fact.term }}</dt>
          <dd>{{ fact.value }}<small v-if="fact.note">{{ fact.note }}</small></dd>
        </div>
      </dl>
      <dl class="bunny-status">
        <div><dt>状态</dt><dd>{{ data.status }}</dd></div>
        <div><dt>最近更新</dt><dd><time :datetime="data.updated">{{ data.updated }}</time></dd></div>
      </dl>
    </aside>
  </div>
</template>

<style scoped>
.base-body-hero { background: #132840; gap: 0; align-items: stretch; }
.bunny-hero__viewer { background: white; align-self: stretch; display: flex; flex-direction: column; }
.bunny-hero__stage { flex: 1; display: grid; align-items: center; }
.base-body-idcard {
  --bunny-rule: #fff3;
  --bunny-ink-2: #c0d1e3;
  --bunny-orange: #fbb667;
  --bunny-rule-strong: #ffffff5c;
  color: #fffaf4;
  background: linear-gradient(138deg, #213f6188, #101f32 65%),
    linear-gradient(#d0e1fc22 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(90deg, #d0e1fc22 1px, transparent 1px) 0 0 / 24px 24px;
  border: none;
  padding: clamp(20px, 3vw, 42px);
  margin: 0;
}
.base-body-idcard .bunny-idcard__name { color: inherit; }
.base-body-idcard .bunny-idcard__role { color: #d7e3f5; font-size: 15px; }
.base-body-idcard .bunny-idcard__role::before { display: none; }
.standard-plate { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; font-size: 12px; letter-spacing: .16em; color: #ffc989; }
.standard-plate svg { width: 32px; }
@media (max-width: 1000px) {
  .base-body-hero { display: flex; flex-direction: column; }
  .base-body-idcard { order: -1; display: grid; grid-template-columns: 1fr 1.2fr; grid-template-rows: 1fr auto 1fr auto; gap: 12px 20px; }
  .standard-plate { margin: 0; align-self: end; }
  .base-body-idcard .bunny-idcard__role { align-self: start; }
  .base-body-idcard .bunny-facts { grid-column: 2; grid-row: 1 / span 3; }
  .base-body-idcard .bunny-status { grid-column: 1 / -1; padding-top: 0; display: flex; gap: 24px; }
}
@media (max-width: 640px) {
  .base-body-hero { background: none; display: grid; }
  .base-body-idcard { display: contents; }
  .standard-plate, .base-body-idcard .bunny-idcard__name, .base-body-idcard .bunny-idcard__role {
    order: -1;
    background: #132840;
    padding: 8px 18px;
    color: #fffaf4;
  }
  .standard-plate { padding-top: 18px; color: #ffc989; font-size: 11px; }
  .base-body-hero .base-body-idcard .bunny-idcard__name, .base-body-hero .base-body-idcard .bunny-idcard__role { margin: 0; }
  .base-body-idcard .bunny-idcard__role { padding: 0 18px 16px; font-size: 14px; }
  .base-body-idcard .bunny-facts, .base-body-idcard .bunny-status {
    --bunny-ink-2: #485666;
    --bunny-rule: #0e223924;
    --bunny-rule-strong: #0e22394d;
    color: var(--bunny-ink);
    display: block;
    grid-area: auto;
    background: var(--bunny-paper);
    padding-inline: 18px;
  }
}
</style>
