import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { loadStreetArchive } from '../docs/.vitepress/white-tower-streets.mjs'
import { parseWalkways } from '../docs/.vitepress/white-tower-walkways.mjs'

const data = f => JSON.parse(readFileSync(new URL('../docs/.vitepress/data/world/' + f + '.json', import.meta.url)))
const meta = data('white-tower-streets').walkways
const { walkways, streetAtlas, botany } = loadStreetArchive()
const raw = data('walkways')
const routes = walkways.plans.flatMap(w => w.routes)
const folder = new URL('../docs/public/site/lanes/', import.meta.url)
const check = mutate => {
  const input = structuredClone(raw)
  mutate(input)
  assert.throws(() => parseWalkways(meta, input, streetAtlas))
}
test('全区图匹配上下六区，主井、晶廊和听潮廊使用正确街区', () => {
  assert.match(walkways.status, /待审/)
  assert.deepEqual(walkways.layers.map(l => l.label), ['步行沿线', '普通街巷', '远景'])
  assert.equal(walkways.plans.length, 12)
  for (const w of walkways.plans) {
    assert.equal(w.site, botany.areas.find(g => w.id === g.id).site)
    assert.equal(w.routes[0].key, w.site)
    assert.equal(w.places.filter(p => p.main).length, 1)
  }
  const home = key => walkways.plans.find(w => w.places.some(p => p.key === key))?.site
  assert.equal(home('bT2'), 'U01')
  assert.equal(home('bT3'), 'U09')
  assert.equal(home('quay'), 'L08')
  check(r => r.splice(3, 1))
  check(r => { r[0].site = 'U18' })
  check(r => { r[4].places[1].u = 634 })
  check(r => { r[2].places[0].secondary = 'bT3' })
})
test('步行图每站在实测线上，沿线能读到建筑、植被、道路、两个班次或互动', () => {
  assert.equal(routes.length, 60)
  assert.equal(new Set(routes.map(q => q.key)).size, 60)
  assert.equal(routes.reduce((n,r) => n + r.stops.length, 0), 193)
  assert.equal(new Set(routes.flatMap(r => r.workers.map(w => r.site + '-' + w.duty))).size, 102)
  for (const kind of ['architecture', 'planting', 'roads']) {
    assert.equal(new Set(routes.map(q => q[kind])).size, routes.length)
  }
  for (const q of routes) {
    assert.deepEqual(q.workers.map(t => t.duty), q.key === 'quay' ? [] : ['day', 'night'])
    if (!q.workers.length) assert.match(q.people, /敲铃/)
    assert.equal(q.stops.at(-1).n, q.stops.length)
  }
  check(r => { r[0].routes[0].stops[0].x += 2 })
  check(r => { r[1].routes[1].path += ' z' })
  check(r => { r[2].routes[0].stops.shift() })
  check(r => { r[3].routes[1].workers.reverse() })
  check(r => { r[0].routes[0].workers[0].lines.pop() })
  check(r => { r[11].routes[0].planting = '' })
  check(r => { r[9].routes[0].metres = 0 })
})
test('391 张 WebP 各有对应，不能遗失机位、班次或底图', () => {
  const required = new Set()
  for (const w of walkways.plans) {
    for (const view of ['area', 'street', 'sky']) required.add(w.site + '-' + view + '.webp')
    for (const r of w.routes) {
      required.add(r.key + '.webp')
      for (const s of r.stops) required.add(r.key + '-' + s.n + '.webp')
      for (const p of r.workers) required.add(r.site + '-' + p.duty + '.webp')
    }
  }
  assert.equal(required.size, 391)
  assert.deepEqual(new Set(readdirSync(folder).filter(k => k.endsWith('.webp'))), required)
  for (const id of required) {
    const image = readFileSync(new URL(id, folder))
    assert.equal(image.toString('ascii', 8, 12), 'WEBP', id)
    assert.equal(image.readUInt32LE(4) + 8, image.length, id)
  }
})
