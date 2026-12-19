<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { useCharacter } from '../use-character'
import type { HeroTab } from '../character-site-types'
import AssetImage from './AssetImage.vue'

const data = useCharacter()
const active = ref<HeroTab['key'] | undefined>(data.value.home.tabs[0]?.key)
const instanceId = useId()
const activeTab = computed(() => data.value.home.tabs.find(tab => tab.key === active.value))
watch(() => data.value.id, () => { active.value = data.value.home.tabs[0]?.key })

function onTabKeydown(event: KeyboardEvent, index: number) {
  const count = data.value.home.tabs.length
  if (!count) return
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % count
  else if (event.key === 'ArrowLeft') next = (index + count - 1) % count
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = count - 1
  else return
  const tab = data.value.home.tabs[next]
  if (!tab) return
  event.preventDefault()
  active.value = tab.key
  document.getElementById(`${instanceId}-tab-${tab.key}`)?.focus()
}
</script>

<template>
  <div data-hero class="bunny-hero">
    <div class="bunny-hero__viewer">
      <div class="bunny-hero__stage">
        <div
          v-for="tab in data.home.tabs"
          :id="`${instanceId}-panel-${tab.key}`"
          :key="tab.key"
          class="bunny-hero__panel"
          :class="`bunny-hero__panel--${tab.key}`"
          :style="tab.key === 'three' ? { '--view-count': tab.assets.length } : undefined"
          :data-hero-panel="tab.key"
          role="tabpanel"
          :aria-labelledby="`${instanceId}-tab-${tab.key}`"
          :hidden="active !== tab.key"
          tabindex="0"
        >
          <AssetImage
            v-for="assetId in tab.assets"
            :id="assetId"
            :key="assetId"
            :group="tab.assets.length > 1 ? `hero-${tab.key}` : undefined"
          />
        </div>
      </div>
      <div class="bunny-hero__tabbar">
        <div class="bunny-hero__tabs" role="tablist" aria-label="角色图">
          <button
            v-for="(tab, index) in data.home.tabs"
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
        <a v-if="data.home.chapters.some(chapter => chapter.id === 'live2d')" class="bunny-hero__motion" href="#live2d">
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path fill="currentColor" d="M2 1v10l9-5z"/></svg>
          Live2D
        </a>
        <p class="bunny-hero__view-caption" aria-live="polite">{{ activeTab?.caption }}</p>
      </div>
    </div>
    <aside class="bunny-idcard" :aria-labelledby="`${instanceId}-name`">
      <p :id="`${instanceId}-name`" class="bunny-idcard__name">{{ data.name }}</p>
      <p class="bunny-idcard__role">{{ data.role }} <span>职业定位</span></p>
      <dl class="bunny-facts">
        <div v-for="fact in data.home.facts" :key="fact.term">
          <dt>{{ fact.term }}</dt>
          <dd>{{ fact.value }}<small v-if="fact.note">{{ fact.note }}</small></dd>
        </div>
      </dl>
      <div class="bunny-chips">
        <ul aria-label="识别色">
          <li v-for="chip in data.home.chips" :key="chip.swatch ?? chip.color">
            <span :class="[chip.swatch ? `bunny-chips__swatch--${chip.swatch}` : undefined, 'bunny-chips__swatch']" v-bind="chip.color ? { style: { backgroundColor: chip.color } } : {}" aria-hidden="true"></span>
            <b>{{ chip.name }}</b>{{ chip.use }}
          </li>
        </ul>
        <p>{{ data.home.chipNote }}</p>
      </div>
      <dl class="bunny-status">

        <div><dt>状态</dt><dd data-hero-status>{{ data.home.status }}</dd></div>
        <div><dt>最近更新</dt><dd><time :datetime="data.home.updated">{{ data.home.updated }}</time></dd></div>
      </dl>
    </aside>
  </div>
</template>
