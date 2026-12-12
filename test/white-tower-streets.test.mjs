import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { loadStreetArchive, parseStreetAtlas } from '../docs/.vitepress/white-tower-streets.mjs'

const read = name => JSON.parse(readFileSync(new URL(`../docs/.vitepress/data/world/${name}.json`, import.meta.url)))
const source = read('white-tower-disc')
const streets = read('white-tower-streets')
const { streetAtlas: atlas, zones } = loadStreetArchive()

test('中心共用一个中枢编号，前庭与 108 层图纸分开，外海基地不计入十三区', () => {
  assert.equal(zones.length, 7)
  assert.equal(atlas.streets.length, 12)
  assert.equal(source.v3UrbanMasterplan.subdistricts12.length, 12)
  assert.equal(source.vernacularKitMatrices.boundaryTransitions.length, 12)
  assert.deepEqual(atlas.center.map(c => c.zoneId), ['zone-00', 'zone-00', 'zone-00'])
  const elevations = Object.fromEntries(atlas.center.map(c => [c.key, c]))
  assert.match(elevations.court.control, /2,652.55/)
  assert.match(elevations.crown.control, /101\.3 kPa/)
  assert.match(elevations.crown.plate, /z00-upper/)
  assert.match(elevations.foot.plate, /z00-lower/)
  assert.match(elevations.court.plate, /core-axis/)
})

test('十二分区街景复用本区色卡、照明与第一视角，避开旧版上城星港图', () => {
  const ids = source.v3UrbanMasterplan.subdistricts12.map(x => x.key)
  assert.deepEqual(atlas.streets.map(x => x.id).sort(), ids.sort())
  for (const street of atlas.streets) {
    const zone = zones.find(z => z.id === street.zoneId)
    const style = zone.vernacularArchitecture[street.deck]
    assert.equal(street.control, style.lightingMood)
    assert.deepEqual(street.paletteHex, style.paletteHex)
    assert.ok(zone.povPlates.find(p => p.id === street.plate)?.image?.web.path)
    if (street.id === 'UPPER_S2') assert.match(street.plate, /cloud-terrace/)
  }
})

test('重复或缺失的分区、错区图纸与非法颜色均在构建时报告', () => {
  for (const invalidate of [
    s => s.streets.pop(),
    s => { s.streets[1] = s.streets[0] },
    s => { s.center[0].plate = 'wt-pov-z01-upper-libra-vault-latest' },
    s => { s.center[1].paletteHex[0] = 'invalid' },
  ]) {
    const raw = structuredClone(streets.streetAtlas)
    invalidate(raw)
    assert.throws(() => parseStreetAtlas(raw, zones))
  }
})
