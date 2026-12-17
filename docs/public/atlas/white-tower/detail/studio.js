import { createBook, chapterPages } from './model.js'
import { laneId } from './grading.js'
import { tabs, exportRecord } from './plates.js'
import { audit } from './audit.js'
import { esc, fmt, alt } from './ink.js'
import { clamp } from './geometry.js'
import { fitting } from './fittings.js'

const $ = (id) => document.getElementById(id)
const main = document.querySelector('main')
const narrow = matchMedia('(max-width:980px)')
const paper = $('paper'),
  field = $('field')
let book,
  report,
  all = false,
  item,
  active,
  step = 0,
  xml = '',
  zoom = 1,
  limit = 50
const link = (hash, name) => '<a href="#' + hash + '">' + esc(name) + '</a>'
const match = (text, q) => text.toLowerCase().includes(q.trim().toLowerCase())
const terms = (m) =>
  [
    m.key,
    m.title,
    m.group,
    m.keyName,
    m.role,
    m.device.name,
    m.lot?.block,
    m.opening?.type,
    m.lot?.place,
    m.lot?.historic,
    m.event.worker,
    m.base?.[0],
    m.access?.kind,
    m.lane?.connects,
  ].join(' ')
const waiting = [
  [
    '街道与攀爬',
    '用可玩角色复走狭窄门厅、折返梯、屋顶花廊及门口让行。逐面检查攀爬、镜头遮挡和穿模。',
    'B018/entry',
  ],
  ['塔庭和露台', 'D 档尺寸已选。开门、风环境、承重、栏边视野和人物站位仍需模型或专门核验。', 'rose'],
  ['升降设备与靠泊', '载荷、索道动态净空、候船屋潮差和靠船条件须另验。', 'H132'],
  ['归航号', '在展和离场只比较步行。船体重设后再处理移展路径、起飞净空和对塔视线。', 'yard'],
  ['昼夜与材质', '木面和粗石禁用镜面倒影。检查日照、夜间引路灯和不同距离的建筑切换。', 'B000/faces'],
]
async function json(url) {
  const r = await fetch(url)
  if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw Error(url)
  return r.json()
}
function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
function menu(show) {
  const open = narrow.matches && show
  $('index').classList.toggle('shown', open)
  $('menu').setAttribute('aria-expanded', open)
  $('veil').hidden = !open
  if (open) $('query').focus()
}
function catalogue(reveal = false) {
  const q = $('query').value.trim(),
    scope = q ? book.all : all ? book.lots : book.highlights
  const list = scope.filter((m) => !q || match(terms(m), q))
  const extras = !all && item && !q && !list.includes(item)
  if (extras) list.unshift(item)
  const { groups, neighbors } = chapterPages(list, item)
  const [prev, next] = neighbors
  $('pager').innerHTML = neighbors.length
    ? link(prev.key, '← ' + prev.title) + link(next.key, next.title + ' →')
    : ''
  $('pager').hidden = !neighbors.length
  $('places').innerHTML =
    groups
      .map(({ name: group, entries }) => {
        if (!entries.length) return ''
        return (
          '<h3>' +
          group +
          '　' +
          entries.length +
          '</h3>' +
          entries
            .map(
              (m) =>
                '<a href="#' +
                m.key +
                '"' +
                (m === item ? ' aria-current="page"' : '') +
                '><small>' +
                esc(m.key) +
                '</small>' +
                esc(m.title) +
                '</a>',
            )
            .join('')
        )
      })
      .join('') || '<p>没有找到这个地点。可以试试「提篮」或「B000」。</p>'
  if (reveal && !q) {
    const sel = $('places').querySelector('[aria-current]')
    if (sel) $('places').scrollTop = sel.offsetTop - $('places').clientHeight * 0.5
  } else if (!reveal) $('places').scrollTop = 0
  $('short').setAttribute('aria-pressed', !all && !q)
  $('every').setAttribute('aria-pressed', !!(all || q))
}
function zoomTo(value, x = 0.5, y = 0.5) {
  const target = clamp(value, 1, 8)
  const W = field.clientWidth,
    H = field.clientHeight
  const fx = (field.scrollLeft + W * x) / (paper.offsetWidth || W),
    fy = (field.scrollTop + H * y) / (paper.offsetHeight || H)
  zoom = target
  paper.style.width = target * 100 + '%'
  field.classList.toggle('zoom', zoom > 1)
  field.scrollLeft = fx * paper.offsetWidth - W * x
  field.scrollTop = fy * paper.offsetHeight - H * y
  $('fit').textContent = zoom === 1 ? '适合' : Math.round(zoom * 100) + '%'
  $('more').disabled = zoom === 8
  $('less').disabled = zoom === 1
}
function bindZoom() {
  $('more').onclick = () => zoomTo(zoom * 1.5)
  $('less').onclick = () => zoomTo(zoom / 1.5)
  $('fit').onclick = () => zoomTo(1)
  $('wide').onclick = () => {
    const on = $('desk').classList.toggle('enlarged')
    $('wide').setAttribute('aria-pressed', on)
    $('wide').textContent = on ? '收起' : '大图'
    zoomTo(
      on && matchMedia('(max-width:720px)').matches
        ? Math.max(1, field.clientHeight / (field.clientWidth * 0.707))
        : 1,
    )
    if (!on) field.scrollTop = 0
  }
  field.ondblclick = (e) => {
    const r = field.getBoundingClientRect()
    zoomTo(zoom > 1 ? 1 : 2.5, (e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height)
  }
  let move
  field.onpointerdown = (e) => {
    if (e.pointerType !== 'mouse' || zoom === 1 || e.button !== 0) return
    move = [field.scrollLeft + e.clientX, field.scrollTop + e.clientY]
    field.setPointerCapture(e.pointerId)
  }
  field.onpointermove = (e) => {
    if (move) field.scrollTo(move[0] - e.clientX, move[1] - e.clientY)
  }
  field.onlostpointercapture =
    field.onpointercancel =
    field.onpointerup =
      () => {
        move = null
      }
  field.onkeydown = (e) => {
    if (['+', '=', '-', '0'].includes(e.key)) {
      e.preventDefault()
      zoomTo(e.key === '0' ? 1 : e.key === '-' ? zoom / 1.5 : zoom * 1.5)
    }
  }
}

const table = (rows) =>
  '<dl>' +
  rows.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('') +
  '</dl>'
const para = (t) => '<p>' + esc(t) + '</p>'
function notes(m, t) {
  const { lot: l, access: a, device: d } = m
  const ref = book.byId[m.sample]
  let s = t.reference
    ? '<p class="reference">同类代表作　' +
      link(m.sample + '/' + t.id, ref.title + ' ↗') +
      '。本地块不重复摆放该道具。</p>'
    : ''
  const h = (txt) => '<h2>' + esc(txt) + '</h2>'
  if (t.id === 'part') {
    const c = fitting(m)
    s +=
      h(c.name) +
      para(c.txt) +
      table([
        ['机构', c.mount + ' · ' + c.gesture],
        ['长度', c.L + ' mm'],
        ['握径', c.D + ' mm'],
        ['销孔', 'Ø ' + c.pin + ' mm'],
        ['出墙', c.depth + ' mm'],
      ]) +
      para('A3 横向，按 100% 打印。先量图内 100 毫米标尺，再用图上尺寸。')
  } else if (t.id === 'use') {
    const e = m.event
    s +=
      h(d.name) +
      para([e.time, e.worker, e.task].filter(Boolean).join(' · ')) +
      table([
        ['高 × 宽 × 深', [d.height, d.width, d.depth].join(' × ') + ' m'],
        ['触点离地', d.touch + ' m'],
        ['肘前伸距', d.reach + ' m'],
      ]) +
      para(e.trigger) +
      para(e.feedback) +
      para(d.reset)
  } else if (t.id === 'door') {
    const o = m.opening
    s +=
      h(o.type) +
      para('站立面取门槛标高。等候时站在门外，灯转绿再过门。') +
      table([
        ['门洞', m.w + ' × ' + m.h + ' m'],
        ['门前宽', m.lane.w + ' m'],
        ['门左右余墙', o.left + ' / ' + o.right + ' m'],
        ['单侧至少留', o.needSide + ' m'],
        ['门顶预留', o.needHeader + ' m'],
        ['进门后', a.kind],
      ]) +
      para(
        o.overhead
          ? '门扇沿弧轨上翻，后方需留 ' + o.needDepth + ' m。模型阶段复查过梁、轨道与室内碰撞。'
          : '两扇向两侧平移，滑轨终点保留 90 mm。实机复查碰撞。',
      )
  } else if (t.id === 'faces') {
    s +=
      h(m.family.name + '的街面') +
      para(m.rib ? m.base[1] : m.family.street) +
      table([
        ['基底', alt(l.base) + ' m'],
        ['顶部', alt(l.top) + ' m'],
        ['展开宽度', fmt(m.frame.width) + ' m'],
      ]) +
      '<strong>可沿用</strong>' +
      para(m.family.keep) +
      '<strong>重做</strong>' +
      para(m.family.replace)
  } else if (t.id === 'grade' || t.id === 'lane') {
    s +=
      h(m.base[0]) +
      para(m.base[1]) +
      table([
        ['中心地形', alt(m.section.ground) + ' m'],
        ['基底参考', alt(l.base) + ' m'],
        ...(a
          ? [
              ['门槛', alt(m.y) + ' m'],
              ['接街标高', alt(a.stops.at(-1).y) + ' m'],
              ['接驳', a.kind],
              ['门前巷', fmt(m.lane.run, 3) + ' m'],
            ]
          : []),
        ['剖线最大切入', fmt(m.cut) + ' m'],
        ['剖线下方留空', fmt(m.fill) + ' m'],
      ])
    if (a?.trace.turn)
      s += para('入户巷沿墙而过。向门外走 0.60 米再转弯，步线保留原有巷宽、门位和街口。详见入户巷道图。')
    if (a?.shaft)
      s += para(
        '升降行程 ' +
          fmt(Math.abs(a.travel), 3) +
          ' m。两端平层、门区锁止，厢体落在' +
          (a.shaft.x != null ? '室外岩壁侧。' : '建筑内部。'),
      )
    else if (a?.steps)
      s += para(
        '门内 ' + a.steps + ' 级，每级 ' + fmt((Math.abs(a.travel) * 1000) / a.steps, 1) + ' 毫米。',
      )
    if (m.lane?.connects.startsWith('D'))
      s += '<p>' + link(laneId(m.lane.connects) + '/grade', '沿支巷看下一个接点 ↗') + '</p>'
  } else if (t.id === 'entry') {
    s +=
      h('进门以后') +
      para('红色实线是互动路线。绿虚线去其余房间。逐线检查与固定物的最短距离。') +
      table(m.rooms.map((r) => [r.name, fmt(r.measured, 3) + ' m'])) +
      para(m.event.trigger)
  } else {
    const byKind = {
      tower: [
        '从东口入塔',
        '四个入口接到同一圈内环。东口转入侧厅前，先让开过街的行人。',
        '步行约 142.21 米至厢门。塔内升降在 +800.6 米停靠。',
      ],
      rose: [
        '向海开一扇门',
        'D 档环廊外径 72 米，东露台宽 30 米，外挑 15 米。门前退 2 米，栏边退 1 米。',
        '开门后下三级，花园到露台下降 0.6 米。留出 6 米见方的表演区。',
      ],
      yard: [
        '旧轨之间',
        '在展时沿北廊绕行 234 米。船离场后先封轨，再开放 80 米直穿路。',
        '船型与尺度待定。图上只试排通行，升空净空另验。',
      ],
      shop: [
        '人走东阶，菜走提篮',
        '下层早市 +386 米。十开间中第五间留给菜筐。楼上是 +393 米的花廊住宅。',
        '放学经过屋顶街，走东阶再折回早市。下层的收件牌与楼上白灯联动。',
      ],
      bank: [
        '先入屋，再下海',
        '山巷口 +10.80 米。进门下 16 级到候船席，再下 36 级到 +2.13 米的栈桥。',
        '北面移交行李，旅客沿南面通行。潮差与船型另核。',
      ],
    }[t.id]
    if (byKind) s += h(byKind[0]) + para(byKind[1]) + para(byKind[2])
    else if (m.car)
      s +=
        h(m.car[5]) +
        para(m.service.note) +
        table([
          ['厢内宽 × 深', m.car[1] + ' × ' + m.car[2] + ' m'],
          ['净高', m.car[3] + ' m'],
          ['净开门', m.car[4] + ' m'],
        ]) +
        para(m.car[7]) +
        para(m.car[8])
    else
      s +=
        h(m.role) +
        table(
          m.segments.map((q) => [q.mode + ' ' + (q.part + 1), q.length + ' m · ' + q.risers + ' 级']),
        ) +
        para(
          m.kind === 'fold'
            ? '设置三列，两次折返。计算每列扣除转向平台后可容纳的踏步长度。'
            : '桥头坡段和踏步分开。步面图横向按实际投影展开。',
        )
    if (t.states) s += '<p class="reference">' + esc(t.states[step]) + '　·　设计演示</p>'
  }
  const near = neighbors[m.key]
  if (near) s += '<p>接着看　' + near.map((k) => link(k, book.byId[k].title)).join('　') + '</p>'
  const tight = report.review.find((r) => r.key === m.key)
  if (tight)
    s +=
      '<p class="priority">优先实测　·　扣除角色半径后，转角仅余约 ' +
      tight.reserveMm +
      ' mm。实机复查转身与碰撞。</p>'
  return s + '<button id="datafile">导出本处数据</button>'
}
const neighbors = {
  B000: ['yard', 'B021', 'carE'],
  yard: ['tower', 'carA', 'B000'],
  tower: ['rose', 'carF', 'B032'],
  rose: ['tower', 'yard'],
  H132: ['B026', 'carB'],
  B026: ['H132', 'carB'],
  stairB: ['B002', 'stairC'],
}

function row(r) {
  const m = book.byId[r.key]
  const target =
    {
      步线: m?.floor ? '/grade' : '/lane',
      门扇: '/door',
      人物: '/use',
      零件: '/part',
      引用: '/use',
      室内: '/entry',
      接坡: '/grade',
    }[r.group] ?? ''
  const ref = m ? link(m.key + target, m.key + ' ' + m.title) : '全境'
  return (
    '<div class="record"><b class="' +
    (r.review ? 'priority' : r.ok ? 'positive' : 'fail') +
    '">' +
    (r.review ? '优先实测' : r.ok ? '通过' : '需修正') +
    '</b><span>' +
    ref +
    '</span><span>' +
    esc(r.label) +
    '</span><span>' +
    esc(r.evidence) +
    '</span></div>'
  )
}
function showDesk(hash) {
  const [key, id, phase] = hash.split('/')
  const m = book.byId[key]
  if (!Object.hasOwn(book.byId, key)) {
    $('notice').hidden = false
    main.hidden = true
    $('notice').innerHTML =
      '<h1>没有这个编号</h1><p>可在目录搜索建筑，或' + link('B000', '从廊下早市开始') + '。</p>'
    return
  }
  const options = tabs(m),
    tab = options.find((t) => t.id === id) ?? options[0]
  const same = item === m && active?.id === tab.id && !$('desk').hidden
  item = m
  active = tab
  step = tab.states && /^[0-2]$/.test(phase) ? Number(phase) : 0
  $('desk').hidden = false
  $('back').href = '#' + hash
  $('crumb').textContent = m.group + '　/　' + m.key + '　/　' + m.role
  $('title').textContent = m.title
  document.title = m.title + ' · ' + tab.title + ' | 白塔山城'
  $('sources').innerHTML =
    (m.lot ? '<a href="' + m.source + '">总图定位 ↗</a>' : '') +
    '<a href="../#' +
    m.sheet +
    '">图 ' +
    m.sheet +
    ' 原稿 ↗</a>'
  $('tabs').innerHTML = options
    .map(
      (t) =>
        '<a class="tab" href="#' +
        m.key +
        '/' +
        t.id +
        '"' +
        (tab === t ? ' aria-current="page"' : '') +
        '><small>' +
        t.level +
        '</small>' +
        t.title +
        '</a>',
    )
    .join('')
  xml = tab.draw(m, book, step)
  paper.innerHTML = xml
  $('states').innerHTML = tab.states
    ? '<span>查看状态</span>' +
      tab.states
        .map(
          (state, i) =>
            '<a class="tab" href="#' +
            m.key +
            '/' +
            tab.id +
            '/' +
            i +
            '"' +
            (step === i ? ' aria-current="step"' : '') +
            '>' +
            esc(state) +
            '</a>',
        )
        .join('')
    : ''
  $('notes').innerHTML = notes(m, tab)
  $('datafile').onclick = () =>
    download(
      'WT-' + m.key + '.json',
      JSON.stringify(
        {
          ...exportRecord(m),
          source: book.data.source,
          units: 'm',
          audit: report.byKey[m.key],
          ...(m.market ? { market: book.data.market } : {}),
          ...(m.pier ? { pier: book.data.piers.find((p) => p.i === 132) } : {}),
          ...(['rose', 'tower', 'yard'].includes(m.key) ? { tower: book.data.tower } : {}),
        },
        null,
        2,
      ),
    )
  const records = report.byKey[m.key] || [],
    ok = records.filter((x) => x.ok).length
  $('evidence').innerHTML =
    '<div class="heading"><h2>本处核验</h2>' +
    link('audit', '看全城记录 →') +
    '</div>' +
    '<details' +
    (ok < records.length ? ' open' : '') +
    '><summary class="' +
    (ok < records.length ? 'fail' : 'positive') +
    '">' +
    ok +
    ' / ' +
    records.length +
    ' 项通过　·　查看取值</summary>' +
    records.map(row).join('') +
    '</details><p>图纸校核只涵盖标出的尺寸、平面路径和设计关系。实机碰撞、设备承载与作者审定分开记录。</p>'
  if (!same) {
    zoomTo(1)
    window.scrollTo(0, 0)
    catalogue(true)
  } else {
    $('states').querySelector('[aria-current]')?.focus({ preventScroll: true })
  }
}
function showRecords(reset = true) {
  if (reset) limit = 50
  const scope = $('scope').value,
    status = $('status').value,
    q = $('filter').value
  const rows = report.rows.filter(
    (r) =>
      (!scope || r.group === scope) &&
      (!status || (status === 'review' ? r.review : r.ok === (status === 'ok'))) &&
      (!q || match([r.key, r.label, r.evidence, book.byId[r.key]?.title].join(' '), q)),
  )
  $('matches').textContent = rows.length
    ? '显示 ' + Math.min(limit, rows.length) + ' / ' + rows.length + ' 项'
    : '当前条件下没有记录。'
  $('results').innerHTML = rows.slice(0, limit).map(row).join('')
  $('next').hidden = limit >= rows.length
}
function initAudit() {
  const { rows, passed, failed } = report
  $('ledger').classList.toggle('fail', failed.length > 0)
  $('ledger').textContent = failed.length ? '需修正 ' + failed.length : '核验记录'
  $('summary').innerHTML = [
    ['全境地块', book.lots.length],
    ['门前巷', Object.keys(book.lanes).length],
    ['设计检查通过', passed + ' / ' + rows.length],
    ['需修正', failed.length],
  ]
    .map(([name, v]) => '<div>' + name + '<b>' + v + '</b></div>')
    .join('')
  $('priority').hidden = !report.review.length
  $('priority').innerHTML =
    '<h2>先测这几处门前转角</h2><p>按半径 0.30 米的角色试走，扣除半径后的平面余量小于 0.05 米。以下数值按毫米取整。优先在实机里检查门框、衣摆和转身时的碰撞。</p><p>' +
    report.review
      .map((r) =>
        link(
          r.key + (book.byId[r.key].floor ? '/grade' : '/lane'),
          r.key + '　约 ' + r.reserveMm + ' mm ↗',
        ),
      )
      .join('　　 ') +
    '</p>'
  const groups = [...new Set(rows.map((r) => r.group))]
  $('scope').innerHTML =
    '<option value="">全部检查</option>' + groups.map((k) => '<option>' + k + '</option>').join('')
  if (failed.length) $('status').value = 'bad'
  $('later').innerHTML =
    '<h2>单独核验的工作</h2>' +
    waiting.map(([name, ex, k]) => '<p>' + link(k, name) + '　' + ex + '</p>').join('')
  for (const id of ['scope', 'status', 'filter']) $(id).oninput = () => showRecords()
  $('next').onclick = () => {
    limit += 50
    showRecords(false)
  }
  $('report').onclick = () =>
    download(
      'WT-L6-L7.json',
      JSON.stringify({
        type: '游戏空间设计校核',
        source: book.data.source,
        waiting,
        priority: report.review,
        rows,
        entries: book.lots.map((m) => ({
          ref: m.key,
          base: m.lot.base,
          threshold: m.y,
          geometry: m.access,
          source: m.sample,
        })),
        daily: book.daily,
      }),
    )
}
function route() {
  const hash = location.hash.slice(1) || 'B000',
    ledger = hash === 'audit'
  menu(false)
  main.hidden = false
  $('notice').hidden = true
  $('ledger').classList.toggle('active', ledger)
  $('audit').hidden = !ledger
  if (ledger) {
    $('desk').hidden = true
    document.title = '设计核验记录 | 白塔山城'
    catalogue(true)
    showRecords()
    window.scrollTo(0, 0)
  } else showDesk(hash)
}

async function init() {
  const [atlas, data] = await Promise.all([json('../atlas.json'), json('./survey.json')])
  book = createBook(atlas, data)
  report = audit(book)
  initAudit()
  $('index').hidden = false
  $('menu').onclick = () => menu(!$('index').classList.contains('shown'))
  $('close').onclick = $('veil').onclick = () => menu(false)
  narrow.addEventListener('change', () => menu(false))
  $('places').onclick = (e) => {
    if (e.target.closest('a')) menu(false)
  }
  $('query').oninput = () => catalogue()
  $('query').onkeydown = (e) => {
    if (e.key === 'Enter') $('places').querySelector('a')?.click()
  }
  for (const k of ['every', 'short'])
    $(k).onclick = () => {
      all = k === 'every'
      $('query').value = ''
      catalogue()
    }
  $('save').onclick = () =>
    download('WT-' + item.key + '-' + active.id + '-' + step + '.svg', xml, 'image/svg+xml')
  $('print').onclick = () => window.print()
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') menu(false)
    if (
      e.key === '/' &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !/INPUT|SELECT/.test(e.target.nodeName)
    ) {
      e.preventDefault()
      menu(true)
      $('query').select()
    }
  })
  bindZoom()
  window.addEventListener('hashchange', route)
  route()
}
init().catch((error) => {
  console.error('白塔详图载入失败', error)
  main.hidden = true
  $('notice').hidden = false
  $('notice').querySelector('h1').textContent = '详图未能加载'
  $('notice').querySelector('p').textContent = '请重新读取图纸或先查阅静态图。'
  $('retry').hidden = false
  $('retry').onclick = (e) => {
    e.preventDefault()
    location.reload()
  }
})
