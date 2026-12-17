import {
  ink,
  dim,
  red,
  jade,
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
// Full-size trim. Coordinates below are millimetres, mapped to four units/mm.
// The same retaining pin can be removed from the service side of every variant.
const fittings = {
  dial: ['刻盘转柄', 86, 30, 10, 64, '轮缘留浅齿。拇指沿刻线转动，弹珠落入定位槽。'],
  rope: ['试轮摇柄', 108, 32, 12, 78, '握套绕销轴空转，绳结到白线时止动片落下。'],
  scale: ['游砣指钮', 68, 25, 8, 42, '按住小钮平移，铜砣底面贴合尺梁刻度。'],
  basket: ['提篮联锁闩', 116, 32, 12, 64, '栅门推到底，短销才能入槽。上层白灯与销轴回位联动。'],
  drum: ['报潮叶片轴', 88, 28, 10, 54, '拨片带轴转动，琴簧贴齿，转过一格发出一声轻响。'],
  gate: ['提闸拉耳', 104, 30, 10, 76, '拉耳沿竖向滑槽上提，触底处换成耐水垫。'],
  bell: ['拉铃绳扣', 72, 26, 8, 64, '绳头压在内侧楔片下，外露一圈软套。'],
  lamp: ['挡风片滑钮', 64, 25, 8, 40, '隔着木钮推开挡风片，金属边藏在滑槽内。'],
  valve: ['旁阀握柄', 100, 32, 12, 76, '握柄转动一小段后限位，松手靠回弹片关小。'],
  gong: ['敲片木槌', 122, 26, 8, 86, '短轴固定软头，槌柄挂在回位绳上。'],
  net: ['穿网梭柄', 96, 27, 8, 64, '梭头内收，绳线从两侧圆角槽滑出。'],
  sail: ['帆索止动柄', 120, 32, 12, 78, '短行程压下棘爪，帆索停在最近的一齿。'],
  slot: ['插槽拨舌', 74, 24, 8, 42, '拨舌向内收，插牌落入下方的回收匣。'],
  stamp: ['压印柄', 101, 34, 12, 66, '印柄下压靠木套限位。拿开货物后印面抬起。'],
  press: ['木模压把', 124, 36, 12, 79, '木套两端留指位，敲框时压把贴住砂面。'],
  tray: ['抽筛拉手', 116, 32, 10, 84, '横向抽拉，竹框两边各有一块行程挡木。'],
  box: ['回位铜闩', 94, 30, 10, 58, '短销落入内槽，背面的牌片随之翻转。'],
}
// Families share a removable axle. The fixture, surface, stops and gesture
// belong to the individual tool. Surrounding guides are shown as context.
const mechanisms = {
  dial: ['定位盘', '转动'],
  valve: ['止回盘', '回转'],
  drum: ['分度齿', '拨转'],
  rope: ['轮毂', '摇转'],
  stamp: ['压簧座', '下压'],
  press: ['压簧座', '下压'],
  gate: ['止水槽', '上提'],
  scale: ['刻度尺', '移砣'],
  lamp: ['端挡', '平推'],
  box: ['簧舌', '推闩'],
  basket: ['联锁座', '插销'],
  bell: ['绳扣', '下拉'],
  sail: ['止索齿', '压紧'],
  net: ['梭眼', '穿线'],
  gong: ['软槌头', '轻敲'],
  tray: ['抽挡', '抽出'],
  slot: ['回位槽', '按入'],
}

export function fitting(m) {
  const { shape } = m.device
  const [name, L, D, pin, depth, txt] = fittings[shape]
  const [mount, gesture] = mechanisms[shape]
  return { name, L, D, pin, depth, txt, mount, gesture }
}
export function fittingFits(m) {
  const { L, D, pin, depth, gesture, mount } = fitting(m),
    d = m.device
  return (
    pin >= 6 &&
    D - pin >= 12 &&
    D * 2 < L &&
    depth > D &&
    depth <= d.depth * 1000 &&
    L < d.width * 1000 &&
    d.touch * 1000 - D / 2 > 0 &&
    d.touch * 1000 + D / 2 < d.height * 1000 &&
    !!(gesture && mount)
  )
}

function mounting(m, x, y, l, r) {
  const { shape } = m.device,
    { mount, gesture } = fitting(m)
  const end = x + l - r,
    start = x + r,
    c = x + l / 2
  let back = '',
    front = '',
    dir = ''
  if (['dial', 'valve', 'drum', 'rope'].includes(shape)) {
    const n = { dial: 24, valve: 12, drum: 16, rope: 8 }[shape]
    back =
      dot(start, y, 94, 'url(#joint)', ink, 2.3) +
      dot(start, y, 70, paper, dim, 1.6) +
      repeat(n, (i) =>
        g(start, y, line(0, -90, 0, i % 4 ? -79 : -70, i % 4 ? ink : red, i % 4 ? 2 : 4), (i * 360) / n),
      ) +
      dot(start, y - 81, 5, red)
    front = repeat(6, (i) =>
      line(end - 23 - i * 8, y - r * 0.61, end - 23 - i * 8, y + r * 0.61, ink, 1.65),
    )
    dir = path('M897 421a44 44 0 1 1 54 4', red, 3) + arrow(972, 411, 951, 426, red, 2, 12)
  } else if (['stamp', 'press', 'gate'].includes(shape)) {
    for (const p of [start, end]) {
      back +=
        rect(p - 19, y - 96, 38, 195, 'url(#joint)', ink, 2, 5) +
        rect(p - 7, y - 87, 14, 172, dim, ink, 2, 6)
      if (shape !== 'gate')
        back += poly(
          Array.from({ length: 8 }, (_, i) => [
            p + 17 * (i % 2 ? 1 : -1),
            y + r + 2 + (i * (91 - r)) / 7,
          ]),
          'none',
          gold,
          3,
          false,
        )
    }
    front = repeat(2, (i) =>
      rect(x + r * 1.55 + (l - r * 3.1 - 21) * i, y - r + 5, 21, 2 * r - 10, 'url(#gold)', ink, 1.5, 3),
    )
    dir = shape === 'gate' ? arrow(930, 432, 930, 351) : arrow(930, 351, 930, 432)
  } else if (['scale', 'lamp', 'box', 'basket'].includes(shape)) {
    back =
      rect(x - 85, y - 20, l + 170, 40, 'url(#joint)', ink, 2, 8) +
      rect(x - 73, y - 6, l + 146, 12, dim, ink, 1.2, 6)
    if (shape === 'scale')
      back +=
        repeat(33, (i) =>
          line(
            x - 64 + ((l + 128) * i) / 32,
            y + r + 33,
            x - 64 + ((l + 128) * i) / 32,
            y + r + (i % 4 ? 23 : 12),
            ink,
            1.8,
          ),
        ) +
        poly(
          [
            [c - 6, y + r],
            [c + 6, y + r],
            [c, y + r + 18],
          ],
          red,
        )
    else back += rect(x + l + 60, y - 35, 30, 70, 'url(#cut)', ink, 1.8, 3)
    front = repeat(5, (i) => rect(c - 23 + i * 10, y - r * 0.57, 5, r * 1.14, ink, ink, 1, 2.4))
    dir = arrow(876, 383, 982, 383)
  } else if (['bell', 'sail', 'net', 'gong'].includes(shape)) {
    back =
      path('M' + (start - 40) + ' ' + (y - 93) + 'q-56 94 4 184', ink, 13) +
      path('M' + (start - 40) + ' ' + (y - 93) + 'q-56 94 4 184', gold, 9, 'none', '5 4')
    const pitch = (l - 4 * r) / 8
    front = repeat(8, (i) =>
      line(x + r * 2 + pitch * i, y - r + 9, x + r * 2 + pitch * (i + 1), y + r - 9, dim, 3),
    )
    dir = shape === 'net' ? arrow(876, 383, 982, 383) : arrow(930, 351, 930, 432)
  } else {
    back = rect(x - 18, y - r - 18, l + 36, 2 * r + 36, 'url(#joint)', ink, 2, 16)
    for (const p of [start, end]) front += rect(p - 8, y - r + 2, 16, r * 2 - 4, 'url(#gold)', ink, 1.4)
    dir =
      dot(930, 384, 37, 'none', red, 2.4) +
      (shape === 'tray'
        ? dot(930, 384, 10, red)
        : line(913, 367, 947, 401, red, 4) + line(913, 401, 947, 367, red, 4))
  }
  return { back, front: front + dir + mid(930, 480, mount + ' · ' + gesture, 17, red, 650) }
}

export function grip(m, book) {
  const inv = book.byId[m.sample],
    { name, L, D, pin, depth, txt } = fitting(m)
  const r = 2 * D,
    l = L * 4,
    x = 545 - l / 2,
    y = 413,
    c = gold
  const assembly = mounting(m, x, y, l, r)
  let a = block(54, 168, 1038, '01', name + '　 /　正面', '1 : 1　 /　mm')
  a +=
    rect(54, 227, 1038, 368, 'url(#grid)') +
    assembly.back +
    rect(x, y - r, l, r * 2, 'url(#gold)', ink, 3, r) +
    rect(x + 2 * D, y - r + 8, l - D * 4, 2 * r - 16, 'url(#deck)', ink, 2.4, 5)
  a += assembly.front
  for (const end of [x + r, x + l - r])
    a +=
      dot(end, y, r - 4, c, ink, 2) +
      dot(end, y, 2 * pin, light, ink, 2.7) +
      line(end, y - r - 20, end, y + r + 21, red, 1, '6 5')
  a +=
    line(115, y, 1005, y, red, 1.3, '7 6') +
    dimLine(x, x + l, 294, L + ' mm') +
    vertical(x - 122, y - r, y + r, D + ' mm') +
    mid(
      541,
      560,
      '双端销孔　Ø ' + pin + '　　孔心距　' + (L - D) + '　　外缘圆角　R ' + D / 2,
      18,
      dim,
      600,
    )
  a += block(54, 634, 1038, '02', '过轴心剖面', '1 : 1　 /　mm')
  const left = 541 - depth * 2,
    high = 853
  a +=
    rect(54, 686, 1038, 374, 'url(#grid)') +
    rect(left - 72, 717, 72, 271, 'url(#stone)', ink, 2) +
    rect(left, high - r, depth * 4, r * 2, 'url(#cut)', ink, 2.5, 8) +
    rect(left + 4 * (depth - D), high - r, D * 4, r * 2, 'url(#gold)', ink, 2.5, 9) +
    rect(left - 59, high - 2 * pin, depth * 4 + 59, 4 * pin, light, ink, 2.4) +
    rect(left - 61, high - 2 * pin + 3, depth * 4 + 62, 4 * pin - 6, dim, ink, 1.6) +
    line(left - 100, high, left + 4 * depth + 36, high, red, 1.4, '7 6') +
    dimLine(left, left + depth * 4, 757, depth + ' mm') +
    vertical(left + depth * 4 + 53, high - 2 * pin, high + 2 * pin, 'Ø ' + pin) +
    mid(562, 1020, '固定座　 /　背侧抽销　 /　可换握套', 18, dim)
  a +=
    block(1130, 168, 496, '03', '手部接触', '节点提案') +
    label(1130, 265, m.device.name, 27, ink, 650) +
    words(1130, 318, txt, 24, 20, dim, 33) +
    label(1130, 465, '安装中心', 19, red, 600) +
    label(1130, 514, Math.round(m.device.touch * 1000) + ' mm　／　距站立面', 23, ink, 600) +
    label(1130, 616, '装配次序', 19, red, 600) +
    words(
      1130,
      663,
      '先固定背座，再装销轴和外套。留一侧供抽销，接触处圆滑收口。孔径标称值尚未加入配合公差。',
      24,
      19,
      dim,
      31,
    ) +
    label(1130, 862, '原寸校尺', 19, red, 600) +
    rect(1130, 900, 400, 16, light, ink, 1.7) +
    repeat(5, (i) => rect(1130 + i * 80, 900, 40, 16, ink)) +
    label(1130, 947, '0', 17, ink) +
    right(1530, 947, '100 mm', 17, ink) +
    words(
      1130,
      1005,
      'A3 横向，100% 原寸打印。用直尺复核上方 100 mm 校尺，屏幕显示随缩放变化。',
      24,
      18,
      dim,
      28,
    )
  return sheet(
    { ...m, title: inv.title },
    'L7 · B',
    name,
    '接触件拆解　 /　毫米',
    a,
    '节点用来确定造型、手位与操作方向。未计制造公差与真实机械载荷。',
  )
}
