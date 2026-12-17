import { round } from './geometry.js'

// The local entrance edge stops at the chamfer. A projected facade can extend
// well past this boundary, so its apparent width is not a usable door pocket.
export function openingFor(frame, w, h, y, top, rural) {
  const edge = frame.hit.edge
  const [left, right] = [-frame.local[edge][0] - w / 2, frame.local[edge + 1][0] - w / 2]
  const pocket = Math.min(left, right),
    track = 0.09
  const overhead = pocket < w / 2 + track
  return {
    type: overhead ? '分节上翻门' : '双扇侧滑门',
    overhead,
    states: ['待机', overhead ? '上翻' : '横移', '全开'],
    switchHeight: rural ? 0.97 : 1.04,
    pocket: round(pocket),
    left: round(left),
    right: round(right),
    track,
    header: round(top - y - h),
    depth: round(frame.depth),
    needSide: round((overhead ? 0 : w / 2) + track),
    needHeader: overhead ? 0.38 : 0.12,
    needDepth: overhead ? round(h + 0.32) : 0.12,
  }
}

// This is an envelope check. Interior beams, motors and collision meshes
// are separate tests when the street is built.
export function fits(m) {
  const { opening: o, w, h, y, lot, frame } = m
  const edge = frame.hit.edge
  const side = Math.min(-frame.local[edge][0], frame.local[edge + 1][0]) - w / 2
  return (
    Math.abs(o.pocket - side) <= 0.00051 &&
    side >= 0.09 + (o.overhead ? 0 : w / 2) &&
    o.switchHeight >= 0.9 &&
    o.switchHeight <= 1.2 &&
    lot.top - y - h >= (o.overhead ? 0.38 : 0.12) &&
    frame.depth >= (o.overhead ? h + 0.32 : 0.12) &&
    o.overhead === side < w / 2 + 0.09
  )
}
