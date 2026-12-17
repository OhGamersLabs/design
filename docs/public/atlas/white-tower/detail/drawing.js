import {
  ink,
  dim,
  red,
  gold,
  jade,
  paper,
  light,
  dark,
  rect,
  path,
  dot,
  poly,
  line,
  g,
  fade,
  repeat,
} from './ink.js'

// The standing reference extends exactly from its crown to its soles. The hand,
// when present, is posed in the drawing by the separately dimensioned reach line.
export function human(x, y, h, color = ink, mirror = false, working = false) {
  return `<g transform="translate(${x} ${y - h}) scale(${((mirror ? -1 : 1) * h) / 170} ${h / 170})" fill="${color}">
    <path d="M-8 10Q-7 -1 2 0Q11 0 10 12L13 16L10 17L9 22L3 23L4 28L12 34L15 47L10 67L13 86L16 100L10 128L12 163L20 167L20 170H6L3 136L-1 109L-8 129L-16 163L-10 167L-10 170H-24L-18 127L-12 89L-10 70L-16 46L-13 34L-5 29L-5 22L-9 16Z"/>
    <path d="M-11 33Q-18 38 -19 61L-21 82L-19 93L-15 93L-13 82L-10 59L-3 40Z${working ? '' : 'M8 33L17 41L18 59L24 79L21 91L17 90L17 82L10 62Z'}"/>
    <path d="M-5 26L7 32M-12 84L12 80M-13 37L-8 65" fill="none" stroke="${paper}" stroke-width="2" opacity=".55"/>
  </g>`
}
export function tree(x, y, h, shade = '#6e9272', seed = 1) {
  const crown = repeat(12, (i) => {
    const a = i * 2.4 + seed,
      b = i % 4
    const cx = Math.cos(a) * (14 + b * 3),
      cy = -61 + Math.sin(a) * (16 + b * 3)
    return (
      dot(
        cx,
        cy,
        14 + (i % 5),
        i % 4 === 0 ? '#a2aa73' : i % 4 === 1 ? '#688679' : shade,
        '#476c5e',
        0.65,
      ) + path('M' + (cx - 8) + ' ' + (cy - 3) + 'q3 -7 11 -6', '#c5c989', 1.6)
    )
  })
  return `<g transform="translate(${x} ${y}) scale(${h / 100})">${crown}
    ${path('M-4 0L-2 -30L-14 -54L0 -36L4 -70L3 -41L25 -67L4 -34L3 -20L5 0Z', ink, 1, '#655941')}
    ${path('M-1 -2V-23L-9 -40', '#e3c183', 1.4)}</g>`
}
export function mountain(x, y, w, h) {
  let a = rect(x, y, w, h, 'url(#sky)')
  a += dot(x + w * 0.77, y + h * 0.28, h * 0.18, '#f6db9b')
  for (let j = 0; j < 3; j++) {
    const row = Array.from({ length: 110 }, (_, i) => {
      const u = i / 109
      return [
        x + u * w,
        y +
          h *
            (0.4 +
              j * 0.195 +
              0.15 * Math.sin(j + u * 8) +
              0.06 * Math.sin(22 * u + j * 4) +
              0.013 * Math.cos(i * 1.2 + j) +
              0.009 * Math.sin(i * 5.1)),
      ]
    })
    a += poly([...row, [x + w, y + h], [x, y + h]], ['#c6d5ca', '#afc5b8', '#89aa9f'][j], 'none', 0)
    a += fade(0.42, poly(row, 'none', light, 2, false))
  }
  return (
    a +
    repeat(5, (i) =>
      g(
        x + w * 0.81 + 19 * i,
        y + h * 0.16 + Math.sin(i) * 9,
        path('M-7 0 Q-3 -1 0 4 Q2 -2 8 -2', dim, 1.5),
      ),
    )
  )
}

export function rail(x, y, w, h, c = ink) {
  const count = Math.max(2, Math.ceil(w / Math.max(4, h * 0.7)))
  return (
    line(x, y - h, x + w, y - h, c, 1.8) +
    line(x, y - h * 0.7, x + w, y - h * 0.7, c, 1) +
    repeat(count + 1, (i) => line(x + (w / count) * i, y, x + (w / count) * i, y - h, c, 1.05))
  )
}

export function lantern(x, y, r, on = true) {
  return (
    line(x, y - r * 2.3, x, y + r * 2.2, red, 1.9) +
    rect(x - r, y - r * 1.3, r * 2, r * 2.6, on ? '#f6b753' : '#d88858', '#894733', 1, r * 0.91) +
    repeat(4, (i) =>
      line(
        x - r * 0.85,
        y + (i - 1.5) * r * 0.53,
        x + r * 0.85,
        y + (i - 1.5) * r * 0.53,
        '#b56739',
        0.7,
      ),
    ) +
    rect(x - r * 0.55, y - r * 1.44, r * 1.1, r * 0.38, ink) +
    rect(x - r * 0.55, y + r * 1.08, r * 1.1, r * 0.38, ink)
  )
}
export function gear(x, y, r, angle = 0, teeth = 14) {
  return g(
    x,
    y,
    repeat(teeth, (i) =>
      g(0, 0, rect(-r * 0.105, -r * 1.06, r * 0.21, r * 0.23, gold, ink, 1.2), (i * 360) / teeth),
    ) +
      dot(0, 0, 0.91 * r, 'url(#gold)', ink, 1.9) +
      dot(0, 0, r * 0.72, ink, ink) +
      repeat(6, (i) => g(0, 0, rect(-r * 0.06, -r * 0.78, r * 0.12, r * 0.76, 'url(#gold)'), 60 * i)) +
      dot(0, 0, r * 0.28, 'url(#gold)', light, 1.7) +
      dot(0, 0, r * 0.12, ink),
    angle,
  )
}
export function bell(x, y, r, c = 'url(#gold)') {
  return g(
    x,
    y,
    `<g transform="scale(${r / 26})">` +
      dot(0, 27, 6, ink) +
      path('M-24 25Q-15 17 -15 0C-15 -24 15 -24 15 0Q15 17 24 25Z', ink, 2, c) +
      rect(-25, 21, 50, 6, c, ink, 2, 2) +
      dot(0, -20, 4, gold, ink, 1.5) +
      line(-14, 5, 14, 5, ink, 2) +
      '</g>',
  )
}
export function arch(x, y, w, h, c = ink, fill = '#345a5a', sw = 1.3) {
  const a = Math.min(h * 0.48, w * 0.5)
  return path(`M${x} ${y}v${a - h}q0 ${-a} ${w / 2} ${-a}t${w / 2} ${a}V${y}Z`, c, sw, fill)
}
