import { ink, muted, sea, paper, rust, ochre, teal, line, ring, box, text, halo, poly, sheet } from './drafting.mjs'

// Elevations use the tidal datum. The plate is cut at Z = 0, so no external
// well on the six-fold ring is projected into it as a real support.
export function section(g, grid, tower) {
  const W = 1600, H = 660, k = .28, tide = 436
  const x = u => W / 2 + k * u, y = h => tide - k * h
  const at = ([u,h]) => [x(u), y(h)]
  const out = [text(57,64,'西山入城　/　东西纵剖',34,ink,'start','font-weight="730"'),
    text(W-57,61,'Z = 0　·　横纵同尺　·　单位 m',23,muted,'end')]
  const dimension = (a,b,z,title) => {
    out.push(line([[x(a),z],[x(b),z]],ink,1.7))
    for (const v of [a,b]) out.push(line([[x(v),z-8],[x(v),z+8]],ink,2.2))
    out.push(box((x(a)+x(b))/2-73,z-16,146,31,paper),text((x(a)+x(b))/2,z+8,title,23))
  }
  const leader = (u,h,dx,dy,label,align) => {
    const X = x(u), Y = y(h), sign = align === 'end' ? -1 : 1
    out.push(line([[X,Y],[X+dx,Y+dy],[X+dx+sign*25,Y+dy]],muted,1.6),
      ring(X,Y,4.6,ink,paper,1),text(X+dx+sign*34,Y+dy+8,label,23,ink,align||'start',halo))
  }
  const shore = []
  for (let u=-g.CITY_RADIUS;u<=g.CITY_RADIUS;u+=grid.step) {
    const h = grid.rockFloor(u,0)
    if (Number.isFinite(h)) shore.push(at([u,h]))
    else if (shore.length) break
  }
  const start = x(-g.CITY_RADIUS), end = x(g.CITY_RADIUS)
  const bed = [...shore,[shore.at(-1)[0],tide+18],[start,tide+18]]
  out.push(box(start,tide,end-start,18,sea),poly(bed,'#bfc7a5'),poly(bed,'url(#hatch)'),
    line(shore,ink,2.3),line([[start,tide+18],[end,tide+18]],muted,1.4))
  for (const sign of [-1,1]) {
    out.push(line([[x(sign*g.DECK_RADIUS),y(g.DECK)],[x(sign*g.DECK_RADIUS),504]],muted,1.1,'stroke-dasharray="4 7"'))
  }
  out.push(box(x(-g.DECK_RADIUS),y(g.DECK),2*k*g.DECK_RADIUS,k*(g.DECK-g.SOFFIT),ink),
    line([at([-g.DECK_RADIUS,g.DECK]),at([g.DECK_RADIUS,g.DECK])],ochre,4),
    line([at([g.PASS.start,g.PASS.low]),at([g.PASS.end,g.PASS.high])],rust,5))
  for (const [r,w] of g.city.canals) for (const sign of [-1,1]) {
    out.push(box(x(r*sign-w/2),y(g.DECK)-2,w*k,9,sea))
  }
  // Simplified envelopes of the tide shaft, the eastern terrace and lantern.
  const profile = [[146,20],[118,50],[97,63],[84,82],[69,119],[64,171],[64,311],[68,355],
    [83,391],[115,420],[115,500],[96,544],[83,558],[73,588],[73,603],[85,607],[85,615],
    [40,620],[40,636],[68,641],[68,698],[63,746],[63,809],[56,855],[49,894],[44,930],
    [43,951],[36,962],[22,974],[6,986],[0,tower.APEX]]
  const silhouette = [...profile, ...profile.toReversed().map(([r,h]) => [-r,h])].map(at)
  out.push(poly(silhouette,ink),
    poly([[36,590],[184,615],[184,tower.DECK_Y],[33,tower.DECK_Y]].map(at),ink),
    line([at([62,tower.DECK_Y]),at([184,tower.DECK_Y])],ochre,3.2),
    box(x(34),y(952),k*120,k*19,teal),
    line([at([0,32]),at([0,973])],ochre,3))
  for (const [r,h] of [[97,63],[83,391],[88,544],[70,703],[65,811],[54,900],[43,948]]) {
    out.push(line([at([-r,h]),at([r,h])],ochre,1.5))
  }
  const shoulder = at([-2100,285]), foot = at([-140,18])
  out.push(line([shoulder,foot],paper,7),line([shoulder,foot],rust,3.7))
  leader(g.PASS.start,g.PASS.low,20,-84,'山脊接桥 +498.5')
  leader(g.PASS.end,g.PASS.high,48,-43,'西山步桥 405 m')
  leader(0,tower.APEX,38,-38,'灯冠 +1,000')
  leader(tower.GLASSHOUSE.x,tower.GARDEN_Y,103,8,'108 层温室 +940')
  leader(184,tower.DECK_Y,73,-12,'白玫瑰弧台 +620')
  leader(1800,g.DECK,40,-47,'街面 +500')
  leader(1800,g.SOFFIT,40,43,'盘底 +420')
  leader(-2100,285,35,61,'山肩 +285')
  leader(-140,18,-65,-56,'塔脚西侧 +18','end')
  out.push(text(1290,414,'东海湾　±0',22,teal,'middle',halo))
  dimension(-g.DECK_RADIUS,g.DECK_RADIUS,498,'上盘 4,000')
  dimension(-g.CITY_RADIUS,g.CITY_RADIUS,548,'主城 5,000')
  out.push(line([[66,605],[126,605]],rust,4),
    text(146,613,'山肩至塔脚西侧　平距 1,960 m　落差 267 m　平均坡度 13.62%（7.76°）',23,ink,'start'),
    text(W-66,613,'西  ←　塔轴　→  东',22,muted,'end'))
  return sheet('西山至东海湾纵剖',W,H,out)
}
