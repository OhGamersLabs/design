import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadWorld } from '../docs/.vitepress/world.mjs'

const read = (file) => readFileSync(new URL('../docs/' + file, import.meta.url), 'utf8')
const { starport } = loadWorld()
const { city, discArchive } = starport
const reader = 'public' + city.atlas
const atlas = JSON.parse(read(reader + 'atlas.json'))
const sheet = (id) => read('public/characters/world/white-tower/wt-' + id + '-latest.svg')

test('the five neighbourhoods keep their twelve styles and the approved terrace', () => {
  assert.deepEqual(city.places.map((place) => place.name), ['塔庭', '西鞍', '北麓', '悬街', '南肩', '东坡'])
  const streets = city.places.slice(1).flatMap((place) => place.styles)
  assert.equal(streets.length, 12)
  assert.equal(new Set(streets.map((style) => style.origin)).size, 12)
  for (const { sheet: id, zone } of streets) {
    assert.ok(atlas.sheets.find((s) => s.id === id)?.level.includes(zone), zone)
  }
  assert.deepEqual(city.terrace, {
    option: 'D', diameter: 72, width: 30, projection: 15, clearDepth: 12, garden: 800.6, balcony: 800,
  })
  assert.match(sheet('23'), /data-layer="open-door"/)
  assert.match(sheet('23'), /data-layer="closed-door"/)
  assert.match(sheet('21'), /船体|船型|外形/)
  assert.match(sheet('21'), /待定/)
})

test('every search anchor, thumbnail, fallback, vector plate and cross-link resolves', () => {
  const ids = Array.from({ length: 29 }, (_, i) => String(i + 1).padStart(2, '0'))
  const index = read(reader + 'index.html')
  const search = read('world/starport.md')
  assert.deepEqual(atlas.sheets.map((s) => s.id), ids)
  assert.deepEqual(Object.keys(city.sheets).sort(), ids)
  for (const s of atlas.sheets) {
    const svg = sheet(s.id)
    assert.ok(search.includes(city.sheets[s.id] + ' {#wt-plate-' + s.id + '}'), s.id)
    assert.ok(index.includes('id="' + s.id + '" alt='), s.id)
    assert.ok(index.includes('wt-' + s.id + '-latest.svg'), s.id)
    assert.ok(readFileSync(new URL('../docs/' + reader + 'thumbs/' + s.id + '.jpg', import.meta.url)).length > 0)
    assert.match(svg, /viewBox="0 0 2100 1485"/)
    // These same-origin drawings are inlined for layer control and downloaded as self-contained SVG.
    assert.doesNotMatch(svg, /<script\b|<foreignObject\b|\son[a-z]+\s*=|javascript:|@import|file:\/\/|\/Users\//i)
    for (const [, ref] of svg.matchAll(/\bhref=["']([^"']+)/g)) {
      assert.ok(ref.startsWith('data:image/jpeg;base64,') || ref.startsWith('#'), s.id)
    }
    for (const target of [...s.related, ...Array.from(svg.matchAll(/data-go="([^"]+)"/g), (m) => m[1])]) {
      assert.ok(ids.includes(target), s.id + ' links to ' + target)
    }
  }
})

test('the main city and settlements locate all 474 labelled footprints with profiles', () => {
  const found = new Set()
  for (const id of ['03', '24', '25']) {
    for (const [, key] of sheet(id).matchAll(/data-lot="(\d+)"/g)) {
      const lot = atlas.lots[Number(key)]
      assert.equal(lot.locate, id)
      assert.equal(lot.i, Number(key))
      assert.ok(city.sheets[lot.sheet])
      assert.equal(found.has(lot.ref), false, lot.ref)
      const section = atlas.sections[lot.ref]
      assert.equal(section.code, lot.ref)
      assert.equal(section.heights.length, 33)
      assert.ok(section.heights.every(Number.isFinite))
      found.add(lot.ref)
    }
  }
  assert.equal(found.size, 474)
  assert.equal(found.size, atlas.lots.length)
  assert.equal(found.size, Object.keys(atlas.sections).length)
})

test('disc city references are isolated from the active site and retain the sector bookmarks', () => {
  assert.deepEqual(discArchive.zones.map((z) => z.id),
    ['zone-00', 'zone-01', 'zone-02', 'zone-03', 'zone-04', 'zone-05', 'zone-06'])
  const current = [...starport.aerialPlates, ...starport.macroPlates, ...starport.l7Assets.plates]
  for (const plate of discArchive.references) {
    assert.ok(plate.image?.thumb)
    assert.equal(current.some((item) => item.id === plate.id), false)
  }
  assert.ok(discArchive.references.some((p) => p.id === 'wt-ship-guihang-ark-latest'))
  assert.ok(starport.groundBase.blueprints.length && starport.orbitalStarport.blueprints.length)
  assert.doesNotMatch(starport.groundBase.intro, /09 号纪念干坞|5\.52°/)
  assert.doesNotMatch(JSON.stringify([starport.intro, starport.facts, starport.scaleLadder, city]),
    /3,552|6,450|十二分区|12\.0 km|120 m/)
})
