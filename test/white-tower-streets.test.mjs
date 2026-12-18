import assert from 'node:assert/strict'
import test from 'node:test'
import { createHash } from 'node:crypto'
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

test('前庭与十二个扇区各有街角机关，十五处入口分清平层与垂直通道', () => {
  const sections = [...atlas.center.filter(x => x.key === 'court'), ...atlas.streets]
  const all = sections.flatMap(x => x.entrances)
  assert.equal(new Set(sections.map(s => s.corner.site)).size, 13)
  assert.equal(new Set(sections.map(s => s.corner.name)).size, 13)
  assert.equal(new Set(all.map(entry => entry.key)).size, 15)
  assert.equal(all.filter(e => e.via === '步行').length, 12)
  assert.deepEqual(all.filter(e => e.via === '升降舱').map(e => e.key).sort(), ['lab', 'vault'])
  assert.deepEqual(all.filter(e => e.via === '气闸').map(e => e.key), ['roses'])
  assert.deepEqual(all.filter(e => e.site === 'L10').map(e => e.key).sort(), ['noodles', 'yard'])
  assert.equal(all.find(e => e.key === 'windhall').site, 'L05')
  assert.match(sections[0].corner.reprise, /圆舞曲/)
  assert.match(sections[0].access.join(''), /正东.*28°/)
  for (const { corner, skyline, access, entrances } of sections) {
    assert.notEqual(corner.action, corner.reset)
    assert.ok(corner.setting && corner.result && skyline)
    if (entrances.length) assert.ok(access.length)
  }
})

test('十三种区域站亭和塔根风场有去向，温室只有密闭气闸', () => {
  const stops = [...atlas.center, ...atlas.streets].filter(s => s.lift)
  assert.equal(stops.length, 14)
  assert.equal(new Set(stops.map(s => s.lift.roof)).size, 14)
  assert.equal(atlas.center[0].lift, undefined)
  for (const { lift, corner } of stops) {
    assert.equal(lift.site, corner?.site ?? 'T1')
    assert.ok(lift.name && lift.destination && lift.roof)
    assert.notEqual(lift.site, lift.to)
  }
})

test('四种港船的昼夜图和街区对应，静音冷港保留冰青指示灯', () => {
  const quays = atlas.streets.filter(row => row.vessel)
  assert.deepEqual(quays.map(s => [s.id, s.vessel.id, s.vessel.quay]), [
    ['LOWER_S1', 'ice', 'L01'], ['LOWER_S2', 'ferry', 'L05'],
    ['LOWER_S3', 'canal', 'L10'], ['LOWER_S4', 'tug', 'L17'],
  ])
  assert.match(quays[0].vessel.light, /冰青/)
  assert.ok(atlas.center.every(row => !row.vessel))
})

test('八十二张实机定帧随设计站提供，开合两态不得错误复用同一幅图', () => {
  const files = ['T1', 'T1-roof', 'T1-lift', 'garden', 'window-night', 'music', 'music-night']
  const stops = [...atlas.center, ...atlas.streets].filter(s => s.corner)
  const picture = name => readFileSync(new URL('../docs/public/site/streets/' + name + '.webp', import.meta.url))
  for (const { corner, entrances, vessel } of stops) {
    const { site } = corner
    files.push(site + '-lift', site + '-closed', site + '-open', site + '-roof', ...entrances.map(e => e.key))
    if (vessel) {
      const name = 'boat-' + vessel.id
      files.push(name, name + '-night')
      assert.ok(!picture(name).equals(picture(name + '-night')))
    }
    assert.ok(!picture(site + '-closed').equals(picture(site + '-open')))
  }
  assert.equal(new Set(files).size, 82)
  const manifest = JSON.parse(readFileSync(new URL('../docs/.vitepress/data/world/street-plates.json', import.meta.url)))
  assert.deepEqual(Object.keys(manifest).sort(), files.map(f => f + '.webp').sort())
  for (const key of files) {
    const bytes = picture(key)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), manifest[key + '.webp'], key)
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', key)
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', key)
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, key)
  }
})

test('拒绝入口移区、重复门牌、无效视图、缺失开关说明及高度混用', () => {
  for (const invalidate of [
    s => { s.center[0].corner = s.center[1].corner },
    s => { s.center[1].corner.reprise = '' },
    s => { s.center[0].lift = s.center[1].lift },
    s => { s.center[2].lift.to = 'L01' },
    s => { s.streets[3].vessel.quay = 'L04' },
    s => { s.streets[5].vessel.id = '../ferry' },
    s => { s.streets[7].vessel.form = '' },
    s => { s.center[0].vessel = s.streets[1].vessel },
    s => { s.streets[0].lift.site = 'U05' },
    s => { s.streets[3].lift.roof = '' },
    s => { s.streets[0].corner.site = 'L01' },
    s => { s.streets[0].skyline = '' },
    s => { s.streets[1].corner.result = '' },
    s => { s.streets[1].entrances[0].key = 'unknown' },
    s => { s.streets[1].entrances[0].key = '../tavern' },
    s => { s.streets[3].entrances[0].site = 'L08' },
    s => { s.streets[3].entrances[1] = s.streets[3].entrances[0] },
    s => { s.streets[0].entrances[0].via = '步行' },
    s => { s.streets[0].access = [] },
    s => { s.streets[1].entrances.pop() },
  ]) {
    const data = structuredClone(streets.streetAtlas)
    invalidate(data)
    assert.throws(() => parseStreetAtlas(data, zones))
  }
})
