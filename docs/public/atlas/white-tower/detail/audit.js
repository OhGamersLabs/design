import { approachCheck } from './approach.js'
import { fitting, fittingFits } from './fittings.js'
import { fits } from './doors.js'
import {
  dist,
  length,
  project,
  separation,
  inside,
  world,
  sum,
  round,
  between,
  spatialLength,
} from './geometry.js'
import { laneId, limit, stairLevel } from './grading.js'
import { families } from './places.js'
import { person } from './model.js'

const near = (a, b, t = 0.003) => Math.abs(a - b) <= t
const same = (a, b, t = 0.003) => dist(a, b) <= t
const valid = (...values) => values.every(Number.isFinite)
const nums = (a) => a.map(round).join(' / ')
const levels = (path) => path.map((p) => p[2])
const total = (segments, dim) => sum(segments.map((s) => s[dim]))

export function audit(book) {
  const { data, atlas, byId, lanes } = book
  const rows = [],
    byKey = {}
  function test(key, group, label, result, evidence) {
    const row = { key, group, label, ok: !!result, evidence }
    rows.push(row)
    ;(byKey[key] ??= []).push(row)
    return row
  }
  const all = (label, pass, note) => test('all', '总图', label, pass, note)
  const refs = new Set(book.lots.map((m) => m.key))
  all(
    '编号与剖面一一对应',
    refs.size === 474 &&
      book.lots.length === 474 &&
      Object.keys(atlas.sections).length === 474 &&
      Object.keys(data.homes).length === 463 &&
      book.lots.every((m) => atlas.lots[m.lot.i]?.ref === m.key),
    refs.size + ' 处地块 · ' + Object.keys(lanes).length + ' 条门前巷',
  )
  all(
    '主城与聚落齐全',
    Object.keys(atlas.styles).length === 13 &&
      data.settlements.length === 9 &&
      Object.keys(families).length === 22 &&
      Object.keys(families).every((code) => book.lots.some((m) => m.lot.code === code && m.featured)) &&
      book.highlights.every(Boolean) &&
      new Set(book.highlights.map((m) => m.key)).size === 38,
    '塔庭、十二种风貌、三镇、六处村驿',
  )
  all(
    '原图可追溯',
    book.all.every((m) => atlas.sheets.some((s) => s.id === m.sheet) && byId[m.sample]) &&
      Object.keys(byId).length === book.all.length &&
      data.events.length === 13 &&
      new Set(data.events.map((e) => e.family)).size === 13 &&
      Object.keys(data.floors).length === 12,
    '地块、详图、代表作与互动点',
  )
  const measure = approachCheck(book.lots, person.radius)
  for (const m of book.lots) {
    const { key, lot, outline, section: s, lane, access: a, floor, frame } = m
    const check = (name, pass, note, group = '接坡') => test(key, group, name, pass, note)
    check(
      '原地形与基底',
      s.code === key &&
        s.heights.length === 33 &&
        s.heights.every(Number.isFinite) &&
        near(s.length, dist(s.a, s.b)) &&
        near(s.base, lot.base) &&
        near(s.delta, lot.base - s.ground) &&
        lot.top > lot.base &&
        project(s.a, outline).gap < 0.005 &&
        project(s.b, outline).gap < 0.005,
      '剖线 ' + s.length + ' m，中心基底差 ' + s.delta + ' m',
    )
    check(
      '建筑外缘',
      same(outline[0], outline.at(-1)) &&
        outline.every((p) => valid(...p)) &&
        near(
          Math.abs(sum(outline.slice(1).map(([x, z], i) => x * outline[i][1] - z * outline[i][0])) / 2),
          lot.area,
          0.18,
        ),
      '占地 ' + round(lot.area) + ' m²，顶部 +' + lot.top + ' m',
    )
    if (m.rib) {
      const room = project([0, 0], outline).gap - data.tower.eastEntry.commonWalkRadius
      check(
        '肋脚让出内环',
        room > 4 && !lane && lot.base === 500,
        '肋脚至内环中线 ' + round(room) + ' m',
      )
    } else if (m.market) {
      testMarket(data, m, check)
    } else {
      check(
        '门位与净空',
        frame.hit.gap <= 0.003 &&
          m.w >= 1.2 &&
          frame.jamb >= m.w / 2 + 0.09 &&
          m.h >= person.height + 0.45 &&
          m.y + m.h <= lot.top &&
          near(lane.stops[0].y, lane.entry),
        '门宽 ' + m.w + ' m，高 ' + m.h + ' m，门槛 +' + m.y + ' m',
      )
      const safe = measure(m)
      const corner = check(
        '出门转角净距',
        safe.ok,
        (a.trace.turn ? '向门外走 ' + a.trace.turn + ' m 后转向' : '沿原巷线') +
          ' · 至 ' +
          safe.nearest +
          ' 最近 ' +
          round(safe.gap) +
          ' m，中心横移 ' +
          round(safe.offset) +
          ' m',
        '步线',
      )
      // A thin positive margin passes the schematic check. List these
      // approaches separately for first-pass collision testing in the game.
      corner.reserveMm = Math.round((safe.gap - person.radius) * 1000)
      corner.review = safe.ok && safe.gap - person.radius < 0.05
      const o = m.opening
      check(
        '门扇收纳',
        fits(m),
        o.type +
          ' · 短侧余墙 ' +
          o.pocket +
          ' m，需 ' +
          o.needSide +
          ' m。' +
          (o.overhead
            ? '上方与后方预留 ' + o.needHeader + ' / ' + o.needDepth + ' m。'
            : '两侧明装滑轨。'),
        '门扇',
      )
      const end = lane.points.at(-1),
        y = a.stops.at(-1).y
      let ok = false,
        desc = ''
      if (lane.joint) {
        const r = data.routes[lane.connects]
        const target = project(end, r.graphLink)
        ok =
          lane.joint.gap <= 0.003 &&
          near(lane.joint.y, y) &&
          near(target.foot[2], lane.floors.at(-1), 0.008) &&
          target.gap < 0.003 &&
          near(m.y, lot.base)
        desc = r.name + (lane.joint.steps != null ? ' · 该段第 ' + lane.joint.steps + ' 级后' : '')
      } else if (lane.connects.startsWith('D')) {
        const p = lanes[laneId(lane.connects)],
          hit = project(end, p.points)
        ok = hit.gap < 0.003 && p.stops.some((j) => near(j.d, hit.chain) && near(j.y, y))
        desc = '共用支巷 ' + lane.connects
      } else {
        const p = data.paths[lane.connects]
        ok = !!p && project(end, p.points).gap < 0.003 && near(lane.ground.at(-1), y)
        desc = p?.name
      }
      check(
        '门前巷接点',
        ok &&
          near(a.grade.line.at(-1)[0], lane.run) &&
          near(a.grade.line.at(-1)[1], y) &&
          near(a.grade.line[0][1], m.y),
        desc + '　+' + y + ' m',
      )
      check(
        '巷道与梯段容得下',
        lane.w >= 1.2 &&
          a.grade.parts.every((p) =>
            p.steps
              ? p.margin >= limit.end - 0.001 &&
                Math.abs(p.dy) / p.steps <= limit.rise + 0.0001 &&
                p.groups.every((n) => n <= limit.flight) &&
                sum(p.groups) === p.steps
              : Math.abs(p.dy) <= p.span * limit.slope + 0.0001,
          ) &&
          a.grade.line.every(([d, y], i, l) => valid(d, y) && (!i || d >= l[i - 1][0] - 0.001)),
        '巷宽 ' + lane.w + ' m，展开 ' + round(lane.run) + ' m，' + a.grade.steps + ' 级',
      )
      const shaft = a.shaft
      check(
        '门内外换层闭合',
        shaft
          ? near(shaft.high - shaft.low, Math.abs(a.travel)) &&
              (shaft.x != null
                ? lane.w >= shaft.w + 0.2 &&
                  shaft.x > shaft.d / 2 + 0.6 &&
                  a.stops[2].y === shaft.high &&
                  a.stops[1].y === shaft.low &&
                  a.stops[3].d - shaft.x >= shaft.d / 2 + 0.6
                : frame.depth >= shaft.d + 1.2 &&
                  frame.width >= shaft.w + 0.5 &&
                  shaft.high + 2.4 <= lot.top)
          : a.steps
            ? Math.abs(a.travel) / a.steps <= 0.18 && a.run <= frame.depth
            : near(a.y, lot.base),
        a.kind + ' · ' + round(Math.abs(a.travel)) + ' m',
      )
    }
    const entry = data.events.find((e) => e.building === lot.i)
    if (entry)
      check(
        '图 06 操作点',
        entry.id === lot.sheet && same(entry.doorXZ, m.door) && entry.family === lot.code,
        entry.time + ' ' + entry.worker + ' · ' + entry.task,
        '人物',
      )
    if (floor) {
      check(
        '入口层反投影',
        same(world(floor.door, floor), m.door) &&
          near(floor.datum, m.y) &&
          floor.rooms.length === 4 &&
          floor.rooms.filter((r) => r.trigger).length === 1,
        '图 ' + floor.sheet + '，原点 ' + nums(floor.origin),
        '室内',
      )
      for (const r of m.rooms) {
        check(
          r.name + ' · 净距',
          r.measured >= 0.6 &&
            near(r.measured, r.clearance, 0.005) &&
            same(r.route[0], floor.door) &&
            same(r.route.at(-1), r.at) &&
            near(length(r.route), r.pathLength, 0.012) &&
            r.route.length === r.routeXZ.length &&
            r.route.every((p, i) => same(world(p, floor), r.routeXZ[i], 0.005)),
          '步程 ' + round(length(r.route)) + ' m，中心线至障碍 ' + round(r.measured) + ' m',
          '室内',
        )
      }
    }
  }
  for (const m of book.all) {
    const d = m.device
    const reach = Math.hypot(d.reach, d.touch - person.elbow)
    if (m.sample !== m.key) {
      const sample = byId[m.sample]
      test(
        m.key,
        '引用',
        '同类操作点',
        sample?.device === d && sample?.featured && sample?.family === m.family,
        '引用 ' + m.sample + ' · ' + d.name + '，只在代表地点布置',
      )
      continue
    }
    const part = fitting(m)
    test(
      m.key,
      '零件',
      '原寸接触件',
      fittingFits(m),
      part.name + ' · 长 ' + part.L + ' mm，Ø ' + part.D + ' mm，销孔 Ø ' + part.pin + ' mm',
    )
    test(
      m.key,
      '人物',
      '操作区与反馈',
      reach <= person.reach &&
        d.width > 0 &&
        d.depth > 0 &&
        d.touch <= d.height &&
        d.touch >= 0.72 &&
        d.states.length === 3 &&
        new Set(d.states).size === 3 &&
        !!(m.event.trigger && m.event.feedback && d.reset),
      d.name + ' · 触点 ' + d.touch + ' m，距肘 ' + round(reach) + ' m',
    )
  }
  testSystems(book, test)
  const failed = rows.filter((r) => !r.ok)
  const review = rows.filter((r) => r.review).sort((a, b) => a.reserveMm - b.reserveMm)
  return { rows, failed, review, byKey, passed: rows.length - failed.length }
}

function testMarket(d, m, check) {
  const { bays, shell, passage, lift, eastSteps: e, lower, roof } = d.market
  const axis = d.routes.lift0.service
  check(
    '九摊与第五间',
    bays.length === 10 &&
      bays.every(
        (b, i) =>
          near(b.width, 7.5) &&
          near(b.start, shell[0] + i * b.width) &&
          b.use === (i === 4 ? '提篮升降台' : '摊位'),
      ) &&
      near(bays[4].start + bays[4].width / 2, lift[0]) &&
      near(shell[2] - shell[0], m.frame.width) &&
      near(shell[3] - shell[1], m.frame.depth) &&
      near(passage[3] - passage[1], 8),
    '75 × 18 m · 每间 7.5 m · 主廊 8 m',
  )
  check(
    '货台竖直对位',
    axis.length === 2 &&
      same(axis[0], axis[1]) &&
      same(m.door, axis[0]) &&
      axis[0][2] === lower &&
      axis[1][2] === roof &&
      m.lot.base === lower &&
      m.lot.top === roof &&
      lift[1] - lift[3] / 2 >= passage[3] &&
      lift[1] + lift[3] / 2 <= shell[3],
    '下层 +' + lower + ' → 上层 +' + roof + ' m，货台不侵入主廊',
  )
  const run = e.flights * e.treads * e.depth + sum(e.landings) + e.endSum
  check(
    '人员从东阶通行',
    e.flights === 3 &&
      e.risers === 14 &&
      near(e.flights * e.risers * e.rise, roof - lower) &&
      near(run, e.range[3] - e.range[1]) &&
      e.range[0] >= shell[2] &&
      d.streets.stair0.at(-1).risers === e.flights * e.risers,
    '3 × 14 级 · 投影 ' + round(run) + ' m',
  )
}

function testSystems(book, test) {
  const { data: d, daily, byId } = book,
    { tower: t, selected, upperWalk, yard, eastEntry: e, deck } = d.tower
  const check = (key, label, pass, note) => test(key, '通行', label, pass, note)
  const ribs = book.lots.filter((m) => m.rib)
  for (const [k, g] of Object.entries(d.gates)) {
    const clear = Math.min(...ribs.map((m) => separation(g.path, m.outline))) - g.width / 2
    check(
      'tower',
      { foot: '东', north: '北', west: '西', south: '南' }[k] + '口绕肋',
      ribs.length === 10 &&
        clear > 0 &&
        g.height === t.towerPlaza &&
        g.path.every((p, i) => same(p, e.outerPortals[k][i])),
      '通路宽 ' + g.width + ' m，边缘距肋脚最少 ' + round(clear) + ' m',
    )
  }
  check(
    'tower',
    '侧厅换乘',
    Object.keys(d.gates).length === 4 &&
      near(length(e.entry), e.toDoor) &&
      e.entry.every((p, i) => same(p, d.routes.inside0.service[i])) &&
      t.towerPlaza === 500 &&
      t.towerTip === 1000,
    '东侧梯前步程 ' + e.toDoor + ' m',
  )
  const free = selected.projection - 2 - 1
  const edge = Math.max(...deck.map((p) => p[0])),
    half = Math.max(...deck.map((p) => p[1]))
  check(
    'rose',
    'D 档与花园',
    selected.id === 'D' &&
      t.galleryFloorDiameter === 72 &&
      selected.width === 30 &&
      selected.projection === 15 &&
      selected.clearLength === free &&
      near(edge, 51) &&
      near(half, 15) &&
      near(Math.min(...deck.map((p) => p[1])), -15) &&
      t.walkingRadius + 1.5 < t.galleryFloorDiameter / 2 &&
      t.walkingRadius - 1.5 > t.shaftBodyDiameter / 2,
    '环廊外径 72 m · 30 × 15 m · 轴线净深 ' + free + ' m',
  )
  const stage = [
    [41, -3],
    [47, -3],
    [47, 3],
    [41, 3],
  ]
  check(
    'rose',
    '表演与退距',
    stage.every((p) => inside(p, deck) && project(p, deck).gap >= 1) &&
      near(stage[0][0] - 38, 3) &&
      near(50 - stage[1][0], 3) &&
      t.doorClear === 3.2 &&
      t.doorHeight === 4.2,
    '6 m 见方 · 拍摄中线两端各留 3 m',
  )
  check(
    'rose',
    '门外三级踏步',
    t.garden === 800.6 &&
      t.balcony === 800 &&
      t.stepCount === 3 &&
      t.stairDepth === 0.54 &&
      t.stairHeight === 0.2 &&
      near(t.stepCount * t.stairHeight, t.garden - t.balcony) &&
      near(upperWalk[0][2], t.garden) &&
      near(upperWalk.at(-1)[2], t.balcony) &&
      t.stairDepth * (t.stepCount - 1) <= dist(upperWalk[2], upperWalk[3]) &&
      t.rail === 1.1 &&
      t.human === person.height,
    '高差 0.60 m · 两踏面深 0.54 m · 环廊直行线在门内',
  )
  for (const [state, title, expected] of [
    ['before', '在展绕行', 234],
    ['after', '移展后直行', 80],
  ]) {
    const path = yard[state]
    const run = sum(path.legs.map((id) => length(d.routes[id].graphLink)))
    check(
      'yard',
      title,
      near(path.length, run, 0.01) &&
        path.length === expected &&
        path.legs.every((id, i) => {
          const r = d.routes[id]
          return (
            r.afterDeparture === (state === 'after') && r.a === path.via[i] && r.b === path.via[i + 1]
          )
        }),
      round(run) + ' m · ' + path.legs.length + ' 个街段',
    )
  }
  check(
    'yard',
    '仅试排占位',
    yard.status.includes('不定') &&
      yard.status.includes('试排') &&
      ['ship', 'shipLength', 'shipWidth', 'launch'].every((k) => !(k in yard)),
    '不推定船型、舰长或起飞轨迹',
  )
  const pier = d.piers.find((q) => q.i === 132),
    h = byId.H132
  check(
    'H132',
    '候船席与栈桥',
    near(h.y, 10.8) &&
      h.access.steps === 16 &&
      near(h.lot.base, 8.13) &&
      near(h.lot.base - 36 / 6, 2.13) &&
      near(length(pier.line), pier.length, 0.01) &&
      project(pier.line[0], h.outline).gap < 0.006,
    '+10.80 → +8.13 → +2.13 m · 16 级后再下 36 级',
  )
  for (const r of daily) {
    const ok =
      r.route.length + 1 === r.nodes.length &&
      r.route.every((id, i) => {
        const { a, b } = d.routes[id]
        return (
          id !== 'lift0' &&
          [a, b].includes(r.nodes[i]) &&
          [a, b].includes(r.nodes[i + 1]) &&
          r.nodes[i] !== r.nodes[i + 1]
        )
      })
    const distance = sum(r.route.map((id) => spatialLength(d.routes[id].graphLink)))
    check(
      'B000',
      r.period + '行路',
      ok &&
        near(distance, r.graphDistance, 0.005) &&
        (!r.route.includes('stair0') || r.nodes.includes('ne')),
      r.line + ' 路网折线长 ' + round(distance) + ' m',
    )
  }
  for (const m of book.extra.filter((m) => m.car)) {
    const [, w, z, h, door] = m.car
    const path = m.paths.flat(),
      high = levels(path)
    const freight = m.service.id === 'E'
    check(
      m.key,
      '站厅与车厢',
      w > door &&
        door >= (freight ? 1 : 1.2) &&
        z >= (freight ? 1 : 2) &&
        h >= (freight ? 1.6 : 2.1) &&
        m.service.legs.every(
          (id, i) =>
            d.routes[id].w > w + 0.35 && (i === 0 || same(m.paths[i][0], m.paths[i - 1].at(-1))),
        ) &&
        high.every(Number.isFinite) &&
        (!freight || m.device.width > w),
      '净宽 ' + w + ' m · 开门 ' + door + ' m · ' + (freight ? '限货' : '可载人'),
    )
    const diff = m.key === 'carF' ? Math.max(...high) - high[0] : Math.abs(high.at(-1) - high[0])
    check(
      m.key,
      '停靠高差',
      near(diff, [114, 67, 27, 33, 7, 300.6]['ABCDEF'.indexOf(m.service.id)]),
      '服务高差 ' + round(diff) + ' m',
    )
  }
  for (const [id, ss] of Object.entries(d.streets))
    for (const [i, s] of ss.entries()) {
      const target = s.turn ? 'stair' + s.turn : byId[id] ? id : id === 'stair0' ? 'B000' : 'all'
      const g = d.routes[id].graphLink
      let ok =
        near(s.length, dist(s.a, s.b)) &&
        near(s.end - s.start, s.dy) &&
        same(s.a, g[i]) &&
        same(s.b, g[i + 1]) &&
        near(s.start, g[i][2]) &&
        near(s.end, g[i + 1][2])
      if (s.risers) {
        const counts = s.pieces.map((p) => p[2])
        const tea = id === 'workshop0' && i === 0
        if (tea) {
          const b = byId.B002
          check(
            'B002',
            '茶棚平台对门',
            counts[1] === 18 &&
              s.pieces[2][0] === '茶棚平台' &&
              s.pieces[2][1] >= 1.2 &&
              s.risers === 58 &&
              near(stairLevel(s, 18), b.y) &&
              near(b.lane.joint.y, b.y),
            '18 级接 +389 m 茶棚，余 40 级抵转角',
          )
        }
        ok =
          ok &&
          sum(counts) === s.risers &&
          Math.abs(s.dy) / s.risers <= 0.18 &&
          s.pieces.every(
            ([, run, n], j) =>
              run >= 0 && (!n || (n <= (tea && j === 1 ? 18 : 16) && near((n - 1) * s.pitch, run))),
          )
        if (s.turn) {
          // Three runs share two end landings. Each column fits the same plan length.
          ok =
            ok &&
            s.clearWidth * 3 + s.reservedForFreight <= s.width &&
            s.clearWidth > 1.2 &&
            s.pieces.length === 13 &&
            [1, 5, 9].every((start) =>
              near(sum(s.pieces.slice(start, start + 3).map((q) => q[1])) + 2 * 2.35, s.length, 0.003),
            )
        } else ok = ok && near(sum(s.pieces.map((p) => p[1])), s.length, 0.012)
      } else ok = ok && Math.abs(s.dy) / s.length <= 0.1001
      check(
        target,
        d.routes[id].name + ' · ' + id + ' / ' + (i + 1),
        ok,
        s.mode + ' ' + s.length + ' m，' + (s.risers ? s.risers + ' 级' : '高差 ' + s.dy + ' m'),
      )
    }
}
