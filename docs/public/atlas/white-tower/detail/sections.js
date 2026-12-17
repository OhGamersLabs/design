import {
  ink,
  jade,
  dim,
  red,
  gold,
  sea,
  paper,
  light,
  dark,
  faint,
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
  alt,
  block,
  sheet,
  legend,
  north,
  viewport,
  index,
  arrow,
} from './ink.js'
import { human, rail, gear, tree } from './drawing.js'
import { sum, length, dist, project, atDistance, clamp, mix } from './geometry.js'
import { laneId } from './grading.js'

// Draw cut/fill up to the actual intersection of the surface with the base line.
function strata(x0, x1, a, b, base) {
  if ((a - base) * (b - base) < 0) {
    const x = x0 + ((x1 - x0) * (base - a)) / (b - a)
    return strata(x0, x, a, base, base) + strata(x, x1, base, b, base)
  }
  return poly(
    [
      [x0, base],
      [x0, a],
      [x1, b],
      [x1, base],
    ],
    (a + b) / 2 < base ? 'url(#cut)' : 'url(#joint)',
    'none',
    0,
  )
}
function geology(m) {
  const s = m.section,
    z = m.lot.base
  const hs = s.heights,
    offset = 1.5
  const depth = Math.max(...hs, z) - Math.min(...hs, z)
  const cap = clamp(0.27 * s.length, 3, Math.min(m.rise, 7.3))
  const v = viewport(133, 269, 844, 244, [
    [0, -Math.max(Math.max(...hs) + 0.4, z + cap)],
    [s.length, -Math.min(...hs, z) + offset],
  ])
  const X = v.X,
    Y = (y) => v.Y(-y),
    px = v.px,
    b = Y(z)
  const ground = hs.map((y, i) => [X((i * s.length) / 32), Y(y)])
  const left = X(0),
    rightX = X(s.length)
  let a = rect(54, 219, 1002, 357, 'url(#grid)')
  a += poly([...ground, [rightX, 535], [left, 535]], 'url(#rock)', 'none')
  a += rect(left, b - cap * px, rightX - left, cap * px, light, 'none')
  const count = clamp(Math.round(s.length / m.family.bay), 2, 18)
  const column = (rightX - left) / count
  for (let i = 0; i <= count; i++) {
    const x = left + i * column
    a += rect(x - 2.8, b - cap * px, 5.6, cap * px, m.family.tint, ink, 1)
    if (i < count && m.fill > 2)
      a += line(x, b, x + column, Y(hs[Math.round(((i + 1) * 32) / count)]), ink, 1.5)
  }
  a +=
    line(left, Y(z + cap), rightX, Y(z + cap), ink, 4) +
    line(left, Y(z + cap) + 5, rightX, Y(z + cap) + 5, gold, 1.55)
  for (let i = 0; i < 32; i++) {
    const [x, y] = ground[i],
      [x1, y1] = ground[i + 1]
    a += strata(x, x1, y, y1, b)
  }
  a +=
    poly(ground, 'none', jade, 3.1, false) +
    ground.map(([x, y]) => dot(x, y, 2.5, jade, light, 0.5)).join('')
  a += line(left - 11, b, rightX + 11, b, red, 3.2) + human(left + column * 1.49, b, 1.7 * px, ink)
  a += index(left - 18, ground[0][1], 'A', jade) + index(rightX + 18, ground.at(-1)[1], 'B', jade)
  a +=
    label(78, 251, '基底 ' + alt(z) + ' m', 18, red, 650) +
    right(1034, 251, '入口层局部剖切　·　33 个高程点', 17, dim)
  a += dimLine(left, rightX, 572, fmt(s.length, 3) + ' m') + ruler(895, 565, px, 119)
  return a
}
function plan(m) {
  const { outline, section: s, lane } = m
  const v = viewport(1154, 260, 396, 236, outline)
  const p = v.p
  let a = rect(1092, 221, 534, 355, 'url(#grid)') + north(1586, 273)
  a +=
    poly(outline.map(p), m.family.body, ink, 3) + poly([p(s.a), p(s.b)], 'none', jade, 3, false, '9 5')
  a += index(...p(s.a), 'A', jade) + index(...p(s.b), 'B', jade)
  if (lane) {
    const path = lane.points.map(p)
    a += clip(
      'path',
      1092,
      221,
      534,
      302,
      poly(path, 'none', paper, v.px * lane.w + 2, false) +
        (m.access.trace.turn ? poly(path, 'none', dim, 2, false, '5 5') : '') +
        poly(m.access.trace.points.map(p), 'none', red, 3, false),
    )
  }
  if (!m.rib) a += dot(...p(m.door), 7, red, paper, 2.4)
  a +=
    ruler(1122, 551, v.px, 133) +
    right(1608, 556, m.rib ? '沿肋外绕' : m.market ? '红点为提篮台轴心' : '红点为门槛', 17, red, 600)
  return a
}

function pathway(m, book) {
  const { lane, access: a } = m
  let txt = block(54, 659, 1002, '03', '从门口到街上', lane.connects + '　/　沿巷轴展开')
  const natural = lane.points.map((p, i) => [length(lane.points.slice(0, i + 1)), lane.ground[i]])
  const all = [...a.grade.line, ...natural]
  const v = viewport(
    146,
    752,
    787,
    220,
    all.map(([x, y]) => [x, -y]),
  )
  const paperPoint = ([x, y]) => v.p([x, -y])
  const terrain = natural.map(paperPoint),
    walk = a.grade.line.map(paperPoint)
  txt +=
    rect(54, 715, 1002, 305, 'url(#grid)') +
    poly([...terrain, [terrain.at(-1)[0], 998], [terrain[0][0], 998]], 'url(#rock)', 'none') +
    poly(terrain, 'none', jade, 2.6, false, '6 4') +
    poly(walk, 'none', light, 7, false) +
    poly(walk, 'none', red, 3, false)
  if (a.shaft?.x != null) {
    const { x, low, high, w } = a.shaft,
      px = v.px
    txt +=
      rect(v.X(x - w / 2), v.Y(-high), px * w, (high - low) * px, 'url(#joint)', ink, 2.5) +
      rect(v.X(x - w / 2), v.Y(-low - 2.25), px * w, px * 2.25, 'url(#glass)', ink, 1.8)
  }
  for (const { d, y } of a.stops) txt += dot(...paperPoint([d, y]), 4.6, ink, light, 1.5)
  const first = walk[0],
    last = walk.at(-1)
  txt +=
    label(73, 744, '门槛 ' + alt(m.y), 17, ink, 700) +
    right(1034, 744, '街面 ' + alt(a.stops.at(-1).y), 17, ink, 700)
  if (1.7 * v.px < first[1] - 750) txt += human(first[0] + 0.23 * v.px, first[1], 1.7 * v.px)
  txt += dimLine(first[0], last[0], 1014, fmt(lane.run, 3) + ' m')
  const route =
    book.data.routes[lane.connects]?.name ??
    book.data.paths[lane.connects]?.name ??
    '支巷 ' + lane.connects
  txt +=
    label(
      54,
      1058,
      '接 ' + route + '　·　宽 ' + lane.w + ' m　·　' + a.grade.steps + ' 级',
      18,
      ink,
      600,
    ) + right(1056, 1058, '绿虚线为巷道折点地表　　红线为设计步面', 16, dim)
  return txt
}

function levelsPanel(m) {
  const { access: a } = m
  let s = block(1092, 659, 534, '04', a.kind, '室内地坪 ' + alt(m.lot.base) + ' m')
  const side = m.y > m.lot.base ? '进门下行' : '进门上行'
  const lines = a.steps
    ? side +
      ' ' +
      a.steps +
      ' 级，级高 ' +
      fmt((Math.abs(a.travel) * 1000) / a.steps, 1) +
      ' mm。两跑错开，沿墙设扶手。'
    : a.shaft
      ? '升降段高差 ' +
        fmt(Math.abs(a.travel), 3) +
        ' m。' +
        (a.shaft.x != null ? '岩壁侧贴巷换层，低站与门槛齐平。' : '低站接下层，厢门收入侧墙。')
      : '巷口留平台，门扇向内侧收起。外缘设横沟，开口不迎坡面径流。'
  s +=
    words(1092, 747, lines, 26, 19) +
    line(1092, 829, 1626, 829, faint) +
    label(1092, 871, m.base[0], 22, jade, 650)
  s +=
    words(1092, 910, m.base[1], 26, 19) +
    rect(1092, 997, 534, 67, '#eee9dc') +
    label(1112, 1039, '剖线上最大切入 ' + fmt(m.cut) + ' m　/　架空 ' + fmt(m.fill) + ' m', 18, ink, 600)
  return s
}

export function sections(m, book) {
  let a =
    block(54, 168, 1002, '01', '沿原坡剖切', '等比　·　不拉高地形') +
    geology(m) +
    block(1092, 168, 534, '02', '地块与切线', '北向朝上') +
    plan(m)
  a += legend(55, 616, [
    [jade, '原始高程'],
    [red, '基底'],
    ['url(#cut)', '切入'],
    ['url(#joint)', '低侧支承区'],
  ])
  a += right(
    1626,
    616,
    '中心另测　' + alt(m.section.ground) + ' m　／　基底差 ' + alt(m.section.delta) + ' m',
    17,
    dim,
  )
  if (m.lane) a += pathway(m, book) + levelsPanel(m)
  else if (m.market) a += marketStair(book.data)
  else a += ribData(m, book)
  return sheet(
    m,
    'L6 · B',
    '接坡与剖面',
    '高程以海平面为零　 /　单位 m',
    a,
    '剖面取外缘高低点间的原始地形。切填标示竖向差值，施工开挖量和承载力另行核验。',
  )
}

function marketStair(data) {
  const { market: k } = data,
    s = k.eastSteps,
    base = 1002,
    x = 112,
    px = 42
  let a =
    block(54, 659, 1002, '03', '东阶展开', '三跑上屋顶　·　单级 166.7 mm') +
    block(1092, 659, 534, '04', '第五间的货梯', '只运菜筐')
  let X = x,
    Y = base,
    walk = [[X, Y]]
  for (let i = 0; i < s.flights; i++) {
    X += i ? s.landings[i - 1] * px : (s.endSum * px) / 2
    walk.push([X, Y])
    for (let j = 0; j < s.risers; j++) {
      Y -= s.rise * px
      walk.push([X, Y])
      if (j < s.treads) {
        X += s.depth * px
        walk.push([X, Y])
      }
    }
    if (i < 2) a += human(X + px * 0.84, Y, 1.7 * px) + rail(X, Y, 1.8 * px, 1.04 * px, dim)
  }
  walk.push([X + (s.endSum * px) / 2, Y])
  a +=
    poly(
      [...walk, [x + 18 * px, Y + 15], ...walk.toReversed().map(([u, v]) => [u, v + 16])],
      'url(#joint)',
      dim,
      1.3,
    ) +
    poly(walk, 'none', ink, 3, false) +
    dimLine(x, x + 18 * px, 1065, '18 m') +
    vertical(912, Y, base, '7 m') +
    label(x, 944, '+386', 17, jade, 650) +
    label(937, 729, '+393', 17, jade, 650)
  a +=
    rect(1116, 737, 141, 272, 'url(#joint)', ink, 1.5) +
    line(1149, 737, 1149, 1009, gold, 3) +
    line(1224, 737, 1224, 1009, gold, 3) +
    gear(1187, 748, 23) +
    rect(1140, 947, 94, 61, 'url(#deck)', ink, 2) +
    arrow(1188, 919, 1188, 806, red, 3, 13)
  a += label(1300, 758, '上门　+393', 19, ink, 650) + label(1300, 1007, '下门　+386', 19, ink, 650)
  a += words(
    1300,
    815,
    '升降井宽 4 米。南侧留出收件位，白灯亮后再开栅。人的路线走东阶，过街不穿过井口。',
    16,
    18,
  )
  return a
}

function ribData(m, book) {
  const e = book.data.tower.eastEntry
  const v = viewport(80, 731, 915, 331, [[0, 0], ...m.outline, ...e.entry])
  const p = v.p
  return (
    block(54, 659, 1002, '03', '肋脚与入塔路径', '平面') +
    dot(...p([0, 0]), e.commonWalkRadius * v.px, 'none', jade, 9) +
    poly(m.outline.map(p), 'url(#stone)', ink, 2) +
    poly(e.entry.map(p), 'none', red, 4, false) +
    block(1092, 659, 534, '04', '内环连续通行') +
    words(
      1092,
      755,
      '十处肋脚投影是构筑物，入口分布在相邻石肋之间。肋脚实心处不布门，也不把人引向墙内。',
      25,
      20,
    ) +
    label(
      1092,
      921,
      '肋脚至内环中线最近 ' + fmt(project([0, 0], m.outline).gap - e.commonWalkRadius) + ' m',
      20,
      jade,
      650,
    ) +
    label(1092, 1000, '详见图 22 · 东口换乘厅', 19, dim)
  )
}
