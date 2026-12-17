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
import { human, rail, gear, tree, arch, lantern } from './drawing.js'
import { dist, length, sum, project, clamp, mix } from './geometry.js'
import { stairLevel } from './grading.js'

function margin(items, x = 1154, y = 254, width = 472, step = 175) {
  return items
    .map(([name, txt], i) =>
      g(
        x,
        y + i * step,
        index(16, -8, i + 1) +
          label(47, 0, name, 23, ink, 650) +
          words(1, 43, txt, Math.floor(width / 19) - 1, 19, dim, 30),
      ),
    )
    .join('')
}

export function market(m, { data }, state) {
  const k = data.market,
    lift = k.lift[0] - k.shell[0],
    q = k.passage[2] - k.passage[0]
  const px = 13.1,
    x = 93,
    y = 312,
    W = q * px,
    H = (k.shell[3] - k.shell[1]) * px
  let a = block(54, 168, 1068, '01', '提篮上下站叠合', '底层 +386　 /　屋顶 +393　 /　尺寸 m')
  a += rect(54, 226, 1068, 396, 'url(#grid)') + rect(x, y, W, H, light, ink, 3.2)
  a += rect(x, y + 5 * px, W, 8 * px, 'url(#joint)', jade, 1.4)
  for (const [i, b] of k.bays.entries()) {
    const X = x + (b.start - k.shell[0]) * px,
      w = b.width * px
    a +=
      rect(X + 3, y + 4, w - 6, 4.5 * px, '#d8c5a5', ink, 1.5) +
      mid(X + w / 2, y + 39, i === 0 ? '面摊' : '灶台', 17)
    a +=
      dot(X, y + 4.8 * px, 4, ink) +
      dot(X, y + 13.2 * px, 4, ink) +
      mid(X + w / 2, y + H + 26, i + 1, 16, dim)
    if (i === 4) continue
    a +=
      rect(X + 3, y + 13.4 * px, w - 6, 4.4 * px, 'url(#deck)', ink) +
      repeat(4, (j) => dot(X + ((j + 1) * w) / 5, y + 14.5 * px, 5, [gold, jade, red][(j + i) % 3], ink))
    a += mid(X + w / 2, y + 16.85 * px, '摊', 17)
  }
  const L = x + lift * px,
    V = y + (k.lift[1] - k.shell[1]) * px
  a += rect(L - 2 * px, V - 2 * px, 4 * px, 4 * px, red, ink, 2) + mid(L, V + 6, '筐', 19, light, 650)
  a +=
    arrow(x + 25, y + 9 * px, x + W - 17, y + 9 * px, jade, 3) +
    mid(x + W * 0.5, y + 8 * px, '人行主廊　8 m', 17, jade, 650)
  a += dimLine(x, x + W, 287, '75 m　 /　10 × 7.5 m') + vertical(x - 17, y, y + H, '18 m')
  a +=
    line(L, V + 2 * px, L, y + H + 40, red, 2) +
    label(L + 9, y + H + 51, '第五间　 /　4 × 4 m 井位', 18, red, 650)
  a += block(54, 628, 1068, '02', '上层取筐与下层装货', '沿井中线剖开　·　1 : 100')
  const X = 504,
    U = 734,
    B = 1014
  for (const Y of [U, B]) {
    a += rect(144, Y, 280, 13, 'url(#stone)', ink, 1.7) + rect(584, Y, 370, 13, 'url(#stone)', ink, 1.7)
  }
  a +=
    rect(424, U, 160, 280, 'url(#joint)', dim, 1.5) +
    repeat(2, (i) => line(449 + i * 110, U - 37, 449 + i * 110, B, gold, 3)) +
    gear(X, U + 25, 22, state * 30) +
    vertical(113, U, B, '7 m') +
    tree(241, U, 55) +
    rail(164, U, 130, 40)
  a +=
    label(675, U - 14, '+393　花廊 · 取筐口', 17, ink, 650) +
    label(675, B - 15, '+386　摊廊 · 送筐口', 17, ink, 650)
  a +=
    human(393, U, 68) +
    human(617, B, 68, ink, true) +
    rect(X - 45, B - 44 - state * 140, 90, 44, 'url(#deck)', ink, 2) +
    rect(X - 51, B - 8 - state * 140, 102, 8, red, ink) +
    dot(598, 710, 9, state === 2 ? light : dim, ink, 2) +
    arrow(650, 947, 650, 790, red, 3)
  a += label(684, 850, '下层闭锁后起行', 18, red) + label(684, 888, '上层白灯亮后取筐', 18, jade)
  a += dimLine(424, 584, 1071, '4 m')
  a +=
    block(1154, 168, 472, '03', '从灶边到家门', '06:20') +
    margin([
      ['装筐', '面摊在北侧。摊主从第五开间的南沿装筐，货台外的收件牌朝下。'],
      ['上下分流', '人走东阶，绕过提篮前的排队位。三跑共 42 级，在两头留转身的位置。'],
      ['到站', '下层灯暗，齿轮停，上层白灯才亮。站在楼上能先见灯，北廊只听到一声铃。'],
      ['空台回落', '开栅取筐。上层铜闩松开后，空篮才回到楼下。有人挡在门前时保持停机。'],
    ])
  a +=
    rect(1154, 978, 472, 80, '#eee5ce') +
    label(1180, 1027, '当前　 /　' + m.device.states[state], 23, red, 650)
  return sheet(
    m,
    'L6 · C',
    '早市的两层街',
    '烟火街　 /　人货分流',
    a,
    '平面与图 14、20 同向。剖面竖向 7 m，两层同一井位。提篮只送货。',
  )
}

export function tower(m, book, state) {
  const d = book.data,
    { eastEntry: e } = d.tower,
    v = viewport(100, 264, 932, 719, [
      [-141, -121],
      [141, 121],
    ])
  let a = block(54, 168, 1036, '01', '四街口穿塔', '塔庭 +500 m　 /　北向朝上')
  a += rect(54, 218, 1036, 849, 'url(#grid)') + north(1040, 286)
  a += dot(...v.p([0, 0]), e.commonWalkRadius * v.px, 'none', '#9abcd0', v.px * 8)
  a += dot(...v.p([0, 0]), 23.21 * v.px, 'url(#stone)', ink, 3) + mid(...v.p([0, 1]), '塔心', 17)
  for (const r of book.lots.filter((l) => l.rib)) a += poly(r.outline.map(v.p), '#d5c49c', ink, 2.5)
  for (const g of Object.values(d.gates)) {
    a +=
      poly(g.path.map(v.p), 'none', '#afcab7', v.px * g.width, false) +
      poly(g.path.map(v.p), 'none', jade, 2, false, '5 6')
  }
  a +=
    poly(e.entry.map(v.p), 'none', paper, 13, false) +
    poly(e.entry.map(v.p), 'none', red, 4, false) +
    index(...v.p(e.entry[0]), 1) +
    index(...v.p(e.entry[2]), 2) +
    index(...v.p(e.elevator), 3, state === 2 ? jade : red)
  a +=
    ruler(87, 1034, v.px, 180) +
    right(1051, 1038, '环道中线半径 ' + e.commonWalkRadius + ' m　·　东口净宽 7 m', 18, ink, 650)
  a +=
    block(1135, 168, 491, '02', '换乘路径', '图 22') +
    margin(
      [
        ['从山腹出站', '东口朝西南。西阶来的人先走到第一道肋脚背后，看见铜色内环再转弯。'],
        ['跨过内环', '过街与候梯分开。东西横穿的人沿内环绕行，队列收进东侧肋间。'],
        [
          '到花园一号厢',
          '从东口到门前走 ' + fmt(e.toDoor) + ' 米。电梯停在 +800.6 米，走出后才到东露台的三级台阶。',
        ],
      ],
      1135,
      255,
      491,
      166,
    )
  a +=
    block(1135, 768, 491, '03', '等候席外的通路', '东肋局部') +
    rect(1171, 853, 423, 160, '#ece3cf', ink, 2) +
    rect(1171, 917, 423, 96, 'url(#joint)', jade, 1.5) +
    repeat(4, (i) => rect(1192 + i * 32, 864, 23, 24, 'url(#deck)', ink)) +
    arrow(1197, 964, 1561, 964, jade) +
    mid(1383, 998, '横穿　7 m', 17, jade, 650) +
    rect(1456, 853, 98, 48, state === 2 ? 'url(#glass)' : ink, ink) +
    dot(1582, 877, 10, [dim, gold, jade][state], ink, 1.5)
  if (state === 1) a += dot(1582, 877, 16, 'none', gold, 2.4) + line(1505, 853, 1505, 901, gold, 3)
  if (state === 2) a += arrow(1504, 929, 1504, 896, red)
  a += label(1171, 1052, m.device.states[state], 20, [dim, red, jade][state], 650)
  return sheet(
    m,
    'L6 · A',
    '塔内四口',
    '四口通行　/　沿东肋换乘',
    a,
    '十处肋脚按实际轮廓投影。东口步线与井内运行分开计算，结构与电梯设备另验。',
  )
}

export function rose(m, { data }, state) {
  const { tower: t, deck, selected } = data.tower,
    v = viewport(146, 258, 875, 732, [
      [-38, -38],
      [54, 38],
    ]),
    c = v.p([0, 0]),
    q = v.px
  let a = block(54, 168, 1045, '01', '环廊开门，圆环仍连通', 'D 档　·　海在东面')
  a += rect(54, 222, 1045, 846, 'url(#grid)') + north(1050, 295)
  a +=
    poly(deck.map(v.p), '#ead3a8', ink, 2.7) +
    dot(...c, 36 * q, light, ink, 3.2) +
    dot(...c, t.walkingRadius * q, 'none', '#cfe1d8', q * 4) +
    dot(...c, t.walkingRadius * q, 'none', jade, 2.5) +
    dot(...c, (t.shaftBodyDiameter / 2) * q, 'url(#stone)', ink, 3)
  for (let i = 0; i < 12; i++) {
    const u = 15 + 30 * i
    a += g(
      c[0],
      c[1],
      rect(24.5 * q, -4.9 * q, 2.8 * q, 9.8 * q, '#749578', ink, 1.65, 9) +
        repeat(
          5,
          (j) =>
            dot(26 * q, (j - 2) * q * 1.8, 6, light, jade, 1.4) +
            dot(26 * q, (j - 2) * q * 1.8, 2.3, gold),
        ),
      u,
    )
  }
  a +=
    dot(...c, 132, paper, ink, 1.5) +
    mid(c[0], c[1] - 33, '白塔', 33, ink, 650, 'serif') +
    mid(c[0], c[1] + 15, '环廊外径 72 m', 20) +
    mid(c[0], c[1] + 54, '+800.6', 20, dim)
  a +=
    poly(
      [
        [38, -5],
        [50, -5],
        [50, 5],
        [38, 5],
      ].map(v.p),
      'url(#joint)',
      dim,
      1.3,
    ) + rect(v.X(41), v.Y(-3), q * 6, q * 6, light, red, 2)
  a += dot(...v.p([44, -1.5]), 4, red) + dot(...v.p([44, 1.5]), 4, red)
  for (let i = -1; i <= 1; i++)
    a += line(v.X(37.5 + i * 0.54), v.Y(-1.6), v.X(37.5 + i * 0.54), v.Y(1.6), ink, 1)
  for (const sign of [-1, 1])
    a += line(v.X(36), v.Y(sign * 0.8 * state), v.X(36), v.Y(sign * (1.6 + 0.8 * state)), red, 6)
  if (state === 2) a += arrow(v.X(31), c[1], v.X(40.4), c[1], red, 3)
  a +=
    vertical(v.X(54), v.Y(-15), v.Y(15), '30 m') +
    dimLine(v.X(36), v.X(51), v.Y(-18), '15 m') +
    dimLine(v.X(38), v.X(50), v.Y(18.3), '净深约 12 m') +
    ruler(90, 1039, q, 139) +
    right(1071, 1042, '留白 6 × 6 m　/　门口 2 m　/　栏前 1 m', 18, ink)
  a += block(1130, 168, 496, '02', '门袋与踏步', '门面　1 : 64')
  const x = 1378,
    y = 524,
    r = 4000 / 64,
    H = r * t.doorHeight,
    W = (r * t.doorClear) / 2
  a += rect(1156, 242, 444, 352, 'url(#grid)') + rect(x - W, y - H, W * 2, H, light, dim)
  for (const sign of [-1, 1]) {
    const start = x + (sign < 0 ? -W : 0) + (sign * state * W) / 2
    a +=
      rect(start, y - H, W, H, 'url(#glass)', ink, 2.4) +
      line(start + W / 2, y - H, start + W / 2, y, gold, 3) +
      line(start, y - r, start + W, y - r, gold, 3)
  }
  a += human(x + 6, y, t.human * r) + dimLine(x - W, x + W, 586, '净宽 ' + fmt(t.doorClear, 2) + ' m')
  a += block(1130, 645, 496, '03', '从花园走下三级', '剖面　1 : 50')
  a += label(1148, 752, '+800.60', 19, jade, 650) + label(1476, 824, '+800', 19, jade, 650)
  const stairs = [
    [1150, 824],
    [1311, 824],
    [1311, 840],
    [1354.2, 840],
    [1354.2, 856],
    [1397.4, 856],
    [1397.4, 872],
    [1604, 872],
  ]
  a +=
    poly([...stairs, [1604, 911], [1150, 911]], 'url(#stone)', ink, 2) +
    human(1260, 824, 136) +
    rail(1550, 872, 54, 88)
  a +=
    label(1130, 960, '每级高 200 mm，踏面深 540 mm', 19, ink, 650) +
    words(1130, 1007, '门扇收入墙袋，环廊不截断。门高 4.2 米和栏高 1.1 米为细部提案。', 24, 19)
  return sheet(
    m,
    'L6 · A',
    '东门开合',
    '露台尺寸已选　 /　' + m.device.states[state],
    a,
    '宽与外挑按东切线量取。中线净深约 12 米，靠弧边逐渐收窄。承重和风环境另验。',
  )
}

export function yard(m, { data }, state) {
  const yard = data.tower.yard
  const v = viewport(88, 262, 892, 757, yard.survey)
  const xz = ([r, s]) => [
    182.4 + Math.cos(Math.PI / 9) * r - Math.sin(Math.PI / 9) * s,
    -5.89259259 + Math.sin(Math.PI / 9) * r + Math.cos(Math.PI / 9) * s,
  ]
  let a = block(54, 168, 961, '01', '展场步行距离', '场地 96 × 174 m　·　试排框不代表船长')
  a +=
    rect(54, 222, 961, 842, 'url(#grid)') +
    north(972, 274) +
    poly(yard.survey.map(v.p), '#eee3c9', ink, 2)
  for (const f of yard.fixtures)
    a += dot(
      ...v.p(f.xz),
      f.kind.includes('树') ? 9 : 5,
      f.kind.includes('树') ? '#64835d' : gold,
      ink,
      1,
    )
  const trace = (key) => {
    const path = yard[key].legs.flatMap((r) => data.routes[r].graphLink)
    const on = key === 'before' ? state !== 2 : state === 2
    return poly(path.map(v.p), 'none', on ? jade : dim, on ? 9 : 2, false, on ? '' : '5 5')
  }
  for (const r of [313, 327])
    a += poly(
      [
        [r, -55],
        [r, 55],
      ]
        .map(xz)
        .map(v.p),
      'none',
      ink,
      2,
      false,
    )
  if (state === 0)
    a += poly(
      [
        [302, -48],
        [338, -48],
        [338, 48],
        [302, 48],
      ]
        .map(xz)
        .map(v.p),
      'url(#cut)',
      red,
      2,
    )
  if (state === 1)
    for (const r of [313, 327]) for (const s of [-29, 0, 29]) a += dot(...v.p(xz([r, s])), 8, red)
  a += trace('after') + trace('before') + ruler(90, 1032, v.px, 156)
  for (const [k, i] of [
    ['westyard', 1],
    ['east', 2],
  ]) {
    const xy = k === 'westyard' ? data.routes.market0.graphLink[0] : data.routes.market3.graphLink.at(-1)
    a += index(...v.p(xy), i)
  }
  a += right(980, 1033, state === 2 ? '直穿 80 m，少走 154 m' : '经北廊 234 m', 20, ink, 650)
  a +=
    block(1063, 168, 563, '02', '同一座院子，两条路', '图 21') +
    margin(
      [
        ['西阶', '山腹斜行舱在西阶下客。船还在时沿北廊走，树池、旧展签和小摊都在步线外。'],
        ['东口', '升空后先留出作业时间。封好旧轨和空托座，再把路牌翻向中庭，北廊继续通行。'],
      ],
      1063,
      260,
      563,
      160,
    )
  a += block(1063, 590, 563, '03', '旧轨补平', '局部剖切')
  a += rect(1086, 814, 513, 71, 'url(#stone)', ink, 2)
  for (const x of [1204, 1427]) a += rect(x, 778, 48, 58, ink) + rect(x - 7, 773, 62, 10, gold, ink)
  if (state === 2) a += rect(1086, 762, 513, 12, 'url(#deck)', ink, 2) + human(1340, 762, 102)
  else a += line(1086, 765, 1599, 765, red, 3, '8 7')
  a +=
    label(1063, 939, state === 2 ? '补板合拢　 /　允许步行' : '托座未封　 /　保留绕行', 21, red, 650) +
    words(
      1063,
      991,
      '图上只核对地面通行。归航号的外形、尺寸、移展路径与升空净空仍待下一次船体设计确认。',
      26,
      19,
    )
  return sheet(
    m,
    'L6 · A',
    '离场前后',
    '剧情空间提案　 /　' + m.device.states[state],
    a,
    '谷底迫降旧址与山城展场分开。此图只比较行人路线，不限定归航号尺寸。',
  )
}

export function car(m, book, state) {
  const [name, w, d, h, door, entry, trigger, feedback, reset] = m.car,
    freight = m.key === 'carE'
  const px = 125,
    W = w * px,
    H = h * px,
    Z = d * px,
    L = door * px,
    x = 323 - W / 2,
    base = 680
  let a = block(54, 168, 982, '01', '厢内净尺寸', '正面　 /　1 : 32')
  a +=
    rect(54, 225, 982, 553, 'url(#grid)') +
    rect(x - 10, base - H - 9, W + 20, H + 9, 'url(#stone)', ink, 2) +
    rect(x, base - H, W, H, '#dce8de', ink, 2) +
    rect(x + 12, base - H + 17, W - 24, H * 0.35, 'url(#glass)', ink, 2) +
    repeat(5, (i) =>
      line(
        x + 14 + ((W - 27) * i) / 4,
        base - H + 18,
        x + 14 + ((W - 27) * i) / 4,
        base - H + H * 0.35 + 16,
        ink,
        2.6,
      ),
    ) +
    rect(x - 19, base, W + 38, 17, ink) +
    line(x + 8, base - 105, x + W - 8, base - 105, gold, 6)
  if (!freight) a += human(323, base, px * 1.7)
  else a += rect(323 - 58, base - 82, 116, 82, 'url(#deck)', ink, 3) + gear(323, base - 160, 37)
  for (const sign of [-1, 1]) {
    const off = ((state === 1 ? 0 : 1) * L) / 2
    a += fade(
      0.83,
      rect(
        323 + (sign === 1 ? off : -off - L / 2),
        base - H + 3,
        L / 2,
        H - 3,
        state === 1 ? 'url(#glass)' : ink,
        gold,
        2,
      ),
    )
  }
  a +=
    vertical(x - 54, base - H, base, fmt(h) + ' m') +
    dimLine(x, x + W, 745, fmt(w) + ' m') +
    dimLine(323 - L / 2, 323 + L / 2, base - H - 30, '净开 ' + fmt(door) + ' m')
  // Long cabin plan is rotated so its depth is horizontal.
  const v = viewport(
      584,
      297,
      388,
      368,
      [
        [0, 0],
        [d, w],
      ],
      px,
    ),
    u = v.px
  a +=
    rect(v.X(0), v.Y(0), d * u, w * u, 'url(#joint)', ink, 4) +
    line(v.X(0), v.Y((w - door) / 2), v.X(0), v.Y((w + door) / 2), paper, 7) +
    line(v.X(d), v.Y((w - door) / 2), v.X(d), v.Y((w + door) / 2), paper, 7) +
    arrow(v.X(0) - 12, v.Y(w / 2), v.X(d) + 12, v.Y(w / 2), jade, 3) +
    dimLine(v.X(0), v.X(d), v.Y(w) + 49, fmt(d) + ' m') +
    mid(783, 271, '厢内俯视　1 : ' + v.ratio, 17, dim)
  if (!freight)
    for (const z of [0.31, w - 0.31])
      a += repeat(Math.max(1, Math.floor((d - 0.76) / 0.68)), (i) =>
        rect(v.X(0.4 + i * 0.68), v.Y(z - 0.19), u * 0.5, u * 0.38, 'url(#deck)', ink, 1.2),
      )
  a += block(1077, 168, 549, '02', name, freight ? '限货' : '乘降')
  a += margin(
    [
      [entry, trigger],
      ['靠站', feedback],
      ['未能发车', reset],
    ],
    1077,
    261,
    546,
    166,
  )
  a += block(54, 805, 1572, '03', '途经高程', '高程示意　/　横轴按途经次序等距排列')
  const stations = m.paths.flatMap((q, i) => (i ? q.slice(1) : q))
  const z = stations.map((p) => p[2]),
    low = Math.min(...z),
    high = Math.max(...z)
  const coords = z.map((h, i) => [
    134 + (i * 1403) / (z.length - 1),
    1019 - (100 * (h - low)) / (high - low),
  ])
  a += poly(coords, 'none', ink, 3, false)
  for (const [i, [X, Y]] of coords.entries())
    a +=
      dot(X, Y, 7, i === Math.round((state * (z.length - 1)) / 2) ? red : jade, light, 1.8) +
      mid(X, Y + (i % 2 ? 31 : -17), alt(z[i]), 16, ink, 600)
  return sheet(
    m,
    'L6 · A',
    '换乘剖面',
    '各站标高取自图 04　/　单位 m',
    a,
    '车厢与设备为尺度提案。折线含接近段，塔内线终点为露台。索线弧垂、载荷与运行净空另验。',
  )
}

function stairLine(ss) {
  let x = 0,
    walk = [[0, ss[0].start]]
  for (const s of ss) {
    if (!s.risers) {
      x += s.length
      walk.push([x, s.end])
    } else {
      let k = 0
      for (const [, run, n] of s.pieces) {
        if (!n) {
          x += run
          walk.push([x, stairLevel(s, k)])
        } else
          for (let i = 0; i < n; i++) {
            walk.push([x, stairLevel(s, ++k)])
            if (i < n - 1) {
              x += s.pitch
              walk.push([x, stairLevel(s, k)])
            }
          }
      }
    }
  }
  return walk
}

export function bridge(m, book, state) {
  const ss = m.segments,
    first = ss[0],
    count = sum(ss.map((s) => s.risers)),
    fold = m.kind === 'fold'
  let a = block(
    54,
    168,
    1022,
    '01',
    fold ? '转向平台与净宽' : '桥面投影',
    fold ? '按原街宽折回' : '沿桥轴展开',
  )
  a += rect(54, 218, 1022, 367, 'url(#grid)')
  if (fold) {
    const width = first.width,
      run = first.length,
      freight = first.reservedForFreight
    const v = viewport(139, 269, 868, 251, [
      [0, 0],
      [run, width],
    ])
    const W = v.px * run,
      usable = width - freight
    a += rect(v.X(0), v.Y(0), W, width * v.px, light, ink, 2)
    for (let i = 0; i < 3; i++) {
      const row = first.pieces.slice(i * 4 + 1, i * 4 + 4),
        reverse = i === 1
      const z = ((i + 0.5) * usable) / 3,
        h = first.clearWidth
      let x = 2.35
      for (const [, size, n] of reverse ? row.toReversed() : row) {
        a += rect(v.X(x), v.Y(z - h / 2), size * v.px, h * v.px, n ? '#d4c29c' : 'url(#joint)', ink, 1.6)
        if (n)
          a += repeat(n, (j) =>
            line(
              v.X(x + j * first.pitch),
              v.Y(z - h / 2),
              v.X(x + j * first.pitch),
              v.Y(z + h / 2),
              ink,
              1,
            ),
          )
        x += size
      }
      a += arrow(v.X(reverse ? run - 1.4 : 1.4), v.Y(z), v.X(reverse ? 1.4 : run - 1.4), v.Y(z), red, 3)
    }
    a +=
      line(v.X(run - 1.4), v.Y(usable / 6), v.X(run - 1.4), v.Y(usable / 2), red, 3) +
      line(v.X(1.4), v.Y(usable / 2), v.X(1.4), v.Y((usable * 5) / 6), red, 3)
    if (freight)
      a +=
        rect(v.X(0), v.Y(usable), W, freight * v.px, 'url(#deck)', ink, 1.4) +
        arrow(v.X(0.3), v.Y(usable + freight / 2), v.X(run - 0.3), v.Y(usable + freight / 2), sea, 3)
    a +=
      dimLine(v.X(0), v.X(run), 560, fmt(run, 3) + ' m') +
      vertical(v.X(0) - 24, v.Y(0), v.Y(width), width + ' m')
  } else {
    const width = first.width,
      l = sum(ss.map((s) => s.length)),
      px = 870 / l
    let x = 130
    for (const s of ss) {
      const w = s.length * px,
        z = width * px
      a += rect(x, 404 - z / 2, w, z, s.risers ? 'url(#deck)' : 'url(#joint)', ink, 2)
      if (w > 98) a += mid(x + w / 2, 363 - z / 2, s.risers ? s.risers + ' 级' : s.mode, 17, dim)
      x += w
    }
    a +=
      arrow(143, 404, 993, 404, red, 3) +
      dimLine(130, x, 536, fmt(l, 3) + ' m') +
      vertical(109, 404 - (width * px) / 2, 404 + (width * px) / 2, width + ' m')
  }
  const walk = stairLine(ss),
    p = viewport(
      137,
      756,
      850,
      209,
      walk.map(([x, y]) => [x, -y]),
    )
  const pts = walk.map(([x, y]) => p.p([x, -y]))
  a +=
    block(54, 639, 1022, '02', '步面纵剖', '沿步线展开　·　1 : ' + p.ratio) +
    poly([...pts, [pts.at(-1)[0], 1000], [pts[0][0], 1000]], 'url(#joint)', dim, 1.3) +
    poly(pts, 'none', ink, 2.8, false) +
    dimLine(p.X(0), p.X(walk.at(-1)[0]), 1055, fmt(walk.at(-1)[0], 3) + ' m') +
    label(89, 729, '起点 ' + alt(first.start), 18, red, 650) +
    right(1041, 729, '终点 ' + alt(ss.at(-1).end), 18, red, 650)
  a +=
    block(1112, 168, 514, '03', '走法与停点', '步行') +
    margin(
      [
        [
          '沿路计级',
          count +
            ' 级。' +
            (fold
              ? '同一街宽内折回两次，净梯宽 ' + first.clearWidth + ' 米。'
              : '坡与梯分开，端部平台保留。桥上不安排货车和人混走。'),
        ],
        [
          '边侧留空',
          fold
            ? first.carrier?.length
              ? '外侧 ' + first.reservedForFreight + ' 米留给直行货架。转角不设货门。'
              : '沿墙扶手折回，平台内角留空，交接窗布在末端。'
            : '桥端设一盏低位引路灯，灯壳退到扶手外，雨水经边沟汇到谷侧。',
        ],
        ['辨认方向', m.event.feedback],
      ],
      1112,
      266,
      514,
      169,
    )
  a +=
    block(1112, 774, 514, '04', '扶手收口', '局部剖切　1 : 20') +
    rect(1143, 1038, 436, 30, 'url(#stone)', ink, 2) +
    rect(1249, 854, 12, 184, ink) +
    rect(1240, 845, 32, 13, gold, ink, 1, 4) +
    rect(1260, 894, 23, 38, state === 2 ? '#edca77' : 'url(#glass)', ink, 2) +
    vertical(1199, 854, 1038, '0.92 m') +
    label(1319, 939, '灯槽贴外缘', 18, dim) +
    label(1319, 989, '扶手与石脚分开固定', 18, dim)
  return sheet(
    m,
    'L6 · A',
    '踏步与平台',
    '从起点向终点读图　/　单位 m',
    a,
    '展开长度按步面水平投影。折返图包含转向平台，通行宽度按单列读。',
  )
}

export function ferry(m, { data }, state) {
  const q = data.piers.find((p) => p.i === 132),
    px = 18,
    y = 439,
    x = 124,
    X = (t) => x + px * t
  const D = m.frame.depth,
    span = D + q.length
  let a = block(54, 168, 1572, '01', '从山巷入屋，向海登船', '旅客走长阶　 /　行李靠北轨')
  a +=
    rect(54, 213, 1572, 412, 'url(#grid)') +
    rect(X(D + 22), 223, 1600 - X(D + 22), 383, '#c3ddd3') +
    repeat(9, (i) =>
      path('M' + X(D + 22) + ' ' + (259 + i * 39) + 'q116 -17 234 0t240 0t240 0', light, 1.6),
    )
  a +=
    rect(x, y - (m.frame.width / 2) * px, D * px, m.frame.width * px, '#ebe4d2', ink, 3) +
    rect(X(D), y - (q.width / 2) * px, q.length * px, q.width * px, 'url(#deck)', ink, 2) +
    rect(X(span - 4.4), y - (q.cross / 2) * px, 4.4 * px, q.cross * px, 'url(#stone)', ink, 2.8)
  a += repeat(2, (i) =>
    repeat(8, (j) =>
      line(X(2 + i * 3.45 + j * 0.32), y - 28, X(2 + i * 3.45 + j * 0.32), y + 28, ink, 1),
    ),
  )
  a += repeat(2, (i) =>
    repeat(3, (j) => rect(X(6 + j * 2.3), y + (i ? 1 : -1) * 83 - 9, 34, 18, 'url(#deck)', ink)),
  )
  a += repeat(3, (i) =>
    repeat(12, (j) => line(X(D + 3 + 5 * i + j * 0.3), y, X(D + 3 + 5 * i + j * 0.3), y + 49, ink, 1.1)),
  )
  a +=
    arrow(x - 24, y, X(D - 1), y, red, 4) +
    arrow(X(D), y + 25, X(span - 2), y + 25, red, 4) +
    arrow(X(D + 1), y - 34, X(span - 3), y - 34, sea, 5)
  a +=
    rect(X(D - 3), y - 100, 41, 45, state === 2 ? sea : gold, ink, 2) +
    dimLine(x, X(D), 269, fmt(D) + ' m') +
    dimLine(X(D), X(span), 249, '至泊位端 ' + q.length + ' m') +
    vertical(X(span) + 26, y - (q.cross / 2) * px, y + (q.cross / 2) * px, q.cross + ' m') +
    label(X(D + 2), 545, '下海 3 跑 · 每跑 12 级', 18, ink, 650) +
    label(X(D + 17), 350, '行李侧轨', 18, sea, 650) +
    right(X(span - 6), 556, '旅客出口', 18, red, 650)
  a += block(54, 663, 1105, '02', '沿入口轴剖开', '步面 1 : 80　 /　栈桥中段省略')
  const stairs = [
      [86, 788],
      [129, 788],
    ],
    scale = 25
  let u = 129,
    v = 788
  for (const [count, num, drop, tread, rest] of [
    [2, 8, 2.67, 0.32, 1.2],
    [3, 12, 6, 0.3, 1.4],
  ]) {
    if (num === 12) {
      u += 174
      stairs.push([u, v])
    }
    for (let i = 0; i < count; i++) {
      if (i) {
        u += rest * scale
        stairs.push([u, v])
      }
      for (let j = 0; j < num; j++) {
        v += (drop * scale) / (count * num)
        stairs.push([u, v])
        if (j < num - 1) {
          u += tread * scale
          stairs.push([u, v])
        }
      }
    }
  }
  a +=
    poly([...stairs, [1088, v], [1088, v + 11], [86, v + 11]], 'url(#rock)', dim, 1.2) +
    poly([...stairs, [1088, v]], 'none', ink, 3, false) +
    rect(824, 953, 17, 91, paper) +
    path('M822 980l18 18-18 18 18 18', ink, 1.7) +
    line(716, v + 53, 1140, v + 53, sea, 3) +
    human(110, 788, 42.5) +
    human(357, 855, 42.5) +
    human(969, v, 42.5) +
    label(162, 771, '街口 +10.80', 18) +
    label(322, 813, '候船席 +8.13', 18) +
    label(893, 927, '栈桥 +2.13', 18)
  a +=
    block(1200, 663, 426, '03', '靠泊时序', '东渡口') +
    margin(
      [
        ['先报潮', '航次变化先翻航牌，山腰的报潮筒同步。乘客先留在门内等候。'],
        ['再放行', '靠船端确认后，行李走侧轨，旅客从候船席下阶。高低潮另算。'],
      ],
      1200,
      757,
      426,
      170,
    )
  return sheet(
    m,
    'L6 · D',
    '渡口与靠泊',
    '港镇候船屋　/　' + m.device.states[state],
    a,
    '栈桥取岸线方案。水面是海拔参考，载具吃水、潮汐与泊位不在本图核验范围内。',
  )
}
