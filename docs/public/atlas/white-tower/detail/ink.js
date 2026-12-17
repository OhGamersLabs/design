import { round } from './geometry.js'

// A3 at four drawing units per printed millimetre. Dimensions are kept in SI
// until projected into a figure. SVGs contain no external assets or scripts.
export const ink = '#163d40',
  dim = '#55706b',
  jade = '#167761',
  red = '#b85033',
  gold = '#b98338',
  paper = '#f8f4e9',
  light = '#fffdf4',
  sea = '#408698',
  dark = '#143337',
  faint = '#c9cbbc'
export const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c],
  )
export const n = (x) => Number(x.toFixed(2))
export const fmt = (v, p = 2) => Number(v.toFixed(p)).toString()
export const alt = (v) => (v >= 0 ? '+' : '') + fmt(v, 3)
export const pair = (a) => a.map(n).join(',')
export const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('')
export const g = (x, y, content, angle = 0) =>
  `<g transform="translate(${pair([x, y])}) rotate(${n(angle)})">${content}</g>`
export const rect = (x, y, w, h, color = 'none', stroke = 'none', width = 1, r = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${color}" stroke="${stroke}" stroke-width="${n(width)}"/>`
export const path = (d, stroke = ink, width = 1.6, fill = 'none', dash = '') =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${n(width)}" fill="${fill}"${dash ? ' stroke-dasharray="' + dash + '"' : ''}/>`
export const line = (x, y, a, b, c = ink, w = 1.4, dash = '') =>
  path('M' + pair([x, y]) + 'L' + pair([a, b]), c, w, 'none', dash)
export const poly = (points, fill = 'none', stroke = ink, w = 1.5, close = true, dash = '') =>
  path('M' + points.map(pair).join('L') + (close ? 'Z' : ''), stroke, w, fill, dash)
export const dot = (x, y, r, fill = ink, stroke = 'none', sw = 1) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
export const label = (
  x,
  y,
  text,
  size = 19,
  color = ink,
  weight = 500,
  anchor = 'start',
  type = 'sans',
) =>
  `<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" class="${type}" font-size="${size}" fill="${color}" font-weight="${weight}">${esc(text)}</text>`
export const mid = (x, y, t, size, c, w, type) => label(x, y, t, size, c, w, 'middle', type)
export const right = (x, y, t, size, c, w, type) => label(x, y, t, size, c, w, 'end', type)
export function words(x, y, str, cols = 21, size = 18, color = ink, dy = size * 1.55) {
  const rows = []
  let row = '',
    len = 0
  for (const c of str) {
    const advance = c.charCodeAt(0) > 255 ? 1 : 0.58
    if (len + advance > cols && !/[。？！、，）〕]/.test(c)) {
      rows.push(row)
      row = ''
      len = 0
    }
    row += c
    len += advance
  }
  if (row) rows.push(row)
  return rows.map((t, i) => label(x, y + i * dy, t, size, color)).join('')
}
export const fade = (alpha, inner) => `<g opacity="${alpha}">${inner}</g>`
export function clip(id, x, y, w, h, body) {
  return `<defs><clipPath id="${id}">${rect(x, y, w, h, 'white')}</clipPath></defs><g clip-path="url(#${id})">${body}</g>`
}
export function arrow(x, y, u, v, color = red, width = 3, size = 11) {
  const a = Math.atan2(v - y, u - x),
    xx = Math.cos(a) * size,
    yy = Math.sin(a) * size
  return (
    line(x, y, u - xx * 0.55, v - yy * 0.55, color, width) +
    poly(
      [
        [u, v],
        [u - xx - yy * 0.38, v - yy + xx * 0.38],
        [u - xx + yy * 0.38, v - yy - xx * 0.38],
      ],
      color,
      color,
      1,
    )
  )
}
export function dimLine(x1, x2, y, t, color = red) {
  const cx = (x1 + x2) / 2
  return (
    line(x1, y, x2, y, color, 1.25) +
    [x1, x2]
      .map((x) => line(x, y - 7, x, y + 7, color) + line(x - 4, y + 4, x + 4, y - 4, color, 2))
      .join('') +
    mid(cx, y - 9, t, 17, color, 600)
  )
}
export const vertical = (x, top, bottom, t, color) =>
  g(x, bottom, dimLine(0, bottom - top, 0, t, color), -90)
export function index(x, y, name, c = red) {
  return dot(x, y, 14, c, paper, 1.8) + mid(x, y + 5, name, 15, light, 700)
}
export function block(x, y, w, key, title, note = '') {
  return (
    line(x, y, x + w, y, ink, 1.6) +
    label(x, y + 32, key, 18, red, 700, 'start', 'mono') +
    label(x + 48, y + 32, title, 22, ink, 650) +
    right(x + w, y + 31, note, 16, dim, 500)
  )
}
export function legend(x, y, items) {
  return items
    .map(([color, name]) => {
      const out = rect(x, y - 12, 13, 13, color) + label(x + 22, y, name, 16, dim)
      x += name.length * 16 + 55
      return out
    })
    .join('')
}

export function viewport(x, y, w, h, bounds, max = Infinity) {
  const xs = bounds.map((p) => p[0]),
    ys = bounds.map((p) => p[1])
  const [u, v] = [Math.min(...xs), Math.min(...ys)]
  const du = Math.max(...xs) - u,
    dv = Math.max(...ys) - v
  const px = Math.min(w / (du || 0.01), h / (dv || 0.01), max)
  const X = (a) => x + w / 2 + (a - u - du / 2) * px,
    Y = (b) => y + h / 2 + (b - v - dv / 2) * px
  return { px, X, Y, p: ([a, b]) => [X(a), Y(b)], ratio: fmt(4000 / px, 1) }
}
export function ruler(x, y, px, available = 160) {
  const meters =
    [0.05, 0.1, 0.25, 0.5, 1, 2, 3, 5, 10, 20, 25, 50, 100, 200, 500]
      .filter((d) => d * px <= available)
      .at(-1) || 0.01
  const w = px * meters
  return (
    rect(x, y, w, 6, paper, ink) +
    rect(x, y, w / 2, 6, ink) +
    label(x, y - 7, '0', 14, dim) +
    right(x + w, y - 7, meters + ' m', 14, dim)
  )
}
export function north(x, y) {
  return (
    mid(x, y - 21, 'N', 16, ink, 650) +
    poly(
      [
        [x - 9, y + 15],
        [x, y - 14],
        [x + 9, y + 15],
        [x, y + 10],
      ],
      ink,
    ) +
    poly(
      [
        [x, y + 9],
        [x, y - 11],
        [x + 7, y + 12],
      ],
      paper,
    )
  )
}

const pattern = (name, w, h, content) =>
  `<pattern id="${name}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${content}</pattern>`
const defs = `<defs>
  <style>.sans{font-family:"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif}.serif{font-family:"Songti SC","Noto Serif CJK SC",serif}.mono{font-family:"SFMono-Regular",Consolas,monospace}</style>
  ${pattern('grid', 32, 32, path('M32 0H0V32', '#e7e5d9', 1))}
  ${pattern('cut', 9, 9, rect(0, 0, 9, 9, '#f0d4bd') + path('M0 9L9 0', '#bf6947', 1.2))}
  ${pattern('stone', 24, 12, rect(0, 0, 24, 12, '#b8bbaa') + path('M0 0H24M0 6H24M7 0V6M18 6V12', '#808d82', 0.8))}
  ${pattern('rock', 48, 24, rect(0, 0, 48, 24, '#d1c9b4') + path('M0 4L13 2L34 7L48 4M0 18L12 17L23 12L48 18M13 2L12 17M34 7L31 14M23 12L22 4', '#a9a18e', 1))}
  ${pattern('glass', 14, 14, rect(0, 0, 14, 14, '#75aaa3') + path('M0 13L13 0M8 14L14 8', '#a6c8b9', 2))}
  ${pattern('deck', 14, 12, rect(0, 0, 14, 12, '#e3c994') + path('M0 0V12M7 0V12', '#ad8458', 1))}
  ${pattern('joint', 9, 9, rect(0, 0, 9, 9, '#e6ecdf') + path('M0 0L9 9', '#71998a', 1.3))}
  ${pattern('nets', 18, 22, path('M9 0L0 11L9 22L18 11Z', '#746347', 1.3))}
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#d6e6df"/><stop offset="1" stop-color="#f6efdc"/></linearGradient>
  <linearGradient id="gold" x2=".5" y2="1"><stop stop-color="#a16b39"/><stop offset=".42" stop-color="#f5d39a"/><stop offset="1" stop-color="#b97b45"/></linearGradient>
</defs>`
export function sheet(m, id, title, subtitle, body, foot) {
  const name = m.key.toUpperCase() + '  /  ' + id
  return `<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 1680 1188" role="img" aria-label="${esc(m.title + ' · ' + title)}" stroke-linejoin="round" stroke-linecap="round">
  <title>${esc(m.title + ' · ' + title)}</title>${defs}
  ${rect(0, 0, 1680, 1188, paper)}
  ${rect(0, 0, 1680, 12, ink)}
  ${label(54, 61, '白 塔 山 城　　/　　' + m.group + '　　/　　' + m.role, 19, dim, 550)}
  ${label(54, 126, m.title + '　·　' + title, 46, ink, 700, 'start', 'serif')}
  ${right(1626, 75, name, 30, red, 600, 'mono')}
  ${right(1626, 123, subtitle, 20, dim)}
  ${body}
  ${line(54, 1101, 1626, 1101, ink, 2)}
  ${label(54, 1141, 'WT　 ／　 原图 ' + m.sheet, 18, ink, 650)}
  ${label(286, 1141, foot, 17, dim)}
  ${right(1626, 1141, 'A3　 ／　 游戏空间设计', 17, ink, 650)}
  </svg>`
}
