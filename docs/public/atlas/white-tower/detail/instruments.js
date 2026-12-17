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
import { human, rail, gear, tree, bell, lantern } from './drawing.js'
import { person } from './model.js'
import { clamp } from './geometry.js'

// Draw inside the dimensioned frontal envelope. Y grows from the top of the object.
function instrument(d, s) {
  const w = d.width * 200,
    h = d.height * 200,
    y = h - 200 * d.touch,
    midX = w * 0.5
  const wood = '#9d5833',
    bronze = 'url(#gold)',
    state = s === 2 ? jade : s === 1 ? gold : red
  const metal = (x, z, u, v, c = bronze) => rect(x, z, u, v, c, ink, 2.4, 2)
  const screw = (x, z) => dot(x, z, 4.6, gold, ink, 1.6) + line(x - 2, z + 1, x + 2, z - 1, ink, 1.8)
  const plate = (x, z, u, v, c = ink) =>
    metal(x, z, u, v, c) + screw(x + 9, z + 9) + screw(x + u - 9, z + v - 9)
  const beams = (c = wood) =>
    [0.06, 0.88]
      .map(
        (k) =>
          rect(w * k, 1, w * 0.06, h - 3, c, ink, 2) +
          metal(w * k - 4, h - 40, w * 0.06 + 8, 37, dim) +
          screw(w * k + w * 0.03, h - 26),
      )
      .join('') +
    metal(w * 0.01, 2, w * 0.98, 12, c) +
    metal(1, h - 14, w - 2, 13, 'url(#stone)')
  const stand = () =>
    metal(0.36 * w, y, w * 0.28, h - y, dim) +
    metal(0.12 * w, h - 24, w * 0.76, 24, 'url(#stone)') +
    repeat(4, (i) => rect(w * (0.4 + 0.06 * i), y + 32, 2, h - y - 64, gold))
  const bench = (level = y + 33) =>
    metal(3, level, w - 6, h - level - 2, 'url(#deck)') +
    plate(0, level, w, 24, wood) +
    metal(w * 0.04, h - 18, w * 0.92, 16, ink) +
    [0, 1].map((i) => metal(9 + i * (w - 32), level + 22, 14, h - level - 38, wood)).join('')
  let a = ''
  if (d.shape === 'dial') {
    const r = Math.min(w * 0.43, y * 0.89)
    a += stand() + rect(5, 2, w - 10, y + 1, '#3a6668', ink, 2.5, Math.min(w * 0.14, 18))
    a += g(
      midX,
      y,
      dot(0, 0, r, bronze, ink, 2.6) +
        dot(0, 0, 0.88 * r, dark, ink, 2) +
        repeat(24, (i) => g(0, 0, line(0, -r * 0.73, 0, -r * (i % 6 ? 0.82 : 0.91), gold, 2), 15 * i)) +
        dot(0, 0, r * 0.62, 'none', '#efe5c3', 1.2) +
        g(
          0,
          0,
          poly(
            [
              [0, -r * 0.78],
              [r * 0.1, -r * 0.12],
              [r * 0.38, 0],
              [r * 0.08, r * 0.14],
              [0, r * 0.55],
              [-r * 0.08, r * 0.14],
              [-r * 0.38, 0],
              [-r * 0.1, -r * 0.12],
            ],
            bronze,
            gold,
            1.4,
          ),
          -76 + s * 38,
        ) +
        dot(0, 0, r * 0.15, state, light, 1.4) +
        repeat(5, (i) => dot(Math.cos(i * 4.2) * r * 0.58, Math.sin(i * 4.2) * r * 0.58, 1.9, light)),
    )
  } else if (d.shape === 'scale') {
    const h0 = y - 18
    a += bench(y + 82) + metal(midX - 8, 0, 16, y + 81, ink) + dot(midX, 12, 9, state, ink, 2)
    a += g(
      midX,
      h0,
      metal(-w * 0.45, -4, w * 0.9, 10) +
        repeat(17, (i) => line((w * (i - 8)) / 22, 1, (w * (i - 8)) / 22, 7, ink, 1.5)) +
        [-1, 1]
          .map((i) =>
            g(
              i * w * 0.34,
              0,
              poly(
                [
                  [-28, 73],
                  [0, 5],
                  [28, 73],
                ],
                'none',
                ink,
                2,
              ) +
                path('M-42 72Q-39 97 0 97Q39 97 42 72Z', ink, 2, bronze) +
                (i === 1 || s ? rect(-18, 56, 36, 16, 'url(#deck)', ink, 1.8) : ''),
            ),
          )
          .join('') +
        metal(-45 + s * 30, -11, 22, 26),
      6 - s * 3,
    )
    a += dot(midX, h0, 13, bronze, ink, 2)
  } else if (d.shape === 'basket') {
    a +=
      beams(ink) +
      repeat(2, (i) =>
        g(55 + i * (w - 110), 0, gear(0, 52, 37, s * 30) + line(0, 89, 0, h - 31, ink, 4, '4 5')),
      )
    a +=
      rect(w * 0.27, 14, w * 0.46, 35, ink, gold, 2, 5) +
      dot(midX, 31, 11, s === 2 ? light : state, gold, 2)
    const b = h - 55 - s * 120
    a += g(
      midX,
      b,
      metal(-w * 0.39, 0, w * 0.78, 16, ink) +
        poly(
          [
            [-94, -87],
            [-72, 0],
            [72, 0],
            [94, -87],
          ],
          'url(#deck)',
          ink,
          2.2,
        ) +
        repeat(4, (i) => line(-73 - i * 5, -15 - i * 20, 73 + i * 5, -15 - i * 20, wood, 3)) +
        path('M-56 -89Q0 -156 56 -89', wood, 6) +
        repeat(7, (i) =>
          dot((i - 3) * 22, -85 - (i % 2) * 8, 13, i % 2 ? '#7d934a' : '#ba633c', ink, 1),
        ),
    )
    a += plate(w - 77, y - 21, 73, 42, dim) + dot(w - 40, y, 10, state, light, 2)
  } else if (['gong', 'bell', 'lamp'].includes(d.shape)) {
    a += beams() + metal(0, 12, w, 9) + line(midX, 17, midX, 53, ink, 4)
    if (d.shape === 'gong') {
      const r = Math.min(midX * 0.71, y * 0.72)
      a +=
        dot(midX, y, r, bronze, ink, 3) +
        dot(midX, y, r * 0.8, 'none', ink, 1.8) +
        dot(midX, y, r * 0.54, 'none', gold, 3) +
        dot(midX, y, 13, state, ink, 2) +
        line(midX - 47, y + 99, midX - (s === 1 ? 0 : 27), y + 7, wood, 8)
      if (s === 2) a += repeat(3, (i) => path(`M${w - 36 + 10 * i} ${y - 30}q17 24 0 60`, red, 2.4))
    } else if (d.shape === 'bell') {
      a += g(
        midX,
        49,
        bell(0, 49, 53) + line(0, 112, 0, y - 48, wood, 5) + rect(-11, y - 61, 22, 37, red, ink, 2, 4),
        s === 1 ? 14 : 0,
      )
    } else {
      a +=
        lantern(midX, h * 0.35, w * 0.29, s === 2) +
        metal(midX - 7, h * 0.57, 14, h * 0.36) +
        rect(midX - w * 0.24, y - 17, w * 0.48, 34, state, ink, 2, 7) +
        screw(midX, y)
    }
  } else if (d.shape === 'drum' || d.shape === 'slot') {
    a += stand() + plate(0, 1, w, y + 31, '#315762')
    a += repeat(4, (i) =>
      rect(
        18,
        19 + (i * (y - 38)) / 4,
        w - 36,
        (y - 38) / 4 - 3,
        i < s + 1 ? '#e1c489' : dim,
        ink,
        1,
        1,
      ),
    )
    a +=
      mid(midX, y * 0.48, s === 2 ? '到' : s === 1 ? '转' : '候', 23, ink, 700, 'serif') +
      metal(w * 0.21, y - 14, w * 0.58, 28) +
      metal(w * 0.28, y - 4, w * 0.44, 8, ink) +
      (s === 1
        ? rect(midX - 14, y - 29, 28, 28, 'url(#deck)', ink, 1.6)
        : dot(midX, y, 7, state, light, 1.5))
  } else if (d.shape === 'sail' || d.shape === 'net') {
    a += beams()
    const v = d.shape === 'net' ? h * 0.73 : h * (0.76 - 0.12 * s)
    a += poly(
      [
        [w * 0.12, 22],
        [w * 0.88, 22],
        [w * 0.88, v],
        [w * 0.12, v - 42],
      ],
      d.shape === 'net' ? 'url(#nets)' : '#e0c78b',
      ink,
      2.8,
    )
    a += repeat(5, (i) =>
      line((0.12 + i * 0.18) * w, 22, w * (0.12 + i * 0.18), v - 42 + 10 * i, ink, 1),
    )
    a +=
      gear(w * 0.84, y, 37, 26 * s) +
      line(w * 0.12, 23, w * 0.84, y, wood, 4) +
      dot(w * 0.84, y, 8, state, ink)
  } else if (d.shape === 'valve' || d.shape === 'gate') {
    a +=
      beams(dim) +
      metal(w * 0.22, 18, w * 0.16, h - 41, 'url(#glass)') +
      rect(0.23 * w, h * (0.76 - 0.22 * s), w * 0.14, h * (0.24 + 0.22 * s) - 25, sea) +
      repeat(13, (i) => line(0.24 * w, 36 + 17 * i, w * 0.3, 36 + 17 * i, ink, 1))
    if (d.shape === 'gate')
      a +=
        metal(w * 0.42, y - 21 - s * 13, w * 0.35, h - y, wood) +
        metal(w * 0.45, y - 16 - s * 13, w * 0.29, 16)
    else a += gear(w * 0.64, y, w * 0.195, s * 39)
    a += dot(w * 0.62, y, 9, state, ink, 2)
  } else if (d.shape === 'rope') {
    a += bench(y + 56) + beams(ink) + gear(midX, y, Math.min(y * 0.66, w * 0.25), 26 * s)
    a += repeat(3, (i) =>
      path(
        `M${w * 0.12} ${y - 49 - i * 5}Q${midX} ${y + 14 - i * 42} ${w * 0.88} ${y - 3 - i * 5}`,
        gold,
        4,
      ),
    )
    a += dot(midX, y, 14, state, ink, 2) + line(midX, y, midX + 40, y + 25, ink, 6)
  } else {
    a += bench(y + 34) + metal(0.05 * w, 1, 0.9 * w, y + 32, 'url(#deck)')
    if (['stamp', 'press'].includes(d.shape))
      a +=
        metal(midX - 11, 0, 22, y + 18) +
        plate(midX - 51, 4, 102, 21, wood) +
        metal(midX - 64, y - 5 + s * 12, 128, 17, ink)
    else a += plate(0, y - 24, w, 51, wood) + metal(w * 0.31 + s * 14, y - 10, w * 0.21, 25)
    a += dot(w * 0.76, y, 9, state, ink, 2)
  }
  return a
}

export function action(m, book, state) {
  const d = m.device,
    w = 200 * d.width,
    h = 200 * d.height,
    inv = book.byId[m.sample]
  const base = 792,
    x = 385 - w / 2,
    px = 200,
    left = 899
  let a = block(54, 168, 1090, '01', d.name + '　 /　操作正面与侧向伸手', '1 : 20')
  a +=
    rect(54, 219, 1090, 666, 'url(#grid)') +
    rect(83, base, 1032, 25, 'url(#stone)', ink) +
    g(x, base - h, instrument(d, state)) +
    vertical(x - 44, base - h, base, Math.round(1000 * d.height) + ' mm') +
    dimLine(x, x + w, 866, Math.round(1000 * d.width) + ' mm')
  const z = base - d.touch * px,
    X = left + d.reach * px
  a += rect(X, z - 13, Math.min(134, d.depth * px), base - z + 12, 'url(#joint)', ink, 1.5)
  // Elbow is the dimension origin. The arc indicates the chosen working radius.
  a +=
    human(left, base, person.height * px, ink, false, true) +
    vertical(left - 88, base - person.height * px, base, '1 700', dim) +
    line(left - 12, base - person.eye * px, 1110, base - person.eye * px, sea, 1.7, '6 7') +
    right(1104, base - person.eye * px - 11, '视线 1 580', 17, sea, 600)
  a +=
    poly(
      [
        [left + 14, base - 272],
        [left, base - person.elbow * px],
        [X, z],
      ],
      'none',
      red,
      9,
      false,
    ) +
    dot(left, base - person.elbow * px, 7, light, red, 3) +
    dot(X, z, 8, red, paper, 1.5) +
    dimLine(left, X, base - 384, Math.round(d.reach * 1000) + '') +
    vertical(1102, z, base, Math.round(d.touch * 1000) + '') +
    line(X, z, 1112, z, red, 1.4, '4 5')
  a += mid(921, 859, '肘点高 1 000　 /　触点 ' + Math.round(d.touch * 1000) + ' mm', 18, ink, 650)
  a += block(1180, 168, 446, '02', '来人、动作、反馈', m.event.time || '按状态')
  const event = m.event
  a += label(1180, 260, event.worker ? event.worker + '　/　' + event.task : '场地互动', 24, ink, 650)
  for (let i = 0; i < 3; i++) {
    const y = 326 + i * 190
    a +=
      index(1198, y - 7, i + 1, i === state ? red : dim) +
      label(1230, y, d.states[i], 21, i === state ? red : ink, 650)
    a += words(1180, y + 41, [event.trigger, event.feedback, d.reset][i], 21, 19, dim, 30)
  }
  a +=
    block(54, 926, 1090, '03', '落位与材料', '单位 mm') +
    label(54, 1006, d.materials, 21, ink, 600) +
    label(
      54,
      1050,
      '设备占地　' +
        Math.round(d.width * 1000) +
        ' × ' +
        Math.round(d.depth * 1000) +
        '　 /　正面留 1 200 操作带',
      19,
    ) +
    right(1144, 1006, '前伸 ' + Math.round(d.reach * 1000), 18, dim) +
    right(1144, 1050, '肘至触点 ' + Math.round(1000 * Math.hypot(d.reach, d.touch - 1)) + ' mm', 18, dim)
  a += block(1180, 926, 446, '04', '当前状态') + label(1180, 1026, d.states[state], 26, red, 650)
  const caption =
    m.key === m.sample
      ? '触点与站姿为游戏尺度提案。动作范围需在实机中复测。'
      : '同街代表作 ' + inv.key + '。本图展示该处道具，当前建筑不重复布置。'
  return sheet(
    { ...m, title: inv.title },
    'L7 · A',
    '人物与操作',
    '人体 1.70 m　 /　道具按米制绘制',
    a,
    caption,
  )
}

// Every address has its own threshold. The shared activity in the next plate
// belongs to a named sample building and is never copied into all its neighbours.
export function doorway(m, book, state) {
  const px = 200,
    f = m.family,
    u = m.w * px,
    H = m.h * px,
    X = 525 - u / 2,
    Y = 928
  const front = state === 0 ? 0 : state === 1 ? 0.54 : 1
  const { switchHeight: h, overhead, type, states } = m.opening
  const t = (m.rural ? '木格' : '铜边') + type
  let a = block(54, 168, 962, '01', t, '净开口　 /　1 : 20')
  a +=
    rect(54, 224, 962, 800, 'url(#grid)') +
    rect(X - 32, Y - H - 24, u + 64, H + 24, f.body, ink, 2) +
    rect(X, Y - H, u, H, '#d3e1da', ink, 2)
  a += rect(X - 43, Y - H - 19, u + 86, 10, f.tint, ink, 2)
  const panel = u / 2
  if (overhead) {
    const bands = Math.ceil(m.h / 0.38),
      pitch = H / bands
    a += clip(
      'up',
      X,
      Y - H,
      u,
      H,
      g(
        X,
        Y - H - H * front,
        repeat(
          bands,
          (i) =>
            rect(0, i * pitch, u, pitch - 2, i === 2 ? 'url(#glass)' : 'url(#deck)', ink, 2) +
            repeat(3, (j) => rect(17 + ((u - 52) * j) / 2, (i + 1) * pitch - 12, 18, 10, gold, ink, 1)),
        ),
      ),
    )
    if (state === 1) a += arrow(525, Y - 85, 525, Y - 225, red, 4)
  } else
    for (const sign of [-1, 1]) {
      const left = X + panel + sign * panel * front - (sign < 0 ? panel : 0)
      a += clip(
        'leaf' + (1 + sign),
        X,
        Y - H,
        u,
        H,
        rect(left, Y - H, panel, H, 'url(#deck)', ink, 3) +
          rect(left + 11, Y - H + 20, panel - 22, H * 0.4, 'url(#glass)', ink, 3) +
          repeat(3, (i) =>
            line(
              left + (panel * (i + 1)) / 4,
              Y - H + 20,
              left + (panel * (i + 1)) / 4,
              Y - H * 0.6,
              ink,
              3,
            ),
          ) +
          rect(left + (sign < 0 ? panel - 23 : 9), Y - px * h - 39, 14, 78, 'url(#gold)', ink, 2, 4),
      )
    }
  const touch = X + u + 17.5
  a +=
    rect(X + u + 7, Y - px * h - 49, 21, 98, ink, ink) +
    dot(touch, Y - px * h, 7, [dim, gold, jade][state], light, 1.5)
  const body = touch - 70
  if (state === 0)
    a +=
      human(body, Y, 340, dim, false, true) +
      poly(
        [
          [body + 14, Y - 272],
          [body, Y - 200],
          [touch, Y - px * h],
        ],
        'none',
        red,
        9,
        false,
      ) +
      dot(touch, Y - px * h, 6, light, red, 2)
  else a += human(state === 2 ? 525 : touch + 56, Y, 340, state === 2 ? ink : dim, true)
  a +=
    rect(82, Y, 930, 23, 'url(#stone)', ink, 2) +
    vertical(X - 61, Y - H, Y, Math.round(m.h * 1000) + ' mm') +
    dimLine(X, X + u, Y + 76, Math.round(m.w * 1000) + ' mm')
  a +=
    block(1060, 168, 566, '02', '触点和退让', m.key) +
    label(1060, 259, '门前宽 ' + m.lane.w + ' m　 /　门槛 ' + alt(m.y) + ' m', 21, ink, 600)
  const lines = [
    ['等候', '固定铜片设在右侧门颊，离地 ' + Math.round(h * 1000) + ' mm。按下后灯先转黄。'],
    [
      '开门',
      overhead
        ? '短侧墙只能留 ' +
          Math.round(m.opening.pocket * 1000) +
          ' mm，门扇分节上翻。上方留 380 mm，向里收 ' +
          Math.round(m.opening.needDepth * 1000) +
          ' mm。'
        : '双扇各向侧边收 ' +
          Math.round(m.w * 500) +
          ' mm，较短一侧有 ' +
          Math.round(m.opening.pocket * 1000) +
          ' mm。半开时保持等待。',
    ],
    [
      '通行',
      '开到止口后转绿。使用 600 mm 通行包络，门内余宽 ' +
        Math.round((m.w - 0.6) * 1000) +
        ' mm。离开后回位。',
    ],
  ]
  lines.forEach(([title, text], i) => {
    const y = 342 + i * 149
    a +=
      index(1077, y - 6, i + 1, state === i ? red : dim) +
      label(1110, y, title, 20, ink, 650) +
      words(1060, y + 38, text, 28, 18, dim, 29)
  })
  a +=
    block(1060, 793, 566, '03', '换层', '门后') +
    label(1060, 887, m.access.kind, 24, red, 650) +
    words(
      1060,
      930,
      '从门前到主地坪的高差 ' +
        fmt(Math.abs(m.y - m.lot.base), 3) +
        ' m。' +
        (m.access.shaft?.x != null ? '室外穿行厢在抵达门口前完成换层。' : '行人离开门区后再转向。') +
        '设备与门扇的三维碰撞需实机复验。',
      27,
      19,
      dim,
      30,
    )
  return sheet(
    m,
    'L7 · 门',
    '入户动作',
    '净尺寸 mm　/　' + states[state],
    a,
    '收纳按入口所在的直墙段量取。表中仅核对建筑外轮廓，门顶梁、轨道与实际碰撞待模型复核。',
  )
}
