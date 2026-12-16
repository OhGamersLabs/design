import { ink, sea, paper, rust, ochre, teal, line, ring, box, text, halo, sheet, scaleBar, north } from './drafting.mjs'
import { contours } from './terrain.mjs'

const width = 880, height = 495
const palette = ['#f3e3be','#e3dfbd','#ced6b6','#b4c8aa','#91b6a0','#82a39a','#75918b','#5c7c79','#49656a']

// Union low-water rock triangles in drawing space before tracing. This avoids
// shipping the full scene mesh for the small silhouettes behind the footpaths.
function outcrops(faces, project, color) {
  const mask = new Uint8Array(width * height)
  for (const face of faces) {
    const vertices = face.map(project)
    const ys = vertices.map(p => p[1])
    const first = Math.max(0, Math.ceil(Math.min(...ys)))
    const end = Math.min(height, Math.max(...ys))
    for (let y = first; y < end; y++) {
      const xs = []
      for (const [i, [x,z]] of vertices.entries()) {
        const [X,Z] = vertices[(i+1) % vertices.length]
        if ((z > y) !== (Z > y)) xs.push(x+(X-x)*(y-z)/(Z-z))
      }
      if (!xs.length) continue
      const a = Math.max(0, Math.ceil(Math.min(...xs)))
      const b = Math.min(width, Math.ceil(Math.max(...xs)))
      if (a < b) mask.fill(1, y*width+a, y*width+b)
    }
  }
  return contours({ left:0, top:0, width:width-1, height:height-1, step:1,
    project:p=>p, floor:(x,z)=>mask[z*width+x], levels:[[.5,color]] })
}

// Local plates keep north at the top, including the oblique shore at East Bay.
function sketch(title, centre, k, bar) {
  const [u,v] = centre
  const at = ([x,z]) => [width/2+(x-u)*k, height/2+(z-v)*k]
  const parts = [
    '<defs><clipPath id="frame"><rect x="16" y="16" width="848" height="463"/></clipPath></defs>',
    '<g clip-path="url(#frame)">', box(16,16,width-32,height-32,sea),
  ]
  return {
    terrain(floor, step, bands) {
      parts.push(...contours({ left:u-width/k/2, top:v-height/k/2, width:width/k, height:height/k,
        step, project:at, floor, levels:bands.map((h,i)=>[h,palette[i]]) }))
    },
    rocks(faces, color) { parts.push(...outcrops(faces,at,color)) },
    walk(points, color=rust, w=6, dash='') {
      const projected = points.map(at)
      parts.push(line(projected,paper,w+4),line(projected,color,w,dash))
    },
    dot(p, color=ink, size=7) { parts.push(ring(...at(p),size,color,paper,2.2)) },
    deck(x,z,w,d,fill=ochre,strokeWidth=2) {
      const [a,b] = at([x-w/2,z-d/2])
      parts.push(box(a,b,w*k,d*k,fill,`stroke="${ink}" stroke-width="${strokeWidth}"`))
    },
    label(p, title, dx, dy) {
      const [x,z] = at(p)
      const sign = dx>0 ? 1 : -1
      parts.push(line([[x,z],[x+dx,z+dy],[x+dx+sign*13,z+dy]],ink,1.7),
        ring(x,z,5.5,ink,paper,1.8),text(x+dx+sign*19,z+dy+8,title,23,ink,dx>0?'start':'end',halo))
    },
    done(note) {
      parts.push('</g>',box(27,26,235,41,paper),text(40,55,title,26,ink,'start','font-weight="700"'),
        box(791,26,60,84,paper),north(821,81),
        box(27,418,bar*k+90,49,paper),scaleBar(52,458,bar,k,18),
        text(833,454,note,22,ink,'end',halo))
      return sheet(title,width,height,parts)
    },
  }
}

export function west({irons,race,runLength},g,{rockFloor,step},{mills,courts}) {
  const s = sketch('02　淬火石阶',[-2150,157],1.04,100)
  s.terrain(rockFloor,step,[0,175,225,260,290,320,380,430,480])
  s.walk([[g.PASS.start,0],[g.PASS.end,0]],ink,9)
  s.walk(race,teal,5.8)
  for (const {x,z,end,returnAt,neck,w} of courts) {
    s.deck(x,(z+returnAt)/2,neck,z-returnAt,paper,1)
    s.deck(x,(end+returnAt)/2,w,returnAt-end,paper,1)
  }
  for (const [x,z,,w,d] of mills) s.deck(x,z,w,d,ochre,1.5)
  s.walk(irons)
  s.label(irons[0],'桥头南岔',-37,-33)
  s.label(irons[9],'分水阀',-84,84)
  s.label(mills[6],'炉坊台地',5,-34)
  s.label(irons.at(-1),'炉街口',33,23)
  s.label(race.at(-1),'冷却池',37,-29)
  s.label(irons[14],'折返台',37,22)
  s.label([-2170,0],'西山步桥',43,32)
  return s.done('石阶平距 '+Math.round(runLength)+' m')
}

export function gorge(g, {height,unit}, {platforms}) {
  const s = sketch('03　风索谷底',[-2,-4],5.1,20)
  s.terrain(height,unit,[0,1.3,3,5,8,11,15,19,26])
  for (const {id,points} of g.paths) {
    if (g.stepping(id)) continue
    s.walk(points,rust,5.4)
  }
  for (const stone of g.stones) s.dot([stone.x,stone.z],ink,4)
  for (const deck of g.decks) s.deck(deck.x,deck.z,deck.w,deck.d)
  s.walk([g.west,g.east],ink,6)
  const stops = platforms.map(p=>[p.x-g.origin.x,p.z-g.origin.z])
  s.walk(stops,teal,4,'stroke-dasharray="9 8"')
  s.label(stops[0],'索厢西站',-36,-33)
  s.label(stops[1],'索厢东站',48,-21)
  s.label([-16,3],'瀑后洞口',-78,11)
  s.label([14,1],'绞盘台',93,42)
  s.label([26,-18],'修索坊',67,38)
  s.label([0,-29.5],'步桥',12,-38)
  s.label(g.paths.find(p=>p.id==='crossing').points[0],'踏石口',36,56)
  return s.done('蓝色虚线为短索')
}

export function tide({toCity,toBay,highRoad,lowRoad}, {sandAt}, {rockFloor}, faces) {
  const s = sketch('04　东湾潮门',[1990,463],7.3,20)
  const city = ([u,v]) => {
    const {x,z} = toCity(u,v)
    return [x,z]
  }
  s.terrain((x,z)=>{
    const {u,v}=toBay(x,z)
    return sandAt(u,v) ?? rockFloor(x,z)
  },1,[.58,1.08,1.58,2.8,4.2,6,8,10,12.5])
  s.rocks(faces,'#a48e70')
  s.walk(highRoad.nodes.map(city))
  s.walk(lowRoad.map(city),teal,5.5,'stroke-dasharray="9 7"')
  s.label(city([29,19]),'灯岔潮钟',55,10)
  s.label(city([-35,16]),'西口',-40,15)
  s.label(city([0,0]),'海蚀拱 +1.08',26,-62)
  s.label(city([0,15]),'高路 +13.68',-26,49)
  return s.done('蓝色虚线为低潮路')
}

export function rift({northRoads,northApron}, {tidesFloor}, {rockFloor}, faces) {
  const s = sketch('05　北港岩隙',[244,-1850],7.55,20)
  s.terrain((x,z)=>tidesFloor(x,z,0) ?? rockFloor(x,z),.5,[0,3.5,4,4.7,6,6.5,7,8])
  s.rocks(faces,'#687a86')
  const [x,z,X,Z] = northApron
  s.deck((x+X)/2,(z+Z)/2,X-x,Z-z,'#d5c7a2')
  s.label([(x+X)/2,(z+Z)/2],'码头',-12,12)
  for (const [i,r] of northRoads.entries()) s.walk(r.nodes,i===1?ink:i===3?teal:rust)
  s.label(northRoads[0].nodes[0],'入口',-42,-26)
  s.label(northRoads[2].nodes[4],'回程岩阶',-42,8)
  s.label([261.5,-1864],'检修桥 +12.12',-29,-62)
  s.label(northRoads[3].nodes.at(-1),'临水台',20,31)
  return s.done('桥长 29 m')
}
