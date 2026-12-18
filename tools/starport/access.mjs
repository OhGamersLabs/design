// UI-independent proof of static street access. A snapshot is imported
// deliberately so a fresh design checkout doesn't need a running game.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { box, ink, line, muted, north, paper, ring, scaleBar, sheet, text } from './drafting.mjs'

const [oldTerrain, oldField, terrain, field, check] = process.argv.slice(2)
if (!field || check && check !== '--check') throw Error('Supply both survey and field directories for each version.')
const json = async f => JSON.parse(await readFile(f, 'utf8'))
const { survey } = (await json(new URL('../../docs/.vitepress/data/world/white-tower-relief.json', import.meta.url))).relief
const water = '#c4dfe0', land = '#e3e1ca', reached = '#148476', pending = '#dc9b51'
const heavy = 'font-weight="700"'
const area = cells => cells * 1.5625 ** 2 / 1e6

async function load(dir, path) {
  const { n, step, report, roads, wells } = await json(join(dir, 'survey.json'))
  const data = await json(join(path, 'access-report.json'))
  assert.deepEqual([n, step, report.threshold, data.n, data.step, data.land], [3200, 1.5625, 30, n, step, report.land[0]])
  assert.deepEqual(report.groups, data.projected.screened)
  const [ground, group, mask] = await Promise.all([join(dir, 'ward.bin'), join(dir, 'out.bin'), join(path, 'linked.bin')].map(f => readFile(f)))
  for (const a of [ground, group, mask]) assert.equal(a.length, n * n)
  const counts = Array.from({length: 3}, () => [0,0,0,0])
  const size = 800, bins = Buffer.alloc(size * size * 4)
  for (let i = 0; i < mask.length; i++) {
    assert.ok(mask[i] <= 3 && group[i] <= 3 && !!mask[i] === !!group[i] && (!mask[i] || ground[i]))
    const block = (Math.floor(i / (n * 4))*size + Math.floor(i % n / 4))*4
    const v = mask[i] === 3 ? 3 : mask[i] ? 2 : ground[i] ? 1 : 0
    bins[block + v]++
    for (let j = 0; j < mask[i]; j++) {
      counts[j][0]++
      counts[j][group[i]]++
    }
  }
  for (const [i, name] of ['screened','standing','linked'].entries()) {
    assert.deepEqual(counts[i], data.counts[name])
    assert.deepEqual(counts[i].map(q => +area(q).toFixed(4)), data.projected[name])
  }
  // Reduce the drawing alone to the dominant class per 4 x 4 block.
  // All measurements and their assertions use the full 3200 x 3200 grid.
  const pixels = Buffer.alloc(size * size)
  for (let i = 0; i < pixels.length; i++) {
    for (let j = 1; j < 4; j++) if (bins[i*4+j] > bins[i*4+pixels[i]]) pixels[i] = j
  }
  const runs = ['','','','']
  for (let y = 0; y < size; y++) for (let x = 0; x < size;) {
    const start = x, v = pixels[size * y + x++]
    while (x < size && pixels[size * y + x] === v) x++
    if (v) runs[v] += `M${start} ${y}h${x-start}v1h${start-x}Z`
  }
  return { ...data, size, mainRoads: roads, wells, runs }
}
const old = await load(oldTerrain, oldField), now = await load(terrain, field)
const linked = data => data.projected.linked
assert.equal(survey.land, now.land)
assert.deepEqual(survey.candidates.map(i => +i.area.toFixed(4)), now.projected.screened.slice(1))
assert.deepEqual(survey.candidates.map(i => +i.linked.toFixed(4)), linked(now).slice(1))
assert.deepEqual(survey.candidates.map(i => +i.before.toFixed(4)), linked(old).slice(1))
assert.deepEqual([survey.baseline, survey.standing, survey.connected], [linked(old)[0], now.projected.standing[0], linked(now)[0]])
const parts = [
  text(48,63,'下城街道与自然地形',36,ink,'start',heavy),
  text(48,97,'同一座五公里主城　/　取样间距 1.5625 米　/　北向朝上',19,muted,'start'),
  north(1347,74),
]
for (const [index,data] of [old,now].entries()) {
  const x = 371 + 658 * index, y = 485, radius = 293, k = radius / 2500
  const project = ([u,v]) => [x+u*k,y+v*k]
  parts.push(text(x-290,155,index ? '山海重构后' : '重构前',26,ink,'start',heavy))
  parts.push(text(x+290,155,linked(data)[0].toFixed(2)+' km²',31,reached,'end',heavy))
  parts.push(ring(x,y,radius,water))
  parts.push(`<g transform="translate(${x-radius} ${y-radius}) scale(${2*radius/data.size})" shape-rendering="crispEdges">`)
  for (const [i, color] of [land,pending,reached].entries()) parts.push(`<path d="${data.runs[i+1]}" fill="${color}"/>`)
  parts.push('</g>',ring(x,y,radius,'none',ink,1.6))
  parts.push(`<clipPath id="limit${index}">${ring(x,y,radius,'white')}</clipPath><g clip-path="url(#limit${index})">`)
  for (const points of data.mainRoads) parts.push(line(points.map(project),ink,1.28,'opacity=".65"'))
  parts.push('</g>')
  for (const {x:u,z:v} of data.wells) parts.push(ring(...project([u,v]),70*k,paper,ink,1.7))
  parts.push(ring(x,y,16,ink),ring(x,y,7,paper))
  parts.push(text(x-285,813,'通过静态双向检查',19,muted,'start'))
  parts.push(text(x+285,813,'占干陆地 '+(100*linked(data)[0]/data.land).toFixed(1)+'%　·　接入 '+data.roads+' 条道路',19,ink,'end'))
}
for (const [i,[label,color]] of [['经街道可往返',reached],['候选地中未通过的格点',pending],['其余干陆地',land],['水面',water]].entries()) {
  const x = [78,308,624,831][i]
  parts.push(box(x,858,24,19,color),text(x+35,875,label,19,ink,'start'))
}
parts.push(scaleBar(1170,880,1000,293/2500,17))
parts.push(line([[77,909],[1323,909]],muted,1))
parts.push(text(78,947,'每 4 × 4 格按多数颜色制图。面积逐格累加水平投影，未计移动行人、攀岩和临时封路。',20,muted,'start'))
const svg = sheet('下城街道与自然地形',1400,985,parts)
assert.doesNotMatch(svg,/undefined|NaN|Infinity/)
const out = new URL('../../docs/public/characters/world/wt-survey-access-latest.svg',import.meta.url)
if (check) assert(svg === await readFile(out,'utf8'), 'Access plate is stale.')
else await writeFile(out, svg)
console.log('Compared two grids of 10,240,000 cells.', linked(old)[0], linked(now)[0])
