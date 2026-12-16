import { trace } from './drafting.mjs'

// Clip each survey triangle to an elevation plane. Each crossing belongs to an
// edge shared with the next triangle. Stitch by edge IDs before rounding to SVG.
export function contours({ left, top, width, height, step, project, floor, levels }) {
  const nx = Math.ceil(width / step) + 3
  const nz = Math.ceil(height / step) + 3
  const points = Array.from({ length: nx * nz }, (_, i) => {
    const u = i % nx, v = Math.floor(i / nx)
    const x = left + (u - 1) * step, z = top + (v - 1) * step
    const y = u && v && u < nx - 1 && v < nz - 1 ? floor(x, z) : NaN
    return { x, z, y: Number.isFinite(y) ? y : -Infinity }
  })
  return levels.map(([y, color]) => {
    const next = new Map(), coords = new Map()
    function edge(a, b) {
      const key = Math.min(a, b) * points.length + Math.max(a, b)
      if (!coords.has(key)) {
        const p = points[a], q = points[b]
        const t = Number.isFinite(p.y + q.y) ? (y - p.y) / (q.y - p.y) : .5
        coords.set(key, project([p.x + t * (q.x - p.x), p.z + t * (q.z - p.z)]))
      }
      return key
    }
    function triangle(a, b, c) {
      const u = points[a].y >= y, v = points[b].y >= y, w = points[c].y >= y
      if (u === v && v === w) return
      const enter = !u && v ? edge(a, b) : !v && w ? edge(b, c) : edge(c, a)
      const exit = u && !v ? edge(a, b) : v && !w ? edge(b, c) : edge(c, a)
      next.set(enter, exit)
    }
    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i, d = a + nx + 1
        triangle(a, a + 1, d)
        triangle(a, d, a + nx)
      }
    }
    const rings = []
    for (const start of next.keys()) {
      const path = []
      let current = start
      do {
        if (!next.has(current)) throw Error('Unclosed terrain contour')
        path.push(coords.get(current))
        const to = next.get(current)
        next.delete(current)
        current = to
      } while (current !== start)
      path.push(path[0])
      const simple = simplify(path, .55)
      if (simple.length > 3) rings.push(trace(simple.slice(0, -1)) + 'Z')
    }
    return `<path d="${rings.join('')}" fill="${color}" fill-rule="evenodd" stroke="#385a51" stroke-width=".8" stroke-opacity=".36"/>`
  })
}

// Maximum deviation in drawing units. Keep fine coves without serialising
// thousands of intermediate samples on long straight sections.
function simplify(points, maxError) {
  const [x, y] = points[0], [a, b] = points.at(-1)
  const dx = a - x, dy = b - y, d2 = dx * dx + dy * dy
  let cut = 0, furthest = maxError
  for (let i = 1; i < points.length - 1; i++) {
    const [p, q] = points[i]
    const t = d2 ? Math.max(0, Math.min(1, ((p - x) * dx + (q - y) * dy) / d2)) : 0
    const error = Math.hypot(p - x - dx * t, q - y - dy * t)
    if (error > furthest) { cut = i; furthest = error }
  }
  return !cut ? [points[0], points.at(-1)]
    : [...simplify(points.slice(0, cut + 1), maxError).slice(0, -1), ...simplify(points.slice(cut), maxError)]
}
