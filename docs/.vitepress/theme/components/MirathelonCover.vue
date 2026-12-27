<template>
  <header class="mira-cover">
    <svg viewBox="0 0 720 310" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="mira-halo">
          <stop stop-color="#ffe4a6" stop-opacity=".8" />
          <stop offset=".12" stop-color="#f8ab69" stop-opacity=".36" />
          <stop offset="1" stop-color="#753b24" stop-opacity="0" />
        </radialGradient>
      </defs>
      <g fill="#f7e3bf">
        <circle v-for="n in 90" :key="n" :cx="(n * 347) % 720" :cy="(n * n * 37 + 19 * n) % 311"
          :r="n % 11 === 0 ? 1 : .55" :opacity=".22 + (n % 6) * .1" />
      </g>
      <g transform="translate(534 144) rotate(-31)">
        <circle r="148" fill="url(#mira-halo)" />
        <g v-for="i in 12" :key="i" :transform="'rotate(' + (i - 4) * 4 + ')'">
          <ellipse :rx="38 + i * 19" :ry="12 + i * 6" fill="none" stroke="#f4ca86"
            :opacity="i % 3 === 0 ? .68 : .35" stroke-width=".7" />
          <circle :cx="(i % 2 ? -1 : 1) * (38 + i * 19)" cy="0" :r="i % 3 === 0 ? 2.4 : 1.45" fill="#ffe3ac" />
        </g>
        <path d="M-92 0L-5 -2L0 -34L4 -2L92 0L5 2L0 34L-4 2Z" fill="#ffdb98" />
        <circle r="6" fill="#fffbee" />
      </g>
    </svg>
    <div class="mira-titling">
      <span>零点之下　／　银河卷</span>
      <h1>弥拉瑟隆</h1>
      <span lang="en">Mirathelon</span>
    </div>
  </header>
</template>

<style scoped>
.mira-cover {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: radial-gradient(ellipse at 82% 94%, #304650, transparent 72%), #101d27;
  color: #fff9eb;
}
.mira-cover svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
.mira-titling {
  background: linear-gradient(90deg, #101d27de, transparent 65%);
  padding: clamp(26px, 7%, 54px);
}
.mira-titling span { font-size: 13px; color: #edcca0; letter-spacing: .12em; }
.mira-titling h1 { font: 600 clamp(36px, 6vw, 60px)/1.4 var(--artbook-serif); margin: 36px 0 0; letter-spacing: .1em; }
.mira-titling [lang] { font: 20px/1.4 var(--artbook-display-en); letter-spacing: .19em; }
@media (max-width: 600px) {
  .mira-titling { background: linear-gradient(90deg, #101d27fa, #101d278a 56%, transparent); }
  .mira-cover svg { width: 84%; left: auto; right: -13%; }
}
</style>

<style>
.mirathelon .vp-doc :is(h2, h3) {
  font-family: var(--artbook-serif);
  scroll-margin-top: calc(var(--vp-nav-height) + 60px);
}
.mirathelon .vp-doc h2 { margin-top: 4em; padding-top: 1.4em; font-size: clamp(22px, 3vw, 28px); }
.mirathelon .vp-doc h3 { margin: 2.35em 0 .85em; color: #774522; font-size: 21px; line-height: 1.5; }
.mirathelon .vp-doc p, .mirathelon .vp-doc li { line-height: 2; }
.mirathelon .vp-doc blockquote { margin: 1.6em 0; border-color: var(--artbook-brass); }
.mirathelon .vp-doc blockquote p { font: 600 19px/1.9 var(--artbook-serif); color: var(--bunny-ink); }
.mirathelon .vp-doc table { width: 100%; display: table; }
.mirathelon .vp-doc :is(th, td):first-child { white-space: nowrap; }
.mirathelon .mira-index p {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: .25em 1em;
  margin: 0;
  border-bottom: 1px solid var(--bunny-rule);
}
.mirathelon .mira-index a { padding: .65em 0; color: #794523; font-size: 14px; text-decoration: none; }
.mirathelon .mira-index a:hover { text-decoration: underline; }
.mirathelon .mira-index + h2 { margin-top: 0; border: 0; }
@media (max-width: 420px) {
  .mirathelon .mira-index p { gap: .25em .5em; }
  .mirathelon .mira-index a { font-size: 13px; }
}
</style>
