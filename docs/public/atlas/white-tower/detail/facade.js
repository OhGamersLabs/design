import {
  ink,
  jade,
  dim,
  red,
  gold,
  paper,
  light,
  dark,
  rect,
  dot,
  path,
  poly,
  line,
  fade,
  repeat,
  clip,
  g,
  mid,
  label,
  right,
  dimLine,
  vertical,
  ruler,
  words,
  fmt,
  block,
  sheet,
} from './ink.js'
import { arch, rail, human, gear, mountain, tree, lantern } from './drawing.js'
import { clamp } from './geometry.js'

function cornice(w, y, t, color, lip) {
  return (
    rect(-lip, y, w + 2 * lip, t, color, ink, 1.4) +
    line(-lip, y + t * 0.38, w + lip, y + t * 0.38, light, 0.85) +
    rect(-lip * 0.56, y + t, w + 1.12 * lip, Math.max(1, t * 0.48), ink)
  )
}
function canopy(m, w, r, px, face) {
  const { tint, body } = m.family,
    c = m.roof,
    lip = m.family.eave * px
  let a = ''
  const count = Math.max(2, Math.round(w / (m.family.bay * px)))
  const tiles = (x, y, span, h) =>
    repeat(Math.min(80, Math.max(3, Math.floor(span / 7))), (i) =>
      line(x + i * 7, y, x + i * 7, y + h, ink, 0.75),
    )
  const ridged = (x, u, h) =>
    poly(
      [
        [x, r],
        [x + u * 0.5, r - h],
        [x + u, r],
      ],
      body,
      ink,
      2.2,
    ) +
    line(x, r, x + u, r, ink, 2) +
    line(x + u * 0.5, r - h, x + u * 0.5, r, ink, 1) +
    line(x + u * 0.14, r, x + u * 0.5, r - h * 0.6, ink) +
    line(x + u * 0.86, r, x + u * 0.5, r - h * 0.6, ink)
  const top = (x, y, u, h) =>
    poly(
      [
        [x - lip, y + h],
        [x + u * 0.12, y],
        [x + u * 0.88, y],
        [x + u + lip, y + h],
      ],
      tint,
      ink,
      1.8,
    ) +
    repeat(Math.max(4, Math.round(u / 9)), (i) => {
      const f = (i + 0.5) / Math.max(4, Math.round(u / 9))
      return line(x + u * (0.12 + 0.76 * f), y, x - lip + (u + lip * 2) * f, y + h, ink, 0.76)
    }) +
    line(x + u * 0.12, y, x + u * 0.88, y, gold, 2.3)
  if (c === 'saw') {
    const n = Math.max(3, Math.round(count / 2)),
      u = w / n
    a += repeat(
      n,
      (i) =>
        poly(
          [
            [u * i, r],
            [u * (i + 0.28), 0],
            [u * (i + 1), r],
          ],
          tint,
          ink,
          1.8,
        ) +
        poly(
          [
            [u * i, r],
            [u * (i + 0.28), 0],
            [u * (i + 0.28), r],
          ],
          'url(#glass)',
          ink,
          1.5,
        ) +
        line(u * (i + 0.28), 1, u * (i + 1), r, light, 1.6),
    )
  } else if (c === 'dome') {
    const u = Math.min(w * 0.33, r * 1.48),
      x = face === 2 ? w * 0.42 : w * 0.58
    a += top(0, r * 0.63, w, r * 0.37) + rect(x - u, r * 0.62, u * 2, r * 0.38, 'url(#glass)', ink, 1.8)
    a += path(`M${x - u} ${0.68 * r}a${u} ${r * 0.67} 0 0 1 ${2 * u} 0Z`, ink, 2, tint)
    for (let i = -4; i < 5; i++)
      a += path(
        `M${x} 1 Q${x + u * 0.25 * i} 2 ${x + u * 0.22 * i} ${r * 0.68}`,
        i === 0 ? gold : ink,
        1.4,
      )
    a += rect(x - u * 1.02, r * 0.66, u * 2.04, 3.5, gold, ink) + line(x, 1, x, r * 0.65, light, 1.5)
  } else if (c === 'sail' || c === 'harbour' || c === 'net') {
    a += top(0, r * 0.55, w, r * 0.45)
    const n = Math.max(2, Math.min(7, Math.round(count / 2))),
      u = w / n
    a += repeat(n, (i) =>
      g(
        u * i,
        0,
        line(0, 0, 0, r, ink, 2.5) +
          line(0, 0, u, r, ink, 1) +
          path(
            `M0 1 Q${u * 0.46} ${r * 0.84} ${u} ${r * 0.49}L${u} ${r}H0Z`,
            ink,
            1.65,
            i % 2 ? tint : light,
          ) +
          line(2, 4, u * 0.83, r * 0.98, gold, 1.4),
      ),
    )
  } else if (c === 'gate' || c === 'rib' || c === 'step' || m.market || m.rib) {
    a += rect(0, r * 0.56, w, r * 0.44, body, ink)
    if (c === 'gate')
      a += repeat(Math.max(3, count), (i) =>
        rect((i * w) / count, r * 0.2, (w / count) * 0.52, r * 0.36, body, ink, 1.5),
      )
    else if (m.market) a += rail(0, r * 0.58, w, Math.min(px * 1.1, r * 0.58))
    else if (c === 'step')
      a += repeat(4, (i) => rect((i * w) / 4, r * 0.12 * i, w / 4, r * (0.6 - i * 0.12), tint, ink))
    else
      a += repeat(count, (i) =>
        poly(
          [
            [(i * w) / count, r * 0.58],
            [((i + 0.25) * w) / count, 0],
            [((i + 0.42) * w) / count, 0],
            [((i + 0.7) * w) / count, r * 0.58],
          ],
          body,
          ink,
        ),
      )
  } else if (c === 'winch' || c === 'barn' || c === 'mill' || c === 'salt' || c === 'beacon') {
    const n = c === 'winch' ? 2 : 1
    a += repeat(
      n,
      (i) =>
        ridged((i * w) / n, w / n, r) +
        dot(((i + 0.5) * w) / n, r * 0.64, Math.min(r * 0.17, w * 0.08), tint, ink, 2),
    )
    if (c === 'beacon') a += rect(w * 0.4, r * 0.29, w * 0.2, r * 0.45, '#ffd978', ink, 2)
  } else if (c === 'kiln') {
    a +=
      top(0, r * 0.45, w, r * 0.55) +
      rect(0.15 * w, 0, w * 0.075, r * 0.8, tint, ink, 2) +
      repeat(4, (i) => rect(w * 0.143, r * 0.21 * i, w * 0.09, 2, ink))
  } else if (c === 'station' || c === 'tea') {
    a +=
      poly(
        [
          [-lip, r],
          [w + lip, 1],
          [w + lip, r],
        ],
        tint,
        ink,
        2.3,
      ) + line(-lip, r, w + lip, 1, gold, 2.5)
  } else if (c === 'vault') {
    const n = Math.max(2, Math.ceil(count / 3))
    a += repeat(n, (i) => arch((w * i) / n, r, w / n, r, ink, tint, 2))
  } else if (c === 'market') {
    a += top(0, 0, w, r) + tiles(0, r * 0.84, w, r * 0.16)
  } else if (c === 'double') {
    a +=
      top(0, r * 0.58, w, r * 0.42) +
      rect(w * 0.14, r * 0.28, w * 0.72, r * 0.42, body, ink, 2) +
      top(w * 0.14, 0, w * 0.72, r * 0.4)
  } else a += top(0, 0, w, r)
  return a + cornice(w, r, clamp(0.18 * px, 2, 8), tint, lip)
}

function bay(m, u, h, px, i, j, face) {
  const c = m.roof,
    timber = ['market', 'tea', 'barn', 'net', 'harbour', 'winch'].includes(c)
  const narrow = face === 2 || c === 'gate' || c === 'vault'
  const wd = u * (narrow ? 0.33 : timber ? 0.78 : 0.61),
    ht = h * (narrow ? 0.48 : 0.66),
    left = (u - wd) / 2,
    bottom = h * 0.83
  const arched = ['dome', 'kiln', 'rib', 'double', 'vault', 'gate', 'sail'].includes(c)
  const lighted = (i * 19 + j * 3 + m.lot.i + face) % 9 < 3
  const glass = lighted ? '#f1c78c' : face === 2 ? '#4d6561' : '#416069'
  let a = rect(0, 0, u, h, 'none', ink, 0.7)
  if (arched)
    a +=
      arch(left - u * 0.086, bottom, wd + u * 0.172, ht + h * 0.07, dim, '#a79777', 1) +
      arch(left, bottom, wd, ht, ink, glass, 1.3)
  else a += rect(left, bottom - ht, wd, ht, glass, ink, 1.65)
  a +=
    line(left, bottom - ht * 0.48, u - left, bottom - ht * 0.48, timber ? dark : gold, 1.5) +
    line(u * 0.5, bottom - ht, u * 0.5, bottom, ink, 1.35) +
    rect(left - u * 0.05, bottom, wd + u * 0.1, h * 0.04, m.family.tint, ink, 0.85)
  if (timber || c === 'station')
    a +=
      rect(-u * 0.044, 0, u * 0.088, h, '#6c4933', ink, 1.25) +
      rect(-u * 0.058, h * 0.92, u * 0.116, h * 0.08, ink)
  if (c === 'step' || c === 'sail' || (timber && j > 0))
    a += rail(u * 0.025, h * 0.94, 0.95 * u, Math.min(px, h * 0.27))
  if (c === 'step' && i % 3 !== 0)
    a +=
      dot(u * 0.24, h * 0.64, h * 0.105, '#718754') +
      rect(u * 0.08, h * 0.71, 0.32 * u, h * 0.12, '#926044', ink)
  if (c === 'market' && j === 0 && face === 0) {
    a += rect(u * 0.07, h * 0.64, u * 0.86, h * 0.35, '#a56643', dark, 1.5)
    a += repeat(9, (k) =>
      line(u * (0.09 + 0.1 * k), h * 0.66, u * (0.09 + 0.1 * k), h * 0.97, '#593b2f', 0.85),
    )
    a += rect(u * 0.03, h * 0.63, u * 0.94, h * 0.04, '#c1a16a', ink)
    a += repeat(9, (k) =>
      dot(
        u * (0.17 + 0.071 * k),
        h * (0.583 - 0.026 * (k % 2)),
        Math.min(u * 0.044, h * 0.05),
        ['#b94d2c', '#79844d', '#e0a343'][k % 3],
        ink,
        0.6,
      ),
    )
    a += repeat(6, (k) =>
      rect((u * k) / 6, 0.075 * h, u / 6, 0.16 * h, k % 2 ? '#d69653' : m.family.tint, ink, 1.1, 2),
    )
    a += lantern(u * 0.11, h * 0.34, Math.min(h * 0.065, u * 0.064))
  }
  return a
}

// Place the tall work space over the short bays. Preserve the street door and
// leave the rear service elevation comparatively blind.
function tracery(m, w, h, r, face) {
  if (!m.featured || m.market || face % 2 || m.rural) return ''
  const c = m.roof,
    { tint, body } = m.family
  const q = h - r
  let a = ''
  if (c === 'dome') {
    const width = w * 0.49
    const center = w * (face === 0 ? 0.58 : 0.42)
    a += g(
      center,
      r,
      rect(-width / 2, 0, width, q, body, ink, 2) +
        rect(-width * 0.41, 0, width * 0.82, q, tint, ink, 2) +
        repeat(5, (i) =>
          g(
            (i - 2) * width * 0.147,
            0,
            arch(
              -width * 0.06,
              q * 0.7,
              width * 0.12,
              q * 0.46 + (2 - Math.abs(i - 2)) * q * 0.07,
              gold,
              '#1c4447',
              2,
            ) +
              repeat(4, (j) =>
                line(
                  -width * 0.06,
                  q * (0.43 + 0.075 * j),
                  width * 0.06,
                  q * (0.43 + 0.075 * j),
                  dim,
                  1.6,
                ),
              ) +
              line(0, q * 0.29, 0, q * 0.7, '#b1baa2', 1.25),
          ),
        ) +
        repeat(3, (i) =>
          arch((i - 1) * width * 0.24 - width * 0.103, q, width * 0.206, q * 0.23, ink, dark, 2),
        ) +
        rect(-width * 0.48, q * 0.706, width * 0.96, q * 0.028, gold, ink, 1.6) +
        dot(0, q * 0.25, width * 0.226, '#163b44', gold, 4) +
        dot(0, q * 0.25, width * 0.192, 'none', '#ceac69', 1.2) +
        repeat(24, (i) =>
          g(
            0,
            q * 0.25,
            line(0, -width * 0.19, 0, -width * (i % 6 ? 0.169 : 0.132), gold, i % 6 ? 1.2 : 2),
            i * 15,
          ),
        ) +
        g(
          0,
          q * 0.25,
          poly(
            [
              [-5, -5],
              [0, -width * 0.17],
              [5, -5],
              [width * 0.1, 0],
              [5, 5],
              [0, width * 0.17],
              [-5, 5],
              [-width * 0.1, 0],
            ],
            'url(#gold)',
            gold,
          ),
          28,
        ) +
        repeat(2, (i) =>
          g(
            (i ? 1 : -1) * width * 0.44,
            0,
            rect(-width * 0.038, 0, width * 0.076, q, body, ink, 2) + line(0, 0, 0, q, gold, 1.6),
          ),
        ) +
        rect(-width * 0.525, 0, width * 1.05, 7, 'url(#gold)', ink, 1.8),
    )
  } else if (c === 'saw' || c === 'station') {
    const count = c === 'saw' ? 4 : 6,
      span = w / count
    a +=
      repeat(count, (i) =>
        g(
          i * span,
          r,
          rect(0, 0, span, q * 0.61, '#284653', ink) +
            repeat(6, (j) =>
              rect(span * (0.06 + j * 0.15), q * 0.046, span * 0.126, q * 0.45, 'url(#glass)', dark, 1),
            ) +
            line(0, q * 0.27, span, q * 0.27, ink, 2) +
            line(0, q * 0.58, span * 0.5, 0, ink, 2.4) +
            line(span, q * 0.58, span * 0.5, 0, ink, 2.4) +
            rect(-span * 0.024, 0, span * 0.048, q, tint, ink),
        ),
      ) +
      rect(-8, r + q * 0.595, w + 16, 8, ink, gold, 1.5) +
      rail(0, r + q * 0.59, w, q * 0.075, ink)
  } else if (c === 'double' || c === 'rib' || c === 'sail') {
    const count = c === 'double' ? 3 : 5,
      span = w / count
    a += repeat(count, (i) =>
      g(
        i * span,
        r + q * 0.39,
        rect(0, 0, span, q * 0.61, body, ink) +
          arch(span * 0.11, q * 0.61, span * 0.78, q * 0.57, ink, dark, 2) +
          arch(span * 0.19, q * 0.61, span * 0.62, q * 0.47, gold, '#335350', 1.5) +
          rect(0, q * 0.5, span * 0.11, q * 0.11, 'url(#stone)', ink),
      ),
    )
    a += g(0, r + q * 0.38, cornice(w, 0, 6, tint, 9))
    if (c === 'double')
      a += repeat(2, (i) => g(w * (0.17 + i * 0.66), r + q * 0.405, lantern(0, 28, 11)))
  } else if (c === 'vault' || c === 'gate' || c === 'kiln') {
    a +=
      rect(0, r + 0.24 * q, w, q * 0.76, 'url(#stone)', ink, 2) +
      repeat(6, (i) =>
        g(
          ((i + 0.5) * w) / 6,
          r,
          arch(-w * 0.034, 0.62 * q, w * 0.068, q * 0.3, ink, tint) +
            rect(-w * 0.012, 0.34 * q, 0.024 * w, q * 0.26, ink, ink),
        ),
      ) +
      repeat(8, (i) =>
        g(
          (i * w) / 7,
          r,
          poly(
            [
              [-5, 0.18 * q],
              [5, 0.18 * q],
              [11, q],
              [-11, q],
            ],
            body,
            ink,
          ),
        ),
      )
    a += rect(0, r + q * 0.68, w, 4, tint, ink)
  }
  return a
}

function building(m, w, h, px, face) {
  const c = m.roof,
    { tint, body } = m.family
  if (m.rib) {
    return (
      poly(
        [
          [0, h],
          [w * 0.27, h * 0.58],
          [w * 0.48, 0],
          [w * 0.75, 0],
          [w * 0.69, h * 0.49],
          [w, h],
        ],
        body,
        ink,
        2.6,
      ) +
      poly(
        [
          [0, h],
          [w * 0.39, h * 0.58],
          [w * 0.56, 0],
          [w * 0.64, 0],
          [w * 0.58, h * 0.63],
          [w * 0.41, h],
        ],
        tint,
        ink,
        1.7,
      ) +
      rect(0, h * 0.948, w, h * 0.052, 'url(#stone)', ink)
    )
  }
  const r = m.market ? 1.65 * px : Math.min(h * 0.25, px * (m.rural ? 2 : 7.2))
  const count = m.market && face % 2 === 0 ? 10 : clamp(Math.round(w / (m.family.bay * px)), 1, 25)
  const n = m.levels,
    bw = w / count,
    bh = (h - r) / n
  let a = rect(0, r, w, h - r, body, ink, 2.3)
  if (['kiln', 'gate', 'vault', 'harbour', 'winch'].includes(c))
    a += fade(0.3, rect(0, r, w, h - r, 'url(#stone)'))
  for (let j = 0; j < n; j++) {
    const y = h - (j + 1) * bh
    a += repeat(count, (i) => g(i * bw, y, bay(m, bw, bh, px, i, j, face)))
    if (j > 0)
      a += cornice(
        w,
        y + bh - 1,
        clamp(px * 0.12, 1.2, 4),
        tint,
        Math.min(m.family.eave * px * 0.55, bw * 0.15),
      )
  }
  a += tracery(m, w, h, r, face) + canopy(m, w, r, px, face)
  if (c === 'winch' && face !== 2)
    a += repeat(2, (i) => gear(w * (0.25 + i * 0.5), r + (h - r) * 0.3, Math.min(w * 0.16, h * 0.17)))
  if (c === 'mill' && face === 1) a += gear(w * 0.57, h * 0.68, Math.min(h * 0.28, w * 0.31))
  if (face === 2)
    a += repeat(Math.max(1, Math.floor(count / 4)), (i) => {
      const u = (i * 4 + 0.7) * bw
      return line(u, r, u, h, ink, 3.5) + line(u - 1, r, u - 1, h, gold, 1.2)
    })
  if (m.market && face === 0) {
    const x = 4 * bw
    a +=
      rect(x + 2, r + 2, bw - 4, h - r - 2, ink) +
      rect(x + bw * 0.27, r + 4, bw * 0.46, h - r - 4, 'url(#deck)', dark, 2)
    a += repeat(2, (i) => line(x + bw * (0.27 + i * 0.46), r, x + bw * (0.27 + i * 0.46), h, gold, 3))
    a += mid(x + bw / 2, h - bh * 0.53, '伍', Math.min(18, bw * 0.38), ink, 700, 'serif')
    a += repeat(6, (i) =>
      tree((0.7 + i * 1.65) * bw, r * 0.55, px * (1.53 + (i % 3) * 0.51), '#63856c', i),
    )
  } else if (face === 0 && !m.market) {
    const x = clamp((m.frame.left / m.frame.width) * w, m.w * px * 0.5, w - m.w * px * 0.5)
    const top = h - (m.h + m.y - m.lot.base) * px,
      w0 = m.w * px
    // A downhill lower entrance is exposed by the cut in front of this bay.
    const d = m.h * px
    a +=
      rect(x - w0 / 2, top, w0, d, dark, ink, 2) +
      rect(x - w0 * 0.48, top + d * 0.05, w0 * 0.24, d * 0.95, tint, ink, 1.5) +
      line(x - w0 * 0.5, top, x + w0 * 0.5, top, red, 3.2) +
      dot(x - w0 * 0.29, top + d * 0.57, 2, gold)
    if (w0 > 22) a += line(x - w0 * 0.45, top + d * 0.13, x - w0 * 0.26, top + d * 0.13, gold)
  }
  return a
}

function faceView(m, face, x, y, w, h, big = false) {
  const side = face % 2 === 1,
    width = side ? m.frame.depth : m.frame.width,
    extra = Math.max(0, m.lot.base - m.y)
  const px = Math.min(
    (w - (big ? 228 : 86)) / (width + 2 * m.family.eave),
    (h - (big ? 105 : 74)) / (m.rise + extra),
  )
  const W = width * px,
    H = m.rise * px,
    l = x + (w - W) / 2,
    b = y + h - (big ? 61 : 42) - extra * px
  let a = big ? mountain(x, y, w, h - 30) : rect(x, y, w, h - 23, 'url(#grid)')
  a +=
    rect(x, b, w, y + h - b, 'url(#joint)') +
    rect(l, b, W, Math.max(5, px * 0.48), 'url(#stone)', ink, 1.6)
  a += line(x, b, x + w, b, ink, 2.3) + g(l, b - H, building(m, W, H, px, face))
  if (big) {
    const tall = Math.min(h * 0.47, px * (m.rural ? 5.8 : 7))
    a += tree(l - 48, b, tall, '#739269', 2) + tree(l + W + 57, b, tall * 0.8, '#81915e', 3)
    a += human(l + W * 0.29, b, 1.7 * px, red) + human(l + W * 0.32, b, 1.7 * px, ink, true)
    if (!m.rib) a += human(l + W * 0.85, b, 1.7 * px, ink, true)
    a +=
      vertical(l - 94, b - H, b, fmt(m.rise, 3) + ' m') +
      dimLine(l, l + W, y + h - 8, fmt(width) + ' m') +
      label(x + 14, y + 27, '1 : ' + fmt(4000 / px, 1), 16, ink, 600)
    a += ruler(x + w - 144, y + h - 14, px, 123)
  } else {
    a += mid(
      x + w * 0.5,
      y + h - 3,
      ['临街', '左山墙', '背面', '右山墙'][face] + '　' + fmt(width) + ' m',
      18,
      ink,
      600,
    )
  }
  return clip('face' + face, x, y, w, h + 6, a)
}

export function elevations(m) {
  const f = m.family
  let a = block(
    54,
    168,
    1100,
    '01',
    m.rib ? '肋脚立面' : '入口面展开',
    m.market ? '五号间换层　·　屋顶接街' : '图面朝外 ' + fmt(m.frame.azimuth, 1) + '°　·　北为 0°',
  )
  a += faceView(m, 0, 54, 222, 1100, 472, true)
  a += block(54, 734, 1100, '02', '两端与背坡', '各面独立缩放　/　尺寸为入口边方向的投影')
  a += [1, 2, 3].map((face, i) => faceView(m, face, 54 + i * 372, 786, 356, 278)).join('')
  a += block(1192, 168, 434, '03', '材料与收边', m.keyName)
  a += repeat(
    4,
    (i) =>
      rect(1192 + i * 109, 231, 100, 58, [f.body, f.tint, 'url(#stone)', 'url(#gold)'][i], ink, 0.8) +
      mid(1242 + i * 109, 315, ['墙身', '檐线', '石脚', '铜件'][i], 16, dim),
  )
  const notes = m.rib
    ? [
        ['肋间', m.base[1]],
        ['靠塔侧', '内环中线半径 47.8 m，绕行通道留在肋脚内侧。'],
        ['收边', '白石外壳到地前让出一线检修缝。螺帽藏在拆卸片背面。'],
        ['夜间', '灯贴肋背照向脚边，环廊能看清转角。'],
      ]
    : [
        ['临街', f.street],
        ['背坡', f.uphill],
        ['山墙', f.end],
        ['屋面', f.rain],
      ]
  notes.forEach(([title, note], i) => {
    const y = 370 + 147 * i
    a +=
      label(1192, y, title, 20, red, 650) +
      line(1252, y - 7, 1626, y - 7, '#b7bba9') +
      words(1192, y + 34, note, 21, 19, ink, 28)
  })
  a +=
    line(1192, 948, 1626, 948, ink) +
    label(1192, 986, '建议开间　' + fmt(m.market ? 7.5 : f.bay) + ' m', 18, ink, 600) +
    label(1192, 1024, '檐挑　' + f.eave + ' m　　　边沟　' + f.drain + ' m', 18, ink, 600) +
    label(1192, 1062, '木石面哑光　·　釉面与玻璃局部反光', 17, dim)
  return sheet(
    m,
    'L6 · A',
    '立面与檐线',
    '体量范围取自平面底稿　 /　立面构件为设计提案',
    a,
    '入口边定向，四面分别展开。标注为米，地形接驳见剖面。树木和人形供尺度参考。',
  )
}
