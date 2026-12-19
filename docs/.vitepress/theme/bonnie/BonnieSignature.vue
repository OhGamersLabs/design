<template>
  <svg class="signature" viewBox="0 0 394 99">
    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
      <!-- Bonnie -->
      <path pathLength="1" stroke-width="3.8" d="M11 49C-3 24 74-3 79 17Q83 32 38 44C102 25 73 82 8 82M55 15Q40 32 18 77" />
      <path pathLength="1" stroke-width="3" d="M94 45C86 39 65 72 79 72 91 72 105 44 94 46 85 51 99 66 116 44L100 70Q136 31 129 49C116 78 127 70 148 42L132 67Q166 29 160 46C146 73 160 67 176 42 155 78 182 59 194 44 214 20 172 48 183 59Q192 67 216 42M181 32l4-5" />
      <!-- Flynn -->
      <path transform="translate(14)" pathLength="1" stroke-width="3.6" d="M211 32Q202 16 290 7M255 13Q236 37 215 78M214 49Q230 41 264 39" />
      <path pathLength="1" transform="translate(14)" stroke-width="3" d="M242 56C274 33 294-6 271 18 258 32 231 87 285 32 262 75 297 45 302 29 290 54 262 104 253 89 248 79 297 54 326 26L311 53Q348 12 343 30C331 58 343 53 359 25L345 50Q374 16 370 30Q359 53 376 42" />
    </g>
    <path d="M35 97Q109 70 213 68 126 75 42 98Z" fill="currentColor" />
  </svg>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .signature g path {
    stroke-dasharray: 1;
    animation: sign .34s ease-out backwards;
  }
  .signature g path:nth-child(2) { animation-delay: .25s; }
  .signature g path:nth-child(3) { animation-delay: .56s; }
  .signature g path:nth-child(4) { animation-delay: .77s; }
  .signature > path { animation: underline .26s 1s ease-out backwards; }
}
@keyframes sign { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes underline { from { transform: scaleX(0); } }
</style>
