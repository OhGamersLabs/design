import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { loadStreetArchive } from '../docs/.vitepress/white-tower-streets.mjs'
import { parseBotany } from '../docs/.vitepress/white-tower-botany.mjs'

const raw = JSON.parse(readFileSync(new URL('../docs/.vitepress/data/world/white-tower-streets.json', import.meta.url))).botany
const { zones, streetAtlas, botany } = loadStreetArchive()
const { areas, specimens } = botany
const path = new URL('../docs/public/site/', import.meta.url)
const read = id => readFileSync(new URL(id, path))
const webp = file => {
  const bytes = read(file + '.webp')
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', file)
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, file)
}
const invalid = mutate => {
  const next = structuredClone(raw)
  mutate(next)
  assert.throws(() => parseBotany(next, streetAtlas, zones))
}

test('花木志沿用六个扇区的原始比例，前庭与加压温室不另算扇区', () => {
  assert.match(botany.status, /待审/)
  assert.equal(areas.length, 13)
  const court = areas.find(a => a.id === 'court')
  assert.equal(court.ratio, null)
  assert.match(court.description, /2,652\.55/)
  assert.match(court.placement, /5,865.*加压/)
  assert.deepEqual(areas.filter(a => a.ratio === 0).map(a => a.site).sort(), ['L01', 'L22', 'U21'])
  for (const a of areas) {
    webp('gardens/' + a.site)
    if (a === court) continue
    const street = streetAtlas.streets.find(s => s.id === a.id)
    assert.equal(a.site, street.corner.site)
    assert.equal(a.ratio, zones.find(z => z.id === a.zoneId).vernacularArchitecture[street.deck].greeneryRatio)
    assert.equal(a.examples.length === 0, a.ratio === 0)
  }
  invalid(b => b.areas.find(a => a.id === 'UPPER_S6').examples.push('plane'))
  invalid(b => b.areas[1].examples.push('unknown'))
  invalid(b => b.areas[1].id = b.areas[2].id)
})

test('24 份标本有对应原型、单株和实景，896 张预设可在离线图版中查找', () => {
  const { cols, rows, size, entries, provenance } = JSON.parse(read('botany/reference.json'))
  assert.equal(entries.length, 896)
  assert.equal(new Set(entries.map(e => e.id)).size, entries.length)
  assert.equal(entries.filter(e => e.code).length, 24)
  assert.deepEqual([cols, rows, size], [8, 7, 224])
  assert.match(read('botany/' + provenance.license).toString(), /MIT License[\s\S]+SamG-Coder/)
  for (let i = 0; i < entries.length / (cols * rows); i++) webp('botany/forms-' + i)
  assert.equal(specimens.length, 24)
  for (const plant of specimens) {
    const source = entries.find(e => e.code === plant.code)
    assert.equal(plant.name, source.label)
    assert.equal(plant.model, source.name)
    assert(areas.find(a => a.id === plant.area).examples.includes(plant.code))
    webp('gardens/' + plant.code)
    webp('gardens/leaves/' + plant.code)
  }
  assert.equal(specimens.filter(p => p.name.startsWith('金羽梧桐')).length, 2)
  assert.equal(specimens.find(p => p.code === 'coast').site, 'L06')
  assert.equal(specimens.find(p => p.code === 'blanc').site, 'roses')
  invalid(b => b.specimens[0].site = 'L22')
  invalid(b => b.specimens[0].site = 'U01')
  invalid(b => b.specimens.pop())
  invalid(b => b.specimens[0].code = '../x')
})

test('走访点沿用茶亭、三座高处平台、风索工匠谷的原编号', () => {
  const trips = areas.flatMap(a => a.excursions)
  assert.deepEqual(trips.map(t => t.site), ['U10','U14','U15','U16','L15','L16','L17'])
  for (const t of trips) webp('gardens/outing-' + t.site)
  assert.match(trips.at(-1).route, /\+12 m/)
  invalid(b => b.areas[3].excursions = b.areas[4].excursions)
})
