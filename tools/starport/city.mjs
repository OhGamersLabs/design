import { ink, muted, sea, paper, rust, ochre, teal, px, range, poly, line, ring, box, text, halo, sheet, scaleBar, north } from './drafting.mjs'
import { contours } from './terrain.mjs'

const W = 1280, H = 1080, x0 = W / 2, z0 = H / 2, k = .188
const at = ([x, z]) => [x0 + x * k, z0 + z * k]
const ray = (r, deg) => at([r * Math.sin(deg * Math.PI / 180), -r * Math.cos(deg * Math.PI / 180)])
const mark = (r, ...style) => ring(x0, z0, r * k, ...style)
const route = (points, ...style) => line(points.map(at), ...style)

export function relief({ rockFloor, step }) {
  return contours({
    left: -3100, top: -2575, width: 5950, height: 5150, step, project: at, floor: rockFloor,
    levels: [
      [0,'#efdca9'],[8,'#e3d7b6'],[18,'#d9d7b8'],[35,'#cad3b5'],[65,'#b9cdae'],
      [100,'#aac3a1'],[140,'#98b69c'],[180,'#82a99a'],[225,'#779e8e'],
      [275,'#6a9087'],[325,'#68847f'],[375,'#617577'],[425,'#53686b'],[470,'#425861'],
    ],
  })
}

// Follow actual lower road centre lines. Never extend a path across an
// unconnected junction just to make an illustration look continuous.
function traverse(roads) {
  const first = roads.find(r => r.ridge).trail
  const start = first.findIndex(([x,z]) => x === -2400 && z === 0)
  if (start < 0) throw Error('Missing ridge fork')
  const points = first.slice(start)
  const ids = ['L18','L21','L17','L13','L11','L10','L08']
  for (const [index, to] of ids.entries()) {
    if (!index) continue
    const from = ids[index-1]
    const r = roads.find(r => r.from === from && r.to === to || r.from === to && r.to === from)
    const path = r.from === from ? r.trail : r.trail.toReversed()
    if (Math.hypot(points.at(-1)[0] - path[0][0], points.at(-1)[1] - path[0][1]) > .01) throw Error('Trail discontinuity')
    points.push(...path.slice(1))
  }
  return points
}

function lowerCity(g) {
  const walk = traverse(g.causeways)
  const km = walk.slice(1).reduce((d, [x,z], i) => d + Math.hypot(x - walk[i][0], z - walk[i][1]), 0) / 1000
  const out = [
    mark(g.DECK_RADIUS, 'none', ink, 5, 'opacity=".32"'),
    mark(g.DECK_RADIUS, 'none', paper, 3, 'stroke-dasharray="11 9"'),
    ...g.causeways.map(({trail}) => route(trail, muted, 6, 'opacity=".65"')),
    ...g.causeways.map(({trail}) => route(trail, paper, 3.5)),
    route(walk, paper, 11), route(walk, rust, 6),
    ...g.places.filter(p=>p.id.startsWith('L')).map(p => ring(...at([p.x,p.z]), 5.7, paper, ink, 2.7)),
  ]
  // Offsets keep lettering off route junctions and the two depth frames.
  const labels = [
    ['L22','高墙灰隙',-52,-26], ['L01','暗账冷港',46,34], ['L09','东海湾',33,-28],
    ['L18','蒸汽无名坊',30,44], ['L21','铁骨修械廊',20,-34], ['L17','峡湾浮台',-63,53],
    ['L13','铝牌桥市',31,-21], ['L10','烟火运河',-15,46], ['L08','回响酒馆',39,40],
    ['L05','迎星总站',57,-15], ['L07','磁浮总站',48,-18], ['L06','纪念干坞',27,45],
  ]
  for (const [id, title, dx, dz] of labels) {
    const p = g.placesById[id], [x,z] = at([p.x,p.z])
    out.push(text(x + dx, z + dz, title, 25, ink, 'middle', halo))
  }
  out.push(text(56,914,'西山至回响酒馆',23,ink,'start',halo),
    line([[56,946],[112,946]],rust,6),text(126,953,'平距 '+km.toFixed(2)+' km',21,ink,'start',halo))
  return out
}

function upperCity(g) {
  const out = [mark(g.DECK_RADIUS,'#f4ecd8',ink,4)]
  const fills = ['#e4d4b4','#c5deda','#e7d1a3','#d6dfbf','#dac5b2','#c6d2d6']
  for (let i=0; i<6; i++) {
    const points = range(61).map(j => ray(g.DECK_RADIUS-20, i*60+j))
    out.push(poly([[x0,z0], ...points], fills[i]))
  }
  for (const {deg, bands} of g.skyWalks) {
    for (const [a,b] of bands) {
      const p = [ray(a,deg),ray(b,deg)]
      out.push(line(p,paper,10),line(p,'#69b5b0',5))
    }
  }
  for (const [r,width] of g.city.canals) {
    out.push(mark(r,'none',paper,k*width+6),mark(r,'none',teal,k*width))
  }
  for (const [r, angle, w, d] of g.city.bridges) {
    const [x,z] = ray(r,angle)
    out.push(box(x-k*w/2,z-k*d/2,k*w,k*d,paper,
      `stroke="${ink}" stroke-width="1.3" transform="rotate(${angle} ${px(x)} ${px(z)})"`))
  }
  for (const p of g.places.filter(p => p.id.startsWith('U'))) {
    const [x,z] = at([p.x0,p.z0])
    out.push(box(x - p.w*k/2, z - p.d*k/2, p.w*k, p.d*k, '#7e8d82', 'opacity=".77"'),
      ring(...at([p.x,p.z]),4.5,paper,ink,2))
  }
  for (const i of range(6)) {
    const [x,z] = ray(1210,30+i*60)
    out.push(text(x,z-12,'上 0'+(i+1),22,muted,'middle',halo),
      text(x,z+23,g.zones[0][i+1],29,ink,'middle',halo))
  }
  out.push(text(56,916,'西山步桥',24,ink,'start',halo),
    line([[56,946],[112,946]], rust, 6),text(126,953,'405 m',21,ink,'start',halo))
  return out
}

export function plan(g, ground, sites, upper) {
  const title = upper ? '上城 · 三道环渠' : '下城 · 山海与街路'
  const bridge = [[g.PASS.start,0],[g.PASS.end,0]]
  const out = [
    `<defs><clipPath id="rim">${mark(g.CITY_RADIUS,'white')}</clipPath></defs>`,
    '<g clip-path="url(#rim)">',mark(g.CITY_RADIUS,sea),
    `<g opacity="${upper ? .46 : 1}">`,...ground,'</g></g>',
    mark(g.CITY_RADIUS,'none',muted,1.8),
    ...(upper ? upperCity(g) : lowerCity(g)),
  ]
  const outline = upper ? g.DECK_RADIUS : g.CITY_RADIUS
  for (const i of range(6)) {
    out.push(line([ray(200,i*60),ray(outline,i*60)],ink,1.8,'stroke-dasharray="3 7" opacity=".55"'))
    const [x,z] = ray(g.WELL_RING,i*60)
    out.push(ring(x,z,k*g.WELL_RADIUS,ink,paper,2),ring(x,z,k*g.WELL_RADIUS*.49,paper))
    const [a,b]=ray(i === 4 ? 2880 : 2660,i === 1 ? 84 : i*60+30)
    if (!upper) out.push(text(a,b+9,'下 0'+(i+1),23,muted,'middle',halo))
  }
  for (const n of range(120)) {
    const a=n*3
    out.push(line([ray(2525,a),ray(n%5===0?2600:2550,a)],muted,1.5))
  }
  out.push(route(bridge,paper,13),route(bridge,rust,6),
    text(228,491,'西山步桥',22,ink,'middle',halo),
    mark(g.COLLAR,ink,paper,3),mark(115,'none',ochre,1.8),
    poly(range(12).map(i=>ray(i%2?30:94,i*30)),paper),
    text(x0,z0-49,'白塔',25,ink,'middle',halo),
    north(W-76,111), scaleBar(56,H-50,1000,k,22),
    text(52,67,title,34,ink,'start','font-weight="700"'),
    text(52,105,upper?'街面 +500 m':'东向为 +X，北向为 −Z',23,muted,'start'),
    text(W-53,H-85,'主城直径 5,000 m',23,ink,'end'),
    text(W-53,H-47,upper?'上盘直径 4,000 m':'白色虚线为上盘边缘',22,muted,'end'))
  if (!upper) {
    for (const [i, site] of sites.entries()) {
      const [x,z] = at([site.x, site.z])
      out.push(ring(x,z,25,rust,paper,3), text(x,z+8,'0'+(i+2),23,paper,'middle','font-weight="750"'))
    }
  }
  return sheet(title,W,H,out)
}
