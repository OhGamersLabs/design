'use strict'
let data, book
const $ = (id) => document.getElementById(id)
const icons = {
  ruler: 'M2 15 15 2l7 7-13 13zM6 11l3 3M10 7l2 2M14 3l3 3',
  menu: 'M3 6H21M3 12H21M3 18H21',
  back: 'M15.5 5 8.5 12 15.5 19',
  next: 'M8.5 5 15.5 12 8.5 19',
  layers: 'M2 7 12 2 22 7 12 12ZM2 12l10 5 10-5M2 17l10 5 10-5',
  help: 'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 0 1 19 0zM9 9a3 3 0 0 1 6 0c0 2-3 2-3 5M12 17v.5',
  export: 'M12 3v12M7 10l5 5 5-5M4 14v6h16v-6',
  close: 'M6 6l12 12M6 18 18 6',
  focus: 'M4 4h16v16H4ZM6.5 6.5h8V17h-8ZM17.2 7h.5m-.5 3h.5m-.5 3h.5',
  fit: 'M5 2h14v20H5ZM8 8h8m-8 4h8m-8 4h4',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM15.5 15.5 21 21',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  screen: 'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',
  print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M7 14h10v7H7ZM17.3 11.7h.7',
}
for (const el of document.querySelectorAll('[data-icon]'))
  el.insertAdjacentHTML(
    'afterbegin',
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[el.dataset.icon] + '"/></svg>',
  )
const chapter = [
  ['L3', '山海与聚落', ['01']],
  ['L3.5', '街坊关系', ['02']],
  ['L4', '主城规划', ['03', '04', '05', '06', '29']],
  ['L4', '山下与海边', ['24', '25']],
  ['L5', '塔庭与西鞍', ['07', '08', '09', '22', '23']],
  ['L5', '北麓与瓷阶', ['10', '11', '12', '13']],
  ['L5', '悬街与展场', ['14', '20', '21']],
  ['L5', '东坡与海岸', ['15', '16', '27']],
  ['L5', '南肩与桥阶', ['17', '18', '19', '26', '28']],
]
const dct = {
  relief: '坡地与底色',
  contour: '等高线',
  grid: '定位十字',
  water: '溪流',
  street: '道路与院场',
  building: '建筑体量',
  planting: '植被',
  labels: '地点与编号',
  neighbourhood: '街坊范围',
  routes: '主要走法',
  steps: '坡道与台阶',
  freight: '分道货运',
  transit: '公共交通',
  walk: '绿色 · 活动范围',
  back: '红色 · 景观范围',
  'route-morning': '清晨交货',
  'route-day': '午后换班',
  'route-dusk': '傍晚放学',
  'route-night': '入夜观星',
  rooms: '入口层与设施',
  furniture: '庭院设施',
  section: '补充剖面',
  moored: '在展 · 绕行旧路',
  departed: '离场 · 直穿新路',
  shore: '礁石',
  fold: '折返梯',
  stage: '6 × 6 m 表演位置',
  dayview: '昼间视线',
  nightview: '夜间视线',
  air: '塔外定位线',
}
const modes = {
  '05': [
    ['叠看', ['walk', 'back']],
    ['活动', ['walk']],
    ['景观', ['back']],
  ],
  '06': [
    ['全天', ['route-morning', 'route-day', 'route-dusk', 'route-night']],
    ['晨', ['route-morning']],
    ['午', ['route-day']],
    ['暮', ['route-dusk']],
    ['夜', ['route-night']],
  ],
  14: [
    ['摊廊 386', '14'],
    ['屋顶 393', '20'],
  ],
  20: [
    ['摊廊 386', '14'],
    ['屋顶 393', '20'],
  ],
  21: [
    ['叠看', ['moored', 'departed']],
    ['在展', ['moored']],
    ['离场', ['departed']],
  ],
  23: [
    ['东门开', ['open-door']],
    ['东门关', ['closed-door']],
  ],
  29: [
    ['叠看', ['dayview', 'nightview']],
    ['白天', ['dayview']],
    ['夜间', ['nightview']],
  ],
}
let sid = '',
  serial = 0,
  plate = $('plate'),
  canvas = $('canvas'),
  ratio = 1,
  base = 1,
  dx = 0,
  dy = 0,
  timer = 0,
  drag = false
const cache = new Map(),
  mobile = window.matchMedia('(max-width:1000px)')
const number = (i) => String(i).padStart(2, '0')
const num = (x) => (Math.round((Number(x) + 1e-10) * 10) / 10).toString()
const zlevel = (x) => String(Math.round(Number(x) * 100) / 100)
const box = (tag, cl, txt) => {
  const b = document.createElement(tag)
  if (cl) b.className = cl
  if (txt != null) b.textContent = txt
  return b
}
function button(cls, txt, action) {
  const el = box('button', cls, txt)
  el.onclick = action
  return el
}
function navState(on) {
  document.body.classList.toggle('closed', !on)
  $('nav').setAttribute('aria-expanded', String(on))
  $('veil').hidden = !on || !mobile.matches
  requestAnimationFrame(() => {
    fit()
  })
}
function enterPage(k) {
  if (mobile.matches) navState(false)
  goto(k)
}
function goto(k, lot = null) {
  if (!book[k]) return
  const val = '#' + k + (lot !== null ? '/' + lot : '')
  if (location.hash === val) openHash()
  else location.hash = val
}
function list(q = '') {
  let nav = $('chapters')
  nav.replaceChildren()
  let n = 0
  const v = q.toLowerCase().trim()
  for (const [lev, title, ids] of chapter) {
    const g = box('details', 'group')
    g.open = true
    const s = box('summary')
    s.append(box('i', '', lev), title)
    g.append(s)
    for (const id of ids) {
      const a = book[id]
      if (
        v &&
        ![id, lev, title, a.title, a.level, a.sub, a.text, ...(a.extra?.rooms || [])]
          .join(' ')
          .toLowerCase()
          .includes(v)
      )
        continue
      let b = button('entry', '', () => enterPage(id))
      b.dataset.page = id
      b.id = id
      let im = box('img')
      im.loading = 'lazy'
      im.src = './thumbs/' + id + '.jpg'
      im.alt = ''
      im.draggable = false
      let label = box('span')
      label.append(box('i', '', id + '    ·    1 / ' + a.scale.toLocaleString('en-US')), a.title)
      b.append(im, label)
      g.append(b)
      n++
    }
    if (g.childElementCount > 1) nav.append(g)
  }
  if (v) {
    const matches = data.lots.filter((l) =>
      [
        l.title,
        l.place,
        l.code,
        l.historic,
        l.block,
        l.ref,
        l.i < 222 ? '#' + l.i.toString().padStart(3, '0') : '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(v),
    )
    if (matches.length) {
      nav.append(box('div', 'quiet', '建筑与构筑物 · ' + matches.length + ' 处'))
      for (const m of matches) {
        let b = button('lotline', '', () => {
          if (mobile.matches) navState(false)
          goto(m.locate, m.i)
        })
        b.append(box('b', '', m.title), box('small', '', m.block + ' · ' + m.place + ' · ' + m.ref))
        nav.append(b)
        n++
      }
    }
    if (!n) nav.append(box('p', 'quiet empty', '没有找到。试试「东渡口」「金秤」「天际」或编号 03。'))
  }
  selectList(false)
}
function selectList(reveal = true) {
  for (const it of document.querySelectorAll('.entry')) {
    it.classList.toggle('active', it.dataset.page === sid)
    it.setAttribute('aria-current', it.dataset.page === sid ? 'page' : 'false')
    if (reveal && it.classList.contains('active')) {
      it.parentElement.open = true
      it.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  }
}
function bye() {
  $('selection')?.remove()
  $('sectionLine')?.remove()
  for (const el of document.querySelectorAll('.pane')) el.classList.remove('open')
  for (const id of ['helpbtn', 'files', 'layers']) $(id).setAttribute('aria-expanded', 'false')
  plate.querySelectorAll('.pick').forEach((q) => q.classList.remove('pick'))
  $('tip').style.display = 'none'
}
function toggle(id, b) {
  let on = $(id).classList.contains('open')
  bye()
  if (!on) {
    $(id).classList.add('open')
    if (b) $(b).setAttribute('aria-expanded', 'true')
  }
}
function flash(s) {
  clearTimeout(timer)
  $('flash').textContent = s
  $('flash').style.opacity = 1
  timer = setTimeout(() => ($('flash').style.opacity = 0), 2300)
}
function setScale() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const m = w < 630 ? 5 : w < 1100 ? 11 : 17
  base = Math.min((w - m * 2) / 2100, (h - m * 2) / 1485)
}
function apply() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    u = base * ratio,
    W = 2100 * u,
    H = 1485 * u
  if (W < w) dx = (w - W) / 2
  else dx = Math.min(w * 0.1, Math.max(w * 0.9 - W, dx))
  if (H < h) dy = (h - H) / 2
  else dy = Math.min(h * 0.1, Math.max(h * 0.9 - H, dy))
  plate.style.width = W + 'px'
  plate.style.height = H + 'px'
  plate.style.left = dx + 'px'
  plate.style.top = dy + 'px'
  $('pagePercent').textContent = Math.round(ratio * 100) + '%'
  if (measuring && startPoint) paintMeasure(endPoint)
}
function fit() {
  setScale()
  ratio = 1
  apply()
}
function around(q, x = canvas.clientWidth / 2, y = canvas.clientHeight / 2) {
  let r = Math.min(11, Math.max(1, q))
  dx = x - ((x - dx) * r) / ratio
  dy = y - ((y - dy) * r) / ratio
  ratio = r
  apply()
}
function frame(x, y, w, h) {
  const W = canvas.clientWidth,
    H = canvas.clientHeight
  ratio = Math.min(11, Math.max(1, Math.min((W - 22) / w, (H - 22) / h) / base))
  dx = W / 2 - (x + w / 2) * base * ratio
  dy = H / 2 - (y + h / 2) * base * ratio
  apply()
}
function focus() {
  let rect = ['21'].includes(sid)
    ? [46, 150, 2010, 1071]
    : ['24', '25', '28'].includes(sid)
      ? [42, 146, 2015, 1158]
      : sid === '01'
        ? [46, 154, 1260, 960]
        : [48, 155, 1465, 1150]
  if (canvas.clientWidth / canvas.clientHeight < 1.13) {
    rect[0] += rect[2] * 0.15
    rect[2] *= 0.7
  }
  frame(...rect)
}
function layers(name) {
  return [...plate.querySelectorAll('[data-layer="' + name + '"]')]
}
function showLayer(k, on) {
  for (const g of layers(k)) {
    g.style.display = on ? '' : 'none'
    if (k === 'closed-door') g.setAttribute('opacity', on ? '1' : '0')
  }
}
function isLayer(k) {
  return layers(k).some((g) => g.style.display !== 'none' && g.getAttribute('opacity') !== '0')
}
function controls() {
  const groups = new Set([...plate.querySelectorAll('[data-layer]')].map((t) => t.dataset.layer))
  $('layerlist').replaceChildren()
  for (const [name, txt] of Object.entries(dct)) {
    if (!groups.has(name)) continue
    const line = box('label')
    let ch = box('input')
    ch.type = 'checkbox'
    ch.dataset.choice = name
    ch.checked = isLayer(name)
    ch.onchange = () => {
      showLayer(name, ch.checked)
      sync()
    }
    line.append(ch, txt)
    $('layerlist').append(line)
  }
  $('layers').disabled = !$('layerlist').childElementCount
  $('variants').replaceChildren()
  for (const [text, on] of modes[sid] || []) {
    const seg = button('', '' + text, () => {
      if (typeof on === 'string') {
        if (sid !== on) goto(on)
        return
      }
      const all = new Set(modes[sid].flatMap((x) => x[1]))
      for (const name of all) showLayer(name, on.includes(name))
      sync()
    })
    $('variants').append(seg)
  }
  // The detailed atlas uses stable lot codes rather than an array offset.
  const detail = {
    '01': 'H037', '02': 'tower', '03': 'B018', '04': 'carA', '05': 'B169/grade', '06': 'B000/use',
    '07': 'B032', '08': 'B008', '09': 'B010', 10: 'B014', 11: 'B016', 12: 'B018', 13: 'B021',
    14: 'B000', 15: 'B025', 16: 'B026', 17: 'B012', 18: 'B028', 19: 'B030', 20: 'B000/shop/2',
    21: 'yard', 22: 'tower', 23: 'rose', 24: 'H104', 25: 'H182', 26: 'arch0', 27: 'H132',
    28: 'stairB', 29: 'B169/grade',
  }
  $('details').href = './detail/#' + detail[sid]
  $('details').textContent = '图 ' + sid + '　/　L6–L7 详图 ↗'
  $('jump').replaceChildren()
  if (book[sid].related?.length) {
    $('jump').append(box('span', 'quiet', '关联图　'))
    for (const t of book[sid].related.slice(0, 5)) {
      const b = button('', t, () => goto(t))
      b.title = book[t].title
      $('jump').append(b)
    }
  }
  sync()
}
function sync() {
  for (const e of $('layerlist').querySelectorAll('input')) e.checked = isLayer(e.dataset.choice)
  const v = modes[sid] || []
  const all = [...new Set(v.flatMap((q) => q[1]))]
  v.forEach(([text, on], i) => {
    $('variants').children[i].setAttribute(
      'aria-pressed',
      String(typeof on === 'string' ? sid === on : all.every((k) => isLayer(k) === on.includes(k))),
    )
  })
  $('status').textContent =
    {
      '01': '点主城、村庄或镇名继续看',
      '02': '已定布局　·　点 A–F 或屋顶继续看',
      '03': '点建筑查高程，点图号看入口层',
      '04': '点 A–F 查看换乘地点',
      '05': '绿色是活动面，红色是景观面',
      '06': '点图号看互动发生的位置',
      14: '换层保留当前缩放和位置',
      20: '换层保留当前缩放和位置',
      21:
        isLayer('moored') && isLayer('departed')
          ? '叠看两种走法 · 试排框不代表船体定稿'
          : isLayer('moored')
            ? '归航号在展 · 绕行 234 m'
            : isLayer('departed')
              ? '中庭开放 · 直穿 80 m'
              : '仅看场地',
      23: isLayer('open-door') ? '东门开启 · 三级踏步接弧台' : '东门关闭 · 环廊仍可通行',
      24: '点屋顶查看地形剖面与村镇支巷',
      25: '点村屋查看地形剖面与门前路',
      29: '点屋顶查看基底和地形的高差',
    }[sid] || '滚轮缩放　拖动平移　双击放大'
}
async function loadFile(url, mime) {
  const response = await fetch(url)
  if (!response.ok || !response.headers.get('content-type')?.includes(mime))
    throw new Error('图册资源不可用 ' + url)
  return response
}
async function getSvg(s) {
  if (cache.has(s.id)) return cache.get(s.id)
  // Self-contained A3 plates work both in this reader and as standalone vector drawings.
  const response = await loadFile('../../characters/world/white-tower/wt-' + s.id + '-latest.svg', 'image/svg+xml')
  const html = await response.text()
  if (cache.size > 3) cache.delete(cache.keys().next().value)
  cache.set(s.id, html)
  return html
}
function sectionOnPlan(v, hit) {
  const a = data.sections[v.ref],
    extra = book[sid].extra
  let project
  if (v.type === 'outlot') project = (p) => [p[0] + v.paperOffset[0], p[1] + v.paperOffset[1]]
  else if (sid === '01') project = (p) => [672.5 + p[0] / 4, 650.5 + p[1] / 4]
  else if (['02', '03', '04', '05', '06', '29'].includes(sid)) project = (p) => [592 + p[0], 613 + p[1]]
  else if (extra?.bounds?.length && Number.isFinite(extra.angle)) {
    const [X, Z] = extra.bounds[3],
      a0 = (extra.angle * Math.PI) / 180,
      c = Math.cos(a0),
      s = Math.sin(a0)
    project = (p) => [
      50 + 10 * ((p[0] - X) * c + (p[1] - Z) * s),
      158 + 10 * ((p[1] - Z) * c - (p[0] - X) * s),
    ]
  } else if (sid === '28') {
    const second = hit.closest('g[clip-path]')?.getAttribute('clip-path') === 'url(#street1)'
    const o = second ? [261, 101] : [182, 28],
      d = (20 * Math.PI) / 180,
      c = Math.cos(d),
      s = Math.sin(d)
    project = (p) => [
      (second ? 1134 : 394.5) + 10 * ((p[0] - 182.4) * c + (p[1] + 5.8925926) * s - o[0]),
      562.5 + 10 * ((p[1] + 5.8925926) * c - (p[0] - 182.4) * s - o[1]),
    ]
  }
  if (!project) return
  const [x, y] = project(a.a),
    [u, w] = project(a.b)
  const r = hit.getBBox()
  if (
    Math.min(x, u) < r.x - 2 ||
    Math.max(x, u) > r.x + r.width + 2 ||
    Math.min(y, w) < r.y - 2 ||
    Math.max(y, w) > r.y + r.height + 2
  )
    return
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  g.style.pointerEvents = 'none'
  g.id = 'sectionLine'
  g.innerHTML =
    '<path d="M' +
    x +
    ' ' +
    y +
    ' L' +
    u +
    ' ' +
    w +
    '" stroke="#fffbe9" stroke-width="3.9" vector-effect="non-scaling-stroke"/><path d="M' +
    x +
    ' ' +
    y +
    ' L' +
    u +
    ' ' +
    w +
    '" stroke="#a43a20" stroke-width="1.9" vector-effect="non-scaling-stroke"/>'
  const dist = Math.hypot(u - x, w - y),
    unit = Math.min(10, Math.max(1.1, dist / 4.5), 8 / (ratio * base))
  for (const [n, xx, yy, sign] of [
    ['A', x, y, -1],
    ['B', u, w, 1],
  ]) {
    const X = xx + ((sign * (u - x)) / dist) * unit,
      Y = yy + ((sign * (w - y)) / dist) * unit
    g.innerHTML +=
      '<circle cx="' +
      X +
      '" cy="' +
      Y +
      '" r="' +
      unit +
      '" fill="#973b26" stroke="#fff9de" stroke-width="' +
      unit * 0.13 +
      '"/><text x="' +
      X +
      '" y="' +
      (Y + unit * 0.43) +
      '" text-anchor="middle" fill="white" font-size="' +
      unit * 1.25 +
      '" font-family="Arial,sans-serif" font-weight="700">' +
      n +
      '</text>'
  }
  plate.querySelector('svg').appendChild(g)
}
function buildSection(v) {
  const s = data.sections[v.ref],
    h = s.heights,
    quad = box('div', 'slice')
  const top = Math.max(...h, s.base),
    bottom = Math.min(...h, s.base)
  const sc = Math.min(235 / s.length, 57 / Math.max(0.5, top - bottom))
  const x = (j) => 129 + sc * s.length * (j / 32 - 0.5)
  const y = (t) => 51.5 + sc * ((top + bottom) * 0.5 - t)
  const route = h.map((z, k) => x(k) + ',' + y(z)).join(' ')
  const line = 'M' + x(0) + ' ' + y(s.base) + ' H' + x(32)
  const words = ['东', '东南', '南', '西南', '西', '西北', '北', '东北']
  const direction =
    words[(Math.round((Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) * 4) / Math.PI) + 8) % 8]
  const status = s.span < 0.1 ? '外缘几乎等高' : '向' + direction + '降 ' + num(s.span) + ' m'
  const relation =
    Math.abs(s.delta) < 0.05
      ? '基底与地形接近'
      : '基底' + (s.delta > 0 ? '高出地形 ' : '低于地形 ') + num(Math.abs(s.delta)) + ' m'
  quad.innerHTML =
    '<div><strong>地块剖面</strong><span>' +
    status +
    '</span></div>' +
    '<svg role="img" aria-label="沿地块高点至低点的等比剖面" viewBox="0 0 258 100">' +
    '<text fill="#386657" x="2" y="13">A　+' +
    num(h[0]) +
    '</text><text text-anchor="end" fill="#386657" x="256" y="13">B　+' +
    num(h[32]) +
    '</text>' +
    '<path fill="#d0dfc7" d="M' +
    x(0) +
    ' 87 L' +
    route +
    ' V87 Z"/>' +
    '<path d="M' +
    x(0) +
    ' 87 V' +
    y(h[0]) +
    ' M' +
    x(32) +
    ' 87 V' +
    y(h[32]) +
    '" stroke="#869c8d" stroke-dasharray="3 2"/>' +
    '<polyline points="' +
    route +
    '" fill="none" stroke="#417161" stroke-width="1.7"/>' +
    '<path d="' +
    line +
    '" stroke="#b04f2e" stroke-width="2.2" stroke-dasharray="5 2"/>' +
    '<circle cx="' +
    x(0) +
    '" cy="' +
    y(h[0]) +
    '" r="2.9" fill="#356d5b"/><circle cx="' +
    x(32) +
    '" cy="' +
    y(h[32]) +
    '" r="2.9" fill="#356d5b"/>' +
    '<text x="129" y="98" text-anchor="middle" fill="#58685e">平距 ' +
    num(s.length) +
    ' m　·　等比</text></svg>' +
    '<div><span class="ground">实线　地形</span><span class="base">虚线　基底</span></div>' +
    '<div><small>投影中心另测，' +
    relation +
    '。未计整地。</small></div>'
  return quad
}
function lotInfo(i, move = false) {
  const v = data.lots[i]
  if (!v) return
  bye()
  let dest = book[v.sheet]
  const hit = plate.querySelectorAll('[data-lot="' + i + '"]')
  hit.forEach((g) => g.classList.add('pick'))
  if (hit[0]) {
    const r = hit[0].getBBox(),
      D = Math.max(Math.hypot(r.width, r.height) + 21, 42),
      ring = box('div')
    ring.id = 'selection'
    ring.style.cssText =
      'width:' +
      D / 21 +
      '%;height:' +
      D / 14.85 +
      '%;left:' +
      (r.x + (r.width - D) / 2) / 21 +
      '%;top:' +
      (r.y + (r.height - D) / 2) / 14.85 +
      '%'
    plate.append(ring)
  }
  if (move && hit[0]) {
    let r = hit[0].getBBox()
    frame(r.x + r.width / 2 - 315, r.y + r.height / 2 - 221, 630, 442)
  }
  if (hit[0]) sectionOnPlan(v, hit[0])
  $('lottxt').replaceChildren()
  let t = $('lottxt')
  const samp = data.sites[v.code] === i
  t.append(box('h2', '', v.title), box('p', 'label', v.block + '　/　' + v.place + '　·　' + v.ref))
  const stat = box('div', 'stat')
  for (const [txt, val, unit] of [
    [v.type === 'outlot' ? '旧稿基底' : '基底', '+' + zlevel(v.base), 'm'],
    ['顶部', '+' + zlevel(v.top), 'm'],
    ['占地', Math.round(v.area), 'm²'],
  ]) {
    let a = box('div', '', txt)
    let b = box('strong', '', val)
    b.append(box('small', '', unit))
    a.append(b)
    stat.append(a)
  }
  t.append(stat)
  const link = box('a', 'details', 'L6–L7　' + v.ref + ' 建筑与人 ↗')
  link.href = './detail/#' + v.ref + (v.type === 'market' ? '' : '/grade')
  t.append(link, buildSection(v))
  if (v.type === 'outlot') {
    t.append(
      box('p', 'quiet', '门前巷 ' + v.to + '　' + num(v.walk) + ' m　·　' + v.intent + '，接 ' + v.via),
    )
    t.append(box('p', '', v.detail))
    t.append(
      button('strong', v.sheet === '27' ? '查看东渡口　27 ↗' : '返回山海全境　01 ↗', () => goto(v.sheet)),
    )
  } else {
    if (v.entry) t.append(box('p', 'quiet', '接街　' + data.roads[v.entry].name))
    t.append(box('p', '', data.styles[v.code].architecture))
    if (!samp && v.type !== 'rib')
      t.append(box('p', 'quiet', '下面的详图展示同类代表建筑。当前选中的体量尚未单独绘制室内。'))
    t.append(
      button(
        'strong',
        (v.type === 'rib' ? '查看塔庭' : samp ? '查看这栋建筑' : '查看同类样本') + '　' + v.sheet + ' ↗',
        () => goto(v.sheet),
      ),
    )
  }
  $('lotbox').scrollTop = 0
  $('lotbox').classList.add('open')
}
// A failed or pending request must never leave the previous drawing available for export.
const drawingControls = document.querySelectorAll('#files, #toolbar button, #foot button, #save, #print')
function drawingReady(ready) {
  drawingControls.forEach((control) => (control.disabled = !ready))
  plate.hidden = !ready
  $('loading').hidden = ready
  if (!ready) {
    delete document.body.dataset.page
    $('where').textContent = ''
    $('status').textContent = ''
    $('variants').replaceChildren()
    $('jump').replaceChildren()
  }
}

async function openHash() {
  const m = location.hash.match(/^#(\d{1,2})(?:\/(\d{1,3}))?$/)
  let k = m && book[number(m[1])] ? number(m[1]) : '02',
    a = book[k]
  let keep = ['14', '20'].includes(sid) && ['14', '20'].includes(k)
  const id = ++serial
  bye()
  const loading = $('loading')
  measureMode(false)
  drawingReady(false)
  loading.textContent = '正在载入图 ' + k + '…'
  let body
  try {
    body = await getSvg(a)
  } catch (error) {
    if (id === serial) {
      loading.textContent = '图 ' + k + ' 暂时无法加载。'
      loading.append(button('', '重试', openHash))
    }
    return
  }
  if (id !== serial) return
  sid = k
  plate.innerHTML = body
  drawingReady(true)
  selectList()
  $('counter').innerHTML = k + ' <small>/ 29</small>'
  $('where').textContent = a.level.split('/')[0].trim() + '　' + a.title
  document.title = a.title + ' · 白塔山城　' + sid
  $('prev').disabled = k === '01'
  $('next').disabled = k === '29'
  controls()
  $('ruler').disabled = sid === '26'
  $('ruler').title = sid === '26' ? '展开图请读图面标注' : '两点量距（M）'
  if (!keep) fit()
  else apply()
  if (m && m[2] && data.lots[Number(m[2])]?.locate === k) lotInfo(Number(m[2]), true)
  document.body.dataset.page = k
}

let measuring = false,
  startPoint = null,
  endPoint = null,
  measureAreas = []
function measureMode(on) {
  measuring = on
  startPoint = endPoint = null
  $('measureInk')?.remove()
  const out = $('measured')
  out.hidden = !on
  $('ruler').setAttribute('aria-pressed', String(on))
  document.body.classList.toggle('measure-mode', on)
  if (!on) return
  bye()
  measureAreas = [...plate.querySelectorAll('clipPath>rect')]
    .filter((el) => !['key', 'mini'].includes(el.parentNode.id))
    .map((el) => ({
      key: el.parentNode.id,
      left: +el.getAttribute('x'),
      top: +el.getAttribute('y'),
      w: +el.getAttribute('width'),
      h: +el.getAttribute('height'),
      scale: el.parentNode.id === 'zoom' ? 200 : book[sid].scale,
    }))
  out.innerHTML = '点一下平面图作为起点<small>再按量距可退出</small>'
}
function toMapPoint(e) {
  const svg = plate.querySelector('svg')
  const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  const space = measureAreas.find((a) => x >= a.left && y >= a.top && x <= a.left + a.w && y <= a.top + a.h)
  if (!space) return null
  for (const sect of layers('section')) {
    if (sect.style.display === 'none') continue
    const r = sect.querySelector('rect')?.getBBox()
    if (r && x >= r.x && y >= r.y && x <= r.x + r.width && y <= r.y + r.height) return null
  }
  return { x, y, space }
}
function paintMeasure(to) {
  const p = startPoint
  if (!p) return
  let ink = $('measureInk')
  const ns = 'http://www.w3.org/2000/svg'
  if (!ink) {
    ink = document.createElementNS(ns, 'g')
    ink.id = 'measureInk'
    ink.style.pointerEvents = 'none'
    plate.querySelector('svg').append(ink)
  }
  ink.replaceChildren()
  function stroke(tag, attrs) {
    const el = document.createElementNS(ns, tag)
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
    ink.appendChild(el)
  }
  const fix = 1 / Math.max(0.01, base * ratio)
  const col = '#b0321a',
    halo = '#ffffe9'
  if (to) {
    for (const [w, c] of [
      [4, halo],
      [2.2, col],
    ])
      stroke('line', { x1: p.x, y1: p.y, x2: to.x, y2: to.y, stroke: c, 'stroke-width': w * fix })
    const value = (Math.hypot(p.x - to.x, p.y - to.y) * p.space.scale) / 5000
    const label =
      value > 999.9 ? (value / 1000).toFixed(3) + ' km' : value.toFixed(p.space.scale > 500 ? 0 : 1) + ' m'
    $('measured').innerHTML =
      '平面直距　<b>' +
      label +
      '</b><small>' +
      (endPoint ? '再点重测' : '点选终点') +
      '　1∶' +
      p.space.scale +
      '</small>'
  } else $('measured').innerHTML = '在同一幅平面图上选终点<small>1∶' + p.space.scale + '</small>'
  for (const a of to ? [p, to] : [p]) {
    stroke('circle', { cx: a.x, cy: a.y, r: 4.8 * fix, fill: col, stroke: halo, 'stroke-width': 1.8 * fix })
  }
}
function previewMeasure(e) {
  const t = toMapPoint(e)
  if (!t || t.space !== startPoint.space) {
    paintMeasure(null)
    return
  }
  paintMeasure(t)
}
function tapMeasure(e) {
  const p = toMapPoint(e)
  if (!p) {
    $('measured').textContent = '请点平面图内，避开剖面和文字栏'
    return
  }
  if (!startPoint || endPoint) {
    startPoint = p
    endPoint = null
  } else if (startPoint.space !== p.space) {
    $('measured').textContent = '两点须位于同一幅分图'
    return
  } else endPoint = p
  paintMeasure(endPoint)
}
function bind() {
  $('ruler').onclick = () => measureMode(!measuring)
  $('nav').onclick = () => navState(document.body.classList.contains('closed'))
  $('brand').onclick = () => enterPage('02')
  $('veil').onclick = () => navState(false)
  $('find').oninput = () => list($('find').value)
  $('find').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const v = $('find').value,
        found =
          $('chapters').querySelector('[data-page="' + number(parseInt(v, 10)) + '"]') ||
          $('chapters').querySelector('button')
      if (found) found.click()
      $('find').blur()
    }
  })
  $('helpbtn').onclick = () => toggle('help', 'helpbtn')
  $('files').onclick = () => toggle('exports', 'files')
  $('layers').onclick = () => toggle('layerbox', 'layers')
  $('resetlayers').onclick = () => {
    for (const g of plate.querySelectorAll('[data-layer]'))
      showLayer(g.dataset.layer, g.dataset.layer !== 'closed-door')
    sync()
  }
  document.querySelectorAll('button[data-hide]').forEach((b) => (b.onclick = bye))
  $('prev').onclick = () => goto(number(+sid - 1))
  $('next').onclick = () => goto(number(+sid + 1))
  $('plus').onclick = () => around(ratio * 1.32)
  $('minus').onclick = () => around(ratio / 1.32)
  $('fit').onclick = $('pagePercent').onclick = fit
  $('focus').onclick = focus
  $('print').onclick = () => {
    measureMode(false)
    bye()
    window.print()
  }
  $('save').onclick = () => {
    measureMode(false)
    bye()
    const xml = plate.querySelector('svg').outerHTML
    const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }))
    let link = box('a')
    link.href = url
    link.download = book[sid].slug + '.svg'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 3000)
  }
  $('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.documentElement.requestFullscreen)
        await document.documentElement.requestFullscreen()
      else navState(false)
    } catch {
      navState(false)
      flash('已展开图面')
    }
  }
  addEventListener('hashchange', openHash)
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    const key = e.key
    if (key === 'Escape') {
      if (measuring) {
        measureMode(false)
        return
      }
      bye()
      if (document.activeElement === $('find')) {
        $('find').blur()
        $('find').value = ''
        list()
      } else if (mobile.matches) navState(false)
      return
    }
    if (e.target.tagName === 'INPUT') return
    if (key === 'ArrowLeft') $('prev').click()
    else if (key === 'ArrowRight') $('next').click()
    else if (key === '/') {
      e.preventDefault()
      navState(true)
      $('find').focus()
      $('find').select()
    } else if (key === '-' || key === '_') $('minus').click()
    else if (key === '+' || key === '=') $('plus').click()
    else if (key === '0') fit()
    else if (key.toLowerCase() === 'l') $('layers').click()
    else if (key.toLowerCase() === 'm') $('ruler').click()
  })
  const pointers = new Map()
  let down = null,
    oldPinch = 0,
    hover = '',
    time = 0
  const local = (e) => {
    const r = canvas.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  function pinch() {
    let [[a, b], [u, v]] = pointers.values()
    return [Math.hypot(u - a, v - b), (a + u) / 2, (b + v) / 2]
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      $('tip').style.display = 'none'
      around(
        ratio * Math.exp(-Math.max(-250, Math.min(250, e.deltaY * (e.deltaMode === 1 ? 15 : 1))) * 0.0024),
        ...local(e),
      )
    },
    { passive: false },
  )
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || plate.hidden || e.target.closest('#loading')) return
    const p = local(e)
    pointers.set(e.pointerId, p)
    if (pointers.size === 1) {
      down = { p, x: dx, y: dy, el: e.target.closest('[data-lot],[data-go]') }
      drag = false
    } else {
      drag = true
      oldPinch = pinch()[0]
    }
    canvas.setPointerCapture(e.pointerId)
    $('tip').style.display = 'none'
  })
  canvas.addEventListener('pointermove', (e) => {
    if (pointers.has(e.pointerId)) {
      const p = local(e)
      pointers.set(e.pointerId, p)
      if (pointers.size === 2) {
        let [length, x, y] = pinch()
        if (oldPinch > 1) around((ratio * length) / oldPinch, x, y)
        oldPinch = length
      } else if (down && pointers.size === 1) {
        const [x, y] = [p[0] - down.p[0], p[1] - down.p[1]]
        if (Math.hypot(x, y) > 4) drag = true
        if (drag) {
          canvas.classList.add('dragging')
          dx = down.x + x
          dy = down.y + y
          apply()
        }
      }
    } else if (e.pointerType === 'mouse') {
      if (measuring) {
        if (startPoint && !endPoint) previewMeasure(e)
        return
      }
      const el = e.target.closest('[data-lot],[data-go]')
      let txt = ''
      if (el && el.hasAttribute('data-lot')) {
        const lot = data.lots[el.dataset.lot]
        if (lot) txt = lot.title + '　+' + num(lot.base) + ' m　·　查建筑'
      } else if (el && book[el.dataset.go]) txt = el.dataset.go + ' · ' + book[el.dataset.go].title
      const tip = $('tip')
      tip.textContent = txt
      tip.style.display = txt ? 'block' : 'none'
      tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'
      tip.style.top = Math.min(e.clientY + 18, innerHeight - tip.offsetHeight - 5) + 'px'
    }
  })
  function end(e, cancel) {
    if (!pointers.has(e.pointerId)) return
    pointers.delete(e.pointerId)
    if (!pointers.size) {
      canvas.classList.remove('dragging')
      if (!drag && !cancel && down) {
        const el = down.el
        if (measuring) tapMeasure(e)
        else if (el && el.hasAttribute('data-lot')) lotInfo(+el.dataset.lot)
        else if (el && book[el.dataset.go]) goto(el.dataset.go)
        else {
          let t = performance.now()
          if (t - time < 320 && t > 330) {
            if (ratio < 2.7) around(3.25, ...local(e))
            else fit()
            time = 0
          } else {
            bye()
            time = t
          }
        }
      }
      drag = false
      down = null
      oldPinch = 0
    } else if (pointers.size === 1) {
      down = { p: [...pointers.values()][0], x: dx, y: dy }
      drag = true
    }
  }
  canvas.addEventListener('pointerleave', () => ($('tip').style.display = 'none'))
  canvas.addEventListener('pointerup', (e) => end(e, false))
  canvas.addEventListener('pointercancel', (e) => end(e, true))
  window.addEventListener('resize', fit)
  mobile.addEventListener('change', () => navState(!mobile.matches))
}
async function init() {
  navState(false)
  drawingReady(false)
  const indexControls = [$('nav'), $('find'), $('brand'), $('helpbtn')]
  indexControls.forEach((control) => (control.disabled = true))
  data = await (await loadFile('./atlas.json', 'application/json')).json()
  book = Object.fromEntries(data.sheets.map((s) => [s.id, s]))
  list()
  bind()
  indexControls.forEach((control) => (control.disabled = false))
  navState(!mobile.matches)
  if (window.ResizeObserver) {
    new ResizeObserver(() => {
      if (canvas.clientWidth && canvas.clientHeight && Math.abs(base * 2100 - canvas.clientWidth) > 1) {
        let previous = base
        setScale()
        if (Math.abs(previous - base) > 0.0001) fit()
      }
    }).observe(canvas)
  }
  await openHash()
}
init().catch((e) => {
  navState(false)
  drawingReady(false)
  $('loading').textContent = '图册暂时无法加载。'
  $('loading').append(button('', '刷新', () => location.reload()))
  console.error(e)
})
