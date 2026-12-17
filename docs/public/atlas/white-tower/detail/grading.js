import { sum, dist, length, project, round, clamp, mix } from './geometry.js'

// These are footprint budgets for a fictional walkable set, not building codes.
// Every flight uses one fewer horizontal tread than risers.
export const limit = { slope: 0.1, rise: 0.18, pitch: 0.28, flight: 16, rest: 1.2, end: 0.6 }
export const laneId = (id) => 'H' + id.slice(1).padStart(3, '0')
const reserve = (n) => {
  const f = Math.ceil(n / limit.flight)
  return n ? (n - f) * limit.pitch + (f - 1) * limit.rest + 2 * limit.end : 0
}

function capacity(run) {
  let n = 0
  while (reserve(n + 1) <= run + 0.00001) n++
  // A junction can occupy a very short stretch of an existing landing.
  return Math.max(n * limit.rise, Math.max(0, run - 2 * limit.end) * limit.slope)
}

export function flight(run, dy) {
  if (Math.abs(dy) < 0.0005)
    return { kind: '平段', steps: 0, groups: [], run, dy, margin: run / 2, span: 0 }
  const usable = run - 2 * limit.end
  if (Math.abs(dy) <= usable * limit.slope + 0.000001) {
    return { kind: '缓坡', steps: 0, groups: [], run, dy, margin: limit.end, span: usable }
  }
  const n = Math.ceil(Math.abs(dy) / limit.rise - 1e-7),
    f = Math.ceil(n / limit.flight)
  const groups = Array.from({ length: f }, (_, i) => Math.floor(n / f) + (i < n % f ? 1 : 0))
  const span = reserve(n) - 2 * limit.end
  return { kind: '台阶', steps: n, groups, run, dy, span, margin: (run - span) / 2 }
}

// Unroll the proposed walking surface, retaining vertical risers instead of drawing a ramp.
export function walkLine(stops) {
  const line = [[0, stops[0].y]],
    parts = []
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1],
      b = stops[i],
      part = flight(b.d - a.d, b.y - a.y)
    parts.push(part)
    let x = a.d + part.margin,
      y = a.y
    line.push([x, y])
    if (!part.steps) line.push([x + part.span, b.y])
    part.groups.forEach((n, j) => {
      if (j) {
        x += limit.rest
        line.push([x, y])
      }
      for (let k = 0; k < n; k++) {
        if (k) {
          x += limit.pitch
          line.push([x, y])
        }
        y += part.dy / part.steps
        line.push([x, y])
      }
    })
    line.push([b.d, b.y])
  }
  return { line, parts, steps: sum(parts.map((p) => p.steps)) }
}

function groundAt(lane, chain) {
  let d = chain
  for (let i = 1; i < lane.points.length; i++) {
    const run = dist(lane.points[i - 1], lane.points[i])
    if (d <= run && run > 0) return mix([lane.ground[i - 1]], [lane.ground[i]], d / run)[0]
    d -= run
  }
  return lane.ground.at(-1)
}

// Rural side lanes are trees. A child often meets the middle of a parent lane.
// Split there first. Passing acceptable heights up and back down the tree keeps the
// common threshold identical on both drawings. H132 has a fixed upper entrance.
export function gradeLanes(atlas, data) {
  const lines = {},
    lots = new Map(atlas.lots.map((l) => [l.ref, l]))
  for (const [ref, h] of Object.entries(data.homes)) {
    const run = length(h.points)
    const entry = ref === 'H132' ? 10.8 : lots.get(ref).base
    const start = { d: 0, goal: entry, ref, fixed: ref === 'H132' },
      end = { d: run, goal: h.ground.at(-1) }
    lines[ref] = { ...h, ref, run, stops: [start, end], start, end }
  }
  for (const line of Object.values(lines)) {
    const { connects, points, ref, start, end } = line
    if (ref.startsWith('B')) {
      line.joint = junction(points.at(-1), data.streets[connects])
      start.y = line.floors[0]
      end.y = line.joint.y
      continue
    }
    if (connects.startsWith('R')) {
      end.fixed = true
      continue
    }
    const parent = lines[laneId(connects)]
    if (!parent) throw Error(ref + ' 支巷去向无效')
    const hit = project(points.at(-1), parent.points)
    let joint = parent.stops.find((p) => Math.abs(p.d - hit.chain) < 0.002)
    if (!joint) {
      joint = { d: hit.chain, goal: groundAt(parent, hit.chain) }
      parent.stops.push(joint)
    }
    line.stops[1] = { d: line.run, joint }
  }

  // Joint nodes can be endpoints shared by three or more lanes.
  const vertex = (s) => (s.joint ? vertex(s.joint) : s)
  const roots = []
  for (const line of Object.values(lines)) {
    if (!line.ref.startsWith('H')) continue
    line.stops.sort((a, b) => a.d - b.d)
    if (line.connects.startsWith('R')) roots.push(line.end)
    for (let i = 1; i < line.stops.length; i++) {
      const a = line.stops[i - 1],
        b = line.stops[i]
      const next = vertex(b),
        reach = capacity(b.d - a.d)
      ;(next.children ??= []).push({ node: vertex(a), reach })
    }
  }
  function bounds(node) {
    node.low = node.fixed ? node.goal : -Infinity
    node.high = node.fixed ? node.goal : Infinity
    for (const { node: child, reach } of node.children || []) {
      bounds(child)
      node.low = Math.max(node.low, child.low - reach)
      node.high = Math.min(node.high, child.high + reach)
    }
    if (node.low > node.high + 0.00001) throw Error('固定高程之间无法接通 ' + (node.ref || node.goal))
  }
  function place(node, low, high) {
    node.y = round(clamp(node.goal, Math.max(low, node.low), Math.min(high, node.high)))
    for (const { node: child, reach } of node.children || [])
      place(child, node.y - reach, node.y + reach)
  }
  roots.forEach((r) => {
    bounds(r)
    place(r, r.low, r.high)
  })
  for (const line of Object.values(lines)) {
    line.stops = line.stops.map((s) => ({ d: s.d, y: vertex(s).y }))
    if (line.stops.some((p) => !Number.isFinite(p.y))) throw Error(line.ref + ' 支巷没有出口')
    line.grade = walkLine(line.stops)
    line.entry = line.stops[0].y
    delete line.start
    delete line.end
  }
  return lines
}

// A high street must never turn into a door above the roof. Reserve a through-car
// on the cliff side of the first stretch, with flat landings at each end.
// All other changes of floor happen INSIDE the threshold, leaving the lane shared.
export function threshold(lot, lane, frame) {
  const delta = round(lane.entry - lot.base)
  const cliff = lane.entry > lot.top - 2.7
  if (cliff) {
    const [a, b, ...rest] = lane.stops
    const lower = { d: b.d - 2.5, y: lot.base },
      upper = { d: b.d - 2.5, y: b.y }
    const start = { ...a, y: lot.base }
    const last = walkLine([upper, b, ...rest])
    const stops = [start, lower, upper, b, ...rest]
    const grade = {
      ...last,
      line: [[0, start.y], [lower.d, start.y], [upper.d, b.y], ...last.line.slice(1)],
    }
    return {
      kind: '岩壁穿行厢',
      y: lot.base,
      travel: round(b.y - lot.base),
      steps: 0,
      grade,
      stops,
      shaft: { w: 1.9, d: 1.9, x: upper.d, low: start.y, high: b.y },
    }
  }
  const common = { y: lane.entry, grade: lane.grade, stops: lane.stops, travel: delta }
  if (!delta) return { ...common, kind: '齐平入户', steps: 0 }
  // Two runs at right angles to the street. Allow at least 1.20 at both ends.
  const steps = lot.ref === 'H132' ? 16 : Math.ceil(Math.abs(delta) / 0.18 - 1e-7)
  const run = (Math.ceil(steps / 2) - 1) * 0.28 + 2.4
  if (steps <= 32 && frame.depth >= run && frame.width >= 3.2) {
    return { ...common, kind: lot.ref === 'H132' ? '候船屋双跑梯' : '门内错层梯', steps, run }
  }
  return {
    ...common,
    kind: '内嵌升降厢',
    steps: 0,
    shaft: { w: 1.9, d: 2.2, low: Math.min(lane.entry, lot.base), high: Math.max(lane.entry, lot.base) },
  }
}

// The graph is linear between landings. On a stepped street the actual walking
// level is the tread at that chainage. It can differ from the graph by metres.
export function stairLevel(segment, n) {
  // The original first flight lands at the tea stall. Its two pitches differ
  // by less than a millimetre per rise, but the threshold must be flush.
  if (segment.id === 'workshop0' && segment.part === 0) {
    const tea = 389
    return n <= 18
      ? segment.start + (n * (tea - segment.start)) / 18
      : tea + ((n - 18) * (segment.end - tea)) / 40
  }
  return segment.start + (n * (segment.end - segment.start)) / segment.risers
}
export function junction(point, street) {
  const edge = project(point, [street[0].a, ...street.map((s) => s.b)])
  const s = street[edge.edge],
    x = edge.t * s.length
  if (s.turn && x > 0.004 && x < s.length - 0.004) throw Error(s.id + ' 折返点需指定列号')
  if (s.mode !== '直梯')
    return { gap: edge.gap, y: round(s.start + edge.t * (s.end - s.start)), part: s.part }
  let rest = x,
    steps = 0
  for (const [, run, n] of s.pieces) {
    if (rest < run) {
      if (n) steps += Math.min(n, Math.floor(rest / s.pitch) + 1)
      break
    }
    steps += n
    rest -= run
  }
  return { gap: edge.gap, y: round(stairLevel(s, steps)), part: s.part, steps }
}
