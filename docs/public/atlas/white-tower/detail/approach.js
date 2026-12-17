import { dist, inside, project, separation, length } from './geometry.js'

// Cut the opening out of the entry edge. Measuring to the closed polygon
// would report zero at every start, while measuring to its vertices misses
// long walls. The first and last points of this polyline are the two jambs.
export function entryWall({ frame, outline, w }) {
  const { edge, foot, run } = frame.hit
  const a = outline[edge],
    b = outline[edge + 1]
  const tangent = a.map((v, i) => (b[i] - v) / run)
  const jamb = (sign) => foot.map((x, i) => x + (sign * w * tangent[i]) / 2)
  return [jamb(1), ...outline.slice(edge + 1), ...outline.slice(1, edge + 1), jamb(-1)]
}

// Preserve the approved lane and its chainage for gradients. A straight
// village stair may run along the front wall. Step out on its level landing
// before turning, keeping the same door, public junction and land take.
export function traceFor(m, radius) {
  const axis = m.lane.points,
    wall = entryWall(m)
  const original = separation(axis, wall)
  if (original >= radius || axis.length !== 2) return { points: axis, original, turn: 0 }
  const { edge, run } = m.frame.hit
  const a = m.outline[edge],
    b = m.outline[edge + 1]
  const normal = [(b[1] - a[1]) / run, (a[0] - b[0]) / run]
  const out = (t) => m.door.map((v, i) => v + normal[i] * t)
  const bend = out(inside(out(0.05), m.outline) ? -0.6 : 0.6)
  return { points: [m.door, bend, axis.at(-1)], original, turn: 0.6 }
}

function bounds(points) {
  const xs = points.map((p) => p[0]),
    zs = points.map((p) => p[1])
  return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]
}

// Precompute exterior bounds once per audit. Closest wall distances are
// measured segment to segment, with the current minimum as pruning radius.
export function approachCheck(lots, radius) {
  const buildings = lots.map((m) => ({ key: m.key, outline: m.outline, box: bounds(m.outline) }))
  return function measure(m) {
    const { points, turn } = m.access.trace,
      axis = m.lane.points
    const [x, z, X, Z] = bounds(points)
    let gap = separation(points, entryWall(m)),
      nearest = m.key
    for (const {
      key,
      outline,
      box: [a, b, c, d],
    } of buildings) {
      if (key === m.key || a > X + gap || b > Z + gap || c < x - gap || d < z - gap) continue
      const candidate = inside(points[0], outline) ? 0 : separation(points, outline)
      if (candidate < gap) {
        gap = candidate
        nearest = key
      }
    }
    const okEnds = dist(points[0], m.door) < 0.001 && dist(points.at(-1), axis.at(-1)) < 0.001
    // Only the 2-point case admits a shortcut. Its buffered segment is convex,
    // so both legs stay in the lane if each vertex does.
    const offset = Math.max(...points.map((p) => project(p, axis).gap))
    const onAxis = points.length === axis.length && axis.every((p, i) => dist(p, points[i]) < 0.001)
    const onLanding =
      axis.length === 2 &&
      points.length === 3 &&
      turn === 0.6 &&
      Math.abs(dist(points[0], points[1]) - turn) < 0.001 &&
      m.access.grade.parts[0].margin >= turn &&
      project(points[1], axis).chain <= turn + 0.001 &&
      !inside(points[1], m.outline)
    return {
      ok: gap >= radius && okEnds && offset + radius <= m.lane.w / 2 && (turn ? onLanding : onAxis),
      gap,
      nearest,
      offset,
      planLength: length(points),
    }
  }
}
