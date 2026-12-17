import {
  ink,
  dim,
  red,
  sea,
  jade,
  gold,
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
  label,
  mid,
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
import { dist, length, atDistance, clamp } from './geometry.js'
import { laneId } from './grading.js'

function plan(m) {
  const f = m.floor,
    v = viewport(
      117,
      280,
      956,
      362,
      f.outline.flatMap((q) => q.loop),
    )
  let s = block(54, 168, 1080, '01', '门外到操作点', '图 ' + f.sheet + ' 原坐标　·　平面 1 : ' + v.ratio)
  s += rect(54, 218, 1080, 506, 'url(#grid)')
  for (const o of f.outline) s += poly(o.loop.map(v.p), light, ink, 3.2)
  for (const [tag, loop, holes] of f.fixtures) {
    const clr =
      {
        part: ink,
        stool: '#ca9958',
        desk: '#bb8247',
        stairCore: 'url(#deck)',
        post: dark,
        tree: '#9eb07d',
        instrument: sea,
        guard: gold,
        exterior: ink,
        books: '#8a6953',
        planter: '#799776',
        bench: gold,
      }[tag] || '#c7b590'
    s += poly(loop.map(v.p), clr, ink, 0.85)
    for (const hole of holes) s += poly(hole.map(v.p), light, ink, 0.85)
  }
  for (const room of f.rooms) {
    const points = room.route.map(v.p)
    if (room.trigger) s += poly(points, 'none', paper, v.px * 1.2, false)
    s += poly(
      points,
      'none',
      room.trigger ? red : jade,
      room.trigger ? 3.8 : 2.5,
      false,
      room.trigger ? '' : '6 4',
    )
  }
  for (const [i, r] of f.rooms.entries()) s += index(...v.p(r.at), i + 1, r.trigger ? red : jade)
  s += dot(...v.p(f.door), 6, paper, ink, 2.2) + ruler(83, 694, v.px, 135)
  s += right(1105, 695, '红色实线到操作点　·　绿虚线到其余房间', 17, dim)
  let notes = block(1170, 168, 456, '02', '四处目的地', '行走距离 / 单侧净距')
  f.rooms.forEach((r, i) => {
    const y = 261 + 118 * i
    notes +=
      index(1186, y - 6, i + 1, r.trigger ? red : jade) +
      label(1218, y, r.name, 20, ink, 650) +
      right(1626, y, fmt(r.pathLength) + ' / ' + fmt(m.rooms[i].measured, 3) + ' m', 17, dim, 500) +
      words(1172, y + 38, r.action, 23, 18, dim, 26)
  })
  return s + notes
}

function alley(m, book) {
  const { lane, outline, access: a } = m
  const next =
    book.data.routes[lane.connects]?.graphLink ??
    book.data.paths[lane.connects]?.points ??
    book.lanes[laneId(lane.connects)].points
  const p = viewport(102, 279, 916, 355, [...outline, ...lane.points])
  const linked = Object.values(book.lanes).filter(
    (l) => l.connects === 'D' + Number(m.key.slice(1)) && m.rural,
  )
  let s = block(54, 168, 1022, '01', '门前一段路', '1 : ' + p.ratio + '　／　北向朝上')
  let w = rect(54, 219, 1022, 500, 'url(#grid)')
  for (const [pts, size, c] of [
    [next, 4, sea],
    ...linked.map((l) => [l.points, l.w, dim]),
    [lane.points, lane.w, a.trace.turn ? dim : red],
  ]) {
    const line = pts.map(p.p)
    w += poly(line, 'none', '#e0dbca', Math.max(5, p.px * size), false) + poly(line, 'none', c, 3, false)
  }
  w += poly(outline.map(p.p), m.family.body, ink, 2.4)
  if (a.trace.turn) {
    const moved = a.trace.points.map(p.p)
    w +=
      poly(moved, 'none', light, Math.max(6, 0.6 * p.px), false) +
      poly(moved, 'none', red, 3, false) +
      dot(...moved[1], 5, red, light, 2)
  }
  for (const { d } of a.stops.slice(1)) w += dot(...p.p(atDistance(lane.points, d)), 6, ink, light, 2)
  w += index(...p.p(m.door), '门') + north(1026, 272) + ruler(91, 690, p.px, 139)
  s += clip('lane', 54, 219, 1022, 500, w)
  s += block(1112, 168, 514, '02', a.kind, '沿门口向街面读图')
  const front = a.stops.slice(0, 5)
  s +=
    label(1112, 262, '距门口', 17, dim) +
    label(1278, 262, '步面标高', 17, dim) +
    right(1625, 262, '落脚点', 17, dim)
  front.forEach((stop, i) => {
    const y = 314 + i * 42
    const phase =
      i === 0
        ? '门前'
        : i === a.stops.length - 1
          ? '接入 ' + lane.connects
          : a.shaft?.x === stop.d
            ? i === 1
              ? '厢底'
              : '厢顶'
            : '巷口平台'
    s +=
      label(1112, y, fmt(stop.d, 3) + ' m', 18) +
      label(1278, y, alt(stop.y), 18, jade, 650) +
      right(1625, y, phase, 18)
  })
  if (a.stops.length > 5)
    s += label(1112, 524, '另有 ' + (a.stops.length - 5) + ' 个接点，详见地块数据。', 17, dim)
  if (a.trace.turn) {
    const [q, r, t] = a.trace.points
    const nx = (r[0] - q[0]) / a.trace.turn,
      nz = (r[1] - q[1]) / a.trace.turn
    const local = ([x, z]) => [
      1242 + 100 * ((x - q[0]) * nz - (z - q[1]) * nx),
      608 + 100 * ((x - q[0]) * nx + (z - q[1]) * nz),
    ]
    const band = poly([local(q), local(r), local(t)], 'none', '#bfdfcc', 60, false)
    const steps = poly([local(q), local(r), local(t)], 'none', red, 3, false)
    s +=
      line(1112, 551, 1626, 551, faint) +
      clip(
        'corner',
        1112,
        560,
        260,
        175,
        rect(1112, 560, 260, 175, 'url(#grid)') +
          band +
          poly([local(q), local(t)], 'none', dim, 2, false, '6 4') +
          steps +
          rect(1112, 579, 130 - m.w * 50, 29, 'url(#stone)', ink, 2) +
          rect(1242 + m.w * 50, 579, 130 - m.w * 50, 29, 'url(#stone)', ink, 2) +
          dot(...local(r), 30, 'none', jade, 2) +
          dot(...local(r), 4, red),
      )
    s +=
      label(1390, 590, '门前转角   1 : 40', 20, red, 650) +
      words(1390, 626, '先走 0.60 米再转。红线为步线，绿带宽 0.60 米。灰虚线为巷轴。', 12, 17, dim, 26)
    return s
  }
  s +=
    line(1112, 551, 1626, 551, faint) +
    label(1112, 592, '从图纸到街景', 21, red, 650) +
    words(
      1112,
      633,
      '门位按支巷起点定位。立面以入口边定向。外台与墙面交界留一条开口，门内详装按实际用途另定。',
      26,
      18,
    )
  return s
}

function door(m) {
  const { w, h, family: f } = m
  const px = Math.min(70, 192 / h, 352 / w),
    x = 320,
    y = 1034,
    u = (w * px) / 2,
    t = y - h * px
  let s = block(54, 763, 563, '03', '门洞正面', '净尺寸　/　m')
  s +=
    rect(x - u - 27, t - 22, 2 * u + 54, y - t + 22, f.body, ink, 1.8) +
    rect(x - u, t, 2 * u, y - t, light, ink, 2.8) +
    rect(x - u - 9, t - 12, 2 * u + 18, 9, f.tint, ink, 1.5) +
    rect(x - u - 25, y - 35, 23, 35, 'url(#stone)', ink) +
    rect(x + u + 2, y - 35, 23, 35, 'url(#stone)', ink) +
    line(x - u - 39, y, x + u + 39, y, ink, 3) +
    human(x, y, 1.7 * px) +
    vertical(x - u - 48, t, y, fmt(h, 3)) +
    dimLine(x - u, x + u, y + 46, fmt(w, 3))
  s += block(649, 763, 540, '04', '门槛与侧沟', '剖面 1 : 20')
  const base = 936,
    drain = f.drain * 200
  s += rect(670, base, 477, 92, 'url(#rock)', ink) + rect(670, base, 477, 26, 'url(#stone)', ink, 2)
  s +=
    rect(882, base - 64, 15, 64, f.tint, ink, 2) +
    rect(834, base - 8, 94, 10, gold, ink) +
    rect(766 - drain * 0.5, base, drain, 56, '#607e79', ink, 2) +
    repeat(7, (i) => rect(766 - drain * 0.5 + (i * drain) / 7, base - 4, drain / 12, 5, ink)) +
    line(755, 978, 780, 978, light, 1.4) +
    dimLine(766 - drain * 0.5, 766 + drain * 0.5, 905, fmt(f.drain, 3) + ' m') +
    arrow(853, 920, 803, 928, sea, 2) +
    label(942, 909, '门槛 ' + alt(m.y), 19, red, 600) +
    label(668, 1062, '外侧截水　 /　可掀铜箅　 /　内侧干铺', 17, dim)
  s +=
    block(1221, 763, 405, '05', '构件取舍') +
    label(1221, 851, '可沿用', 18, jade, 650) +
    words(1221, 888, f.keep, 20, 18) +
    label(1221, 978, '需改造', 18, red, 650) +
    words(1221, 1014, f.replace, 20, 18)
  return s
}

export function entries(m, book) {
  const content = m.floor ? plan(m) : alley(m, book)
  return sheet(
    m,
    'L6 · C',
    '门址与构造',
    '门向 ' + fmt(m.frame.azimuth, 1) + '°　 /　门前净宽 ' + m.lane.w + ' m',
    content + door(m),
    m.floor
      ? '净距取步行中心线到最近固定障碍的平面距离。门洞高度为提案，碰撞与镜头另测。'
      : '蓝线标接驳方向，宽度示意。地坪与自然坡面分开读取。室内道具另见本地代表作。',
  )
}
