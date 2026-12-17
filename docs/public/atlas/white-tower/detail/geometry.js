// Plan coordinates are X east / Z south. Height, when present, is the third coordinate.
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
export const sum = (list) => list.reduce((a, b) => a + b, 0)
export const length = (path) => sum(path.slice(1).map((p, i) => dist(path[i], p)))
export const spatialLength = (path) =>
  sum(path.slice(1).map((p, i) => Math.hypot(dist(path[i], p), p[2] - path[i][2])))
export const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
export const round = (n) => Math.round(n * 1000) / 1000
export const mix = (a, b, t) => a.map((x, i) => x + t * (b[i] - x))
export const between = (x, a, b, eps = 0.002) => x >= Math.min(a, b) - eps && x <= Math.max(a, b) + eps

export function project(p, points) {
  let start = 0,
    hit = { gap: Infinity }
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      run = dist(a, b)
    if (run < 1e-7) continue
    const t = clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (run * run), 0, 1)
    const foot = mix(a, b, t),
      gap = dist(foot, p)
    if (gap < hit.gap) hit = { gap, foot, chain: start + t * run, edge: i - 1, t, run }
    start += run
  }
  return hit
}

export function atDistance(points, d) {
  for (let i = 1; i < points.length; i++) {
    const l = dist(points[i - 1], points[i])
    if (l > 0 && d <= l) return mix(points[i - 1], points[i], clamp(d / l, 0, 1))
    d -= l
  }
  return points.at(-1)
}

export function inside(point, loop) {
  let state = false
  for (let i = 1; i < loop.length; i++) {
    const [x, z] = point,
      [a, b] = loop[i - 1],
      [c, d] = loop[i]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) state = !state
  }
  return state
}

function cross(p, a, b) {
  return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
}

// Shortest distance between two polylines. Endpoint distances alone miss crossings.
export function separation(line, other) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i]
    for (let j = 1; j < other.length; j++) {
      const p = other[j - 1],
        q = other[j]
      if (cross(p, a, b) * cross(q, a, b) < 0 && cross(a, p, q) * cross(b, p, q) < 0) return 0
    }
  }
  return Math.min(...line.map((p) => project(p, other).gap), ...other.map((p) => project(p, line).gap))
}

export function routeClearance(path, fixtures) {
  let best = Infinity
  for (const [, loop, voids] of fixtures) {
    if (inside(path[0], loop) && !voids.some((v) => inside(path[0], v))) return 0
    for (const edge of [loop, ...voids]) best = Math.min(best, separation(path, edge))
  }
  return best
}

export function world(point, floor) {
  const [u, v] = point,
    t = (floor.orientation * Math.PI) / 180
  return [
    floor.origin[0] + u * Math.cos(t) - v * Math.sin(t),
    floor.origin[1] + u * Math.sin(t) + v * Math.cos(t),
  ]
}

// The frame follows the actual street edge, including the chamfer of the foundry.
export function doorFrame(outline, door) {
  const hit = project(door, outline),
    a = outline[hit.edge],
    b = outline[hit.edge + 1]
  const u = (b[0] - a[0]) / hit.run,
    v = (b[1] - a[1]) / hit.run
  const sign = inside([door[0] - v * 0.05, door[1] + u * 0.05], outline) ? 1 : -1
  const local = outline.map(([x, z]) => [
    (x - door[0]) * u + (z - door[1]) * v,
    (-(x - door[0]) * v + (z - door[1]) * u) * sign,
  ])
  const xs = local.map((p) => p[0]),
    zs = local.map((p) => p[1])
  return {
    hit,
    local,
    width: Math.max(...xs) - Math.min(...xs),
    depth: Math.max(...zs) - Math.min(...zs),
    left: -Math.min(...xs),
    jamb: Math.min(dist(door, a), dist(door, b)),
    azimuth: ((Math.atan2(sign * v, -sign * u) * 180) / Math.PI + 360) % 360,
  }
}
