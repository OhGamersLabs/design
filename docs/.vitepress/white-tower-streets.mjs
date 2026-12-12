import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { list, readJson, record, text } from './data/character-data.mjs'
import { loadWorld } from './world.mjs'

// The central tower has three elevations on one axis. It is not an extra
// population sector. Resolve sector palettes and original views by stable ID.
export function parseStreetAtlas(raw, zones) {
  const atlas = record(raw)
  const zone = (n) => zones.find(z => z.id === `zone-0${n}`)
  const describe = (row, plate, palette, zoneId) => {
    if (!plate?.image) throw new Error(`Street atlas missing plate for ${zoneId}`)
    const paletteHex = list(palette).map(text)
    if (!paletteHex.length || paletteHex.some(c => !/^#[0-9a-f]{6}$/i.test(c))) {
      throw new Error(`Invalid palette in ${zoneId}`)
    }
    return {
      zoneId, paletteHex, plate: plate.id,
      motif: text(row.motif), parts: text(row.parts), light: text(row.light),
    }
  }
  const unique = new Set()
  const center = list(atlas.center).map(entry => {
    const row = record(entry)
    const key = text(row.key)
    if (!['court', 'foot', 'crown'].includes(key) || unique.has(key)) throw new Error(`Unknown or duplicate elevation ${key}`)
    unique.add(key)
    const central = zone(0)
    const image = [...central.blueprints, ...central.povPlates].find(p => p.id === row.plate)
    return {
      ...describe(row, image, row.paletteHex, central.id),
      key, label: text(row.label), level: text(row.level), control: text(row.control),
    }
  })
  const streets = list(atlas.streets).map(entry => {
    const row = record(entry)
    const id = text(row.id)
    const match = /^(UPPER|LOWER)_S([1-6])$/.exec(id)
    if (!match || unique.has(id)) throw new Error(`Unknown or duplicate street ${id}`)
    unique.add(id)
    const deck = match[1].toLowerCase()
    const area = zone(match[2])
    const style = area.vernacularArchitecture[deck]
    if (style.subdistrictId !== id) throw new Error(`Bad district link ${id}`)
    const image = area.povPlates.find(p => p.id.startsWith(`wt-pov-z0${match[2]}-${deck}-`))
    return {
      ...describe(row, image, style.paletteHex, area.id),
      id, name: text(row.name), deck, number: Number(match[2]), control: style.lightingMood,
    }
  })
  if (center.length !== 3 || streets.length !== 12) throw new Error('Expected three elevations and twelve urban districts')
  return { status: text(atlas.status), center, streets }
}

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url))

// Only the disc-era reader depends on the old zone numbers and street maps.
export function loadStreetArchive(root = defaultRoot) {
  const { zones } = loadWorld(root).starport.discArchive
  const read = (name) => readJson(resolve(root, 'docs/.vitepress/data/world', name + '.json'))
  const raw = record(read('white-tower-streets'))
  const streetAtlas = parseStreetAtlas(raw.streetAtlas, zones)
  return { zones, streetAtlas }
}
