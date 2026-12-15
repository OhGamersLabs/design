<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { chartAnchor, observations, systemAnchor, systemForHash } from './observations.mjs'
import graveyard from './graveyard.svg'
import iceWorld from './ice-world.svg'

const props = defineProps<{ source: { path: string; width: number; height: number } }>()
const original = computed(() => withBase(props.source.path))
const dialog = ref<HTMLDialogElement>()
const fallback = ref<HTMLInputElement>()
const active = ref(observations[0])
const focusIndex = ref(0)
const feature = computed(() => active.value.features[focusIndex.value])
const detail = ref(false)
const copy = ref<'idle' | 'copied' | 'manual'>('idle')
const link = ref('')

const viewport = computed(() => detail.value
  ? active.value.crop.join(' ')
  : `0 0 ${props.source.width} ${props.source.height}`)

function highlight(index: number) {
  focusIndex.value = index
  detail.value = true
}

async function readHash() {
  const selected = systemForHash(location.hash)
  if (!selected) {
    dialog.value?.close()
    return
  }
  active.value = selected
  focusIndex.value = 0
  detail.value = false
  copy.value = 'idle'
  link.value = location.href
  await nextTick()
  const panel = dialog.value
  if (!panel || !systemForHash(location.hash)) return
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  panel.querySelector<HTMLButtonElement>('.observation-switch [aria-pressed="true"]')?.focus({ preventScroll: true })
}

// VitePress sends hashchange on initial entry via the two ordinary links.
// Switching sheets replaces only this history entry, so Back still exits.
function switchTo(code: string) {
  const target = observations.find(item => item.code === code)
  if (!target || target.code === active.value.code) return
  history.replaceState(history.state, '', '#' + systemAnchor(target))
  readHash()
}
function step(delta: number) {
  const index = observations.findIndex(item => item.code === active.value.code)
  switchTo(observations[(index + delta + observations.length) % observations.length].code)
}
function switchWithArrows(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLInputElement) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  step(event.key === 'ArrowLeft' ? -1 : 1)
}
function returnToChart() {
  history.replaceState(history.state, '', '#' + chartAnchor)
  dialog.value?.close()
  const chart = document.getElementById(chartAnchor)
  chart?.focus({ preventScroll: true })
  chart?.scrollIntoView({ block: 'start' })
}

async function copyLink() {
  const href = link.value
  try {
    await navigator.clipboard.writeText(href)
    if (link.value === href) copy.value = 'copied'
  } catch {
    if (link.value !== href) return
    copy.value = 'manual'
    await nextTick()
    fallback.value?.focus()
    fallback.value?.select()
  }
}
onMounted(() => {
  readHash()
  window.addEventListener('hashchange', readHash)
})
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', readHash)
  dialog.value?.close()
})
</script>

<template>
  <section id="starport-observations" class="observations" aria-label="星图 02 观测分图">
    <div class="observation-index">
      <span>纷争圈 · 观测分图</span>
      <div>
        <a v-for="system in observations" :id="systemAnchor(system)" :key="system.code"
           :href="'#' + systemAnchor(system)" aria-haspopup="dialog">
          <svg :viewBox="system.crop.join(' ')" width="102" height="68" aria-hidden="true">
            <image :href="original" :width="source.width" :height="source.height" />
          </svg>
          <span><small>星系 {{ system.code }}</small><strong>{{ system.name }}</strong></span>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" />
          </svg>
        </a>
      </div>
    </div>

    <dialog ref="dialog" class="observation-sheet" aria-labelledby="observation-heading"
            @cancel.prevent="returnToChart" @click.self="returnToChart" @keydown="switchWithArrows">
      <template v-if="link">
        <header class="observation-tools">
          <button type="button" aria-label="返回星图 02 母域总图" @click="returnToChart">
            <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H4m7-7-7 7 7 7" /></svg>
            母域总图
          </button>
          <div class="observation-switch" role="group" aria-label="切换观测分图，可使用左右键">
            <button v-for="system in observations" :key="system.code" type="button"
                    :aria-pressed="active.code === system.code" @click="switchTo(system.code)">
              <span>{{ system.code }}</span>{{ system.name }}
            </button>
          </div>
          <button type="button" aria-live="polite" @click="copyLink">
            <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="m10 14 4-4m-3-4 2-2a5 5 0 0 1 7 7l-3 3m-4 4-2 2a5 5 0 0 1-7-7l3-3" /></svg>
            {{ copy === 'copied' ? '已复制' : '复制链接' }}
          </button>
        </header>
        <label v-if="copy === 'manual'" class="observation-link">选中后复制分图链接
          <input ref="fallback" :value="link" readonly @click="fallback?.select()" />
        </label>

        <div class="observation-body" :class="{ ice: active.code === '05' }">
          <section class="observation-stage">
            <div class="observation-title">
              <div>
                <small>纷争圈 &nbsp; / &nbsp; 星系 {{ active.code }}</small>
                <h3 id="observation-heading">{{ active.name }}</h3>
              </div>
              <span>距白塔约 <b>{{ active.lightYears }}</b> 光年</span>
            </div>
            <div class="observation-figure">
              <img :src="active.code === '03' ? graveyard : iceWorld" :alt="active.description" width="760" height="460" />
              <button v-for="(part, index) in active.features" :key="part.label"
                      type="button" :aria-label="'对照原图 · ' + part.label" :aria-pressed="focusIndex === index"
                      :style="{ left: part.point[0] / 7.6 + '%', top: part.point[1] / 4.6 + '%' }"
                      @click="highlight(index)"><span>{{ 'ABC'[index] }}</span></button>
            </div>
            <div class="observation-notes">
              <span>局部示意 · 不按比例</span>
              <span>据星图 02 图标绘制</span>
            </div>
          </section>

          <aside class="observation-key" aria-label="对照母域总图">
            <figure>
              <figcaption>
                <strong>星图 02 · {{ detail ? '原图局部' : '总图定位' }}</strong>
                <button type="button" @click="detail = !detail">
                  {{ detail ? '查看总图' : '放大局部' }}
                  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="10" cy="10" r="7.5" /><path d="m16 16 6 6M6 10h8" /><path v-if="!detail" d="M10 6v8" />
                  </svg>
                </button>
              </figcaption>
              <svg class="observation-source" :viewBox="viewport" role="img"
                   :aria-label="active.name + (detail ? '的总图原像，标出' + feature.label : '在星图 02 中的位置')">
                <image :href="original" :width="source.width" :height="source.height" />
                <g v-if="detail" :transform="`translate(${feature.source.join(' ')})`" fill="none">
                  <circle r="16" stroke="#fffcf0" stroke-width="2.7" />
                  <circle r="16" stroke="#9b3d22" stroke-width="1.5" />
                </g>
                <g v-else :transform="`translate(${active.crop[0] + 120} ${active.crop[1] + 80})`" fill="none">
                  <circle r="108" stroke="#fffcf0" stroke-width="22" />
                  <circle r="108" stroke="#ae3d22" stroke-width="11" />
                  <path d="M-143 0h61m168 0h57M0-143v60M0 82v61" stroke="#ae3d22" stroke-width="10" />
                </g>
              </svg>
            </figure>
            <section class="observation-details" aria-label="图示索引">
              <div>
                <button v-for="(part, index) in active.features" :key="part.label" type="button"
                        :aria-pressed="focusIndex === index" @click="highlight(index)">
                  <span>{{ 'ABC'[index] }}</span>{{ part.label }}
                </button>
              </div>
              <p aria-live="polite">{{ feature.text }}</p>
            </section>
            <div class="observation-route">
              <strong>商探航路</strong>
              <ol>
                <li>白塔母星</li><li>碎环矿带</li><li>{{ active.name }}</li>
              </ol>
              <small>定位依据《星图 02》第三版，距离见《白塔轨道星港》的外轨邻接资料。</small>
            </div>
          </aside>
        </div>
      </template>
    </dialog>
  </section>
</template>

<style scoped src="./observations.css"></style>
