import { traceFor } from './approach.js'
import { openingFor } from './doors.js'
import { doorFrame, routeClearance, length, round, atDistance, spatialLength, sum } from './geometry.js'
import { gradeLanes, threshold } from './grading.js'
import { families } from './places.js'
import { tools, ferry, ribLamp, details, carTool, cars } from './objects.js'

export const person = { height: 1.7, shoulder: 0.5, eye: 1.58, radius: 0.3, elbow: 1.0, reach: 0.6 }
export const hamlet = {
  T1: 'H037',
  T2: 'H104',
  T3: 'H169',
  V1: 'H182',
  V2: 'H199',
  V3: 'H206',
  V4: 'H220',
  V5: 'H234',
  V6: 'H244',
}
export const towns = Object.keys(hamlet)
export const cityRef = (i) => 'B' + String(i).padStart(3, '0')
export const chapterOrder = [
  '悬街',
  '塔庭',
  '西鞍',
  '北麓',
  '南肩',
  '东坡',
  '三镇',
  '六处村驿',
  '换乘',
  '桥与阶',
]
export const readerFor = (lot) => (lot ? '../#' + lot.locate + '/' + lot.i : '../#02')

function baseNotes(type, cut, fill) {
  if (type === 'rib') return ['肋脚嵌岩', '沿肋外弧绕行。石脚内留检修缝，灯槽开在背风面，肋间不增设门。']
  if (cut > 2 && fill > 2)
    return ['穿坡双层', '上坡退成挡土夹廊，下坡把高台打开作通风层。两端各布一道检修口，截水沟在高侧。']
  if (fill > 3)
    return ['下坡架廊', '低侧架券，内侧退作设备层。支脚落在分层岩台上，落水管沿券背入碎石沟。']
  if (cut > 1.4) return ['背山挡墙', '高侧开挡墙内沟，墙地之间留可检修的干缝。山水沿墙脚绕过门槛。']
  if (fill > 1.2) return ['叠石台脚', '低侧用分层毛石台，外沿间断开泄水孔。踏步落在外台，台内填碎石。']
  return ['浅台顺坡', '基面微抬，门前横沟就近接侧沟，干铺石沿等高线收边。']
}

function lotDetail(lot, atlas, data, lanes) {
  const { ref, code, type, block } = lot
  const rural = type === 'outlot',
    rib = type === 'rib',
    market = type === 'market',
    pier = ref === 'H132'
  const lane = lanes[ref],
    floor = data.floors[ref],
    s = atlas.sections[ref]
  const family = families[code],
    sample = rural ? hamlet[code] : cityRef(atlas.sites[code])
  const featured = ref === sample || pier
  const outline = lot.footprintXZ || lane.outline
  const event = data.events.find((q) => q.family === code)
  const door = lane?.points[0] ?? (market ? event.doorXZ : atDistance(outline, length(outline) / 2))
  const frame = doorFrame(outline, door)
  const access = lane ? threshold(lot, lane, frame) : null
  const w = rib
    ? 0
    : market
      ? data.market.passage[3] - data.market.passage[1]
      : (floor?.doorW ?? (pier ? 2.9 : Math.min(rural ? 1.45 : 2, lane.w - 0.16, 2 * frame.jamb - 0.24)))
  const h = rib
    ? 0
    : market
      ? 4.2
      : Math.min(rural ? 2.4 : 3.25, lot.top - (access?.y ?? lot.base) - 0.3)
  const y = access?.y ?? lot.base
  const raw = atlas.sections[lot.ref].heights
  const cut = Math.max(0, ...raw.map((v) => v - lot.base)),
    fill = Math.max(0, ...raw.map((v) => lot.base - v))
  const device = pier ? ferry : rib ? ribLamp : tools[code]
  const rooms =
    floor?.rooms.map((r) => ({ ...r, measured: routeClearance(r.route, floor.fixtures) })) || []
  const title = pier
    ? '东渡口候船屋'
    : rib
      ? '塔肋落脚 · ' + (lot.i - 37)
      : rural && featured
        ? block + ' · ' + device.name
        : featured
          ? event.name
          : lot.title
  const role = rib
    ? '肋间绕行'
    : market
      ? '摊廊与屋顶'
      : floor
        ? '实绘入口层'
        : pier
          ? '渡口换层'
          : rural
            ? '聚落门址'
            : '街坊门址'
  const base = baseNotes(type, cut, fill)
  const elevated = lot.top - lot.base
  const tallBay =
    featured &&
    !rural &&
    ['dome', 'saw', 'double', 'sail', 'kiln', 'winch', 'rib', 'vault', 'station', 'gate'].includes(
      family.roof,
    )
  const levels =
    rib || market
      ? 1
      : Math.max(
          1,
          Math.round((elevated - Math.min(elevated * 0.18, 4)) / (rural ? 3.8 : tallBay ? 8.5 : 4.8)),
        )
  const roof =
    !featured && ['dome', 'gate', 'kiln', 'winch', 'beacon'].includes(family.roof)
      ? 'court'
      : family.roof
  return {
    key: ref,
    lot,
    section: s,
    floor,
    outline,
    door,
    frame,
    access,
    lane,
    market,
    rural,
    rib,
    pier,
    featured,
    keyName: family.name,
    title,
    role,
    family,
    levels,
    roof,
    device,
    event: device.event || event,
    sample: pier || rib ? ref : sample,
    group: rural ? (code[0] === 'T' ? '三镇' : '六处村驿') : block,
    opening: lane ? openingFor(frame, round(w), round(h), y, lot.top, rural) : null,
    sheet: rural && !pier ? lot.locate : lot.sheet,
    rooms,
    w: round(w),
    h: round(h),
    y,
    cut,
    fill,
    base,
    rise: elevated,
    source: readerFor(lot),
    kind: 'lot',
  }
}

function shared(data) {
  const other = []
  function add(key, group, title, sheet, role, device, trigger, feedback, extra = {}) {
    other.push({
      key,
      group,
      title,
      role,
      device,
      sheet,
      kind: key,
      source: '../#' + sheet,
      event: device.event || { trigger, feedback },
      featured: true,
      sample: key,
      ...extra,
    })
  }
  add(
    'tower',
    '塔庭',
    '东口换乘厅',
    '22',
    '四口与内环',
    details.tower,
    '从东口绕过第一道石肋，在侧柱呼叫花园厢。',
    '环廊灯从右向左亮起，先留出门的人离开。',
  )
  add(
    'rose',
    '塔庭',
    '白玫瑰环廊与东露台',
    '23',
    '花园与门槛',
    details.rose,
    '从花园侧解除门锁，让门扇平移收进两侧墙袋。',
    '东门开至净宽，三级踏步边灯亮起。关门时环廊仍可绕行。',
  )
  add(
    'yard',
    '悬街',
    '历史展场',
    '21',
    '在展与离场',
    details.yard,
    '比较船体在展和离场后的行人路线。',
    '铺平托座之间的旧轨，展签翻面，北廊与侧摊原位保留。',
  )
  for (const [i, r] of data.transit.entries()) {
    const device = carTool(i)
    add(
      'car' + r.id,
      '换乘',
      r.mode,
      r.ref,
      cars[i][5],
      device,
      '关栅后扣紧菜筐。',
      '上层灯先亮，取货栅才解锁。',
      {
        kind: 'car',
        service: r,
        car: cars[i],
        paths: r.legs.map((k) => data.routes[k].service ?? data.routes[k].graphLink),
      },
    )
  }
  for (const id of ['arch0', 'pages1', 'cast1']) {
    const segments = id === 'cast1' ? data.streets[id].slice(1) : data.streets[id]
    add(
      id,
      '桥与阶',
      data.routes[id].name + { arch0: '', pages1: ' · 东段', cast1: ' · 下段' }[id],
      '26',
      '桥头与步道',
      details.bridge,
      '在桥头的铜护角下按一下试灯键。',
      '桥沿向下一级逐段点亮，中间留给行人。',
      { kind: 'bridge', segments },
    )
  }
  const turns = Object.values(data.streets)
    .flat()
    .filter((s) => s.turn)
    .sort((a, b) => a.turn.localeCompare(b.turn))
  for (const s of turns) {
    add(
      'stair' + s.turn,
      '桥与阶',
      data.routes[s.id].name + ' · ' + s.turn + ' 段',
      '28',
      '三列折返',
      details.fold,
      s.carrier?.length ? '在端部交接窗解开托盘盖。' : '沿内侧登阶，在平台交接窗投递山信。',
      '锁销弹回，平台的白牌翻面。转弯处不设排队线。',
      { kind: 'fold', segments: [s] },
    )
  }
  return other
}

export function createBook(atlas, data) {
  const lanes = gradeLanes(atlas, data)
  // Sheet 06 used the basket graph edge as a shortcut. Children take the east stairs.
  const daily = data.daily.map((item) => {
    if (item.id !== 'dusk') return item
    const route = ['porcelain1', 'spring0', 'hand0', 'stair0', 'market2']
    return {
      ...item,
      route,
      graphDistance: round(sum(route.map((id) => spatialLength(data.routes[id].graphLink)))),
      nodes: ['courtyard', 'stair', 'upper', 'roof', 'ne', 'awning'],
      line: '沿瓷阶回家，经屋顶街和东阶步行到早市。',
    }
  })
  const lots = atlas.lots.map((l) => lotDetail(l, atlas, data, lanes))
  for (const m of lots) if (m.lane) m.access.trace = traceFor(m, person.radius)
  const extra = shared(data)
  const all = [...lots, ...extra]
  const byId = Object.fromEntries(all.map((m) => [m.key, m]))
  const highlights = [
    'B000',
    'yard',
    'B021',
    'tower',
    'rose',
    'B032',
    'B008',
    'B010',
    'B014',
    'B016',
    'B018',
    'B012',
    'B028',
    'B030',
    'B025',
    'B026',
    'H132',
    ...Object.values(hamlet),
    ...extra.filter((m) => ['car', 'bridge', 'fold'].includes(m.kind)).map((m) => m.key),
  ]
  return {
    all,
    lots,
    atlas,
    data,
    daily,
    lanes,
    extra,
    byId,
    highlights: highlights.map((id) => byId[id]),
  }
}

// Use the same ordered set for sidebar groups and previous / next links.
export function chapterPages(list, current) {
  const groups = chapterOrder.map((name) => ({ name, entries: list.filter((m) => m.group === name) }))
  const sequence = groups.flatMap((group) => group.entries)
  const index = sequence.indexOf(current)
  const size = sequence.length
  const neighbors =
    index < 0 || size < 2 ? [] : [sequence[(index + size - 1) % size], sequence[(index + 1) % size]]
  return { groups, neighbors }
}
