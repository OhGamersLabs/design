import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { list, readJson, record, text } from './data/character-data.mjs'
import { loadWorld } from './world.mjs'
import { parseTransit } from './white-tower-transit.mjs'
import { parseWalkways } from './white-tower-walkways.mjs'
import { parseBotany } from './white-tower-botany.mjs'

// The central tower has three elevations on one axis. It is not an extra
// population sector. Resolve sector palettes and original views by stable ID.
export function parseStreetAtlas(raw, zones) {
  const atlas = record(raw)
  const zone = (n) => zones.find(z => z.id === `zone-0${n}`)
  const siteCodes = { court: 'C00', UPPER_S1: 'U01', UPPER_S2: 'U05', UPPER_S3: 'U09',
    UPPER_S4: 'U13', UPPER_S5: 'U17', UPPER_S6: 'U21', LOWER_S1: 'L01', LOWER_S2: 'L08',
    LOWER_S3: 'L10', LOWER_S4: 'L14', LOWER_S5: 'L18', LOWER_S6: 'L22' }
  const streetDoors = {
    roses: 'C00', vault: 'U01', orrery: 'U09', commuter: 'U13', damper: 'U17', cloister: 'U21', lab: 'U21',
    cold: 'L01', windhall: 'L05', tavern: 'L08', noodles: 'L10', yard: 'L10', flynn: 'L14', foundry: 'L18', checkpoint: 'L22',
  }
  const travelTo = {
    C00: 'T1', T1: 'C00', U01: 'L01', U05: 'L08', U09: 'L13', U13: 'L17', U17: 'L18', U21: 'L22',
    L01: 'U01', L08: 'U08', L10: 'U11', L14: 'U16', L18: 'U17', L22: 'U21',
  }
  const harbour = {
    LOWER_S1: ['ice', 'L01'], LOWER_S2: ['ferry', 'L05'],
    LOWER_S3: ['canal', 'L10'], LOWER_S4: ['tug', 'L17'],
  }
  const stops = new Set()
  const doors = new Set()
  function studies(row, key) {
    const route = harbour[key]
    let vessel
    if (route) {
      const v = record(row.vessel)
      if (v.id !== route[0] || v.quay !== route[1] || !text(v.name) || !text(v.form) || !text(v.light)) {
        throw new Error(`Invalid harbour vessel at ${key}`)
      }
      vessel = { id: v.id, quay: v.quay, name: text(v.name), form: text(v.form), light: text(v.light) }
    } else if (row.vessel) throw new Error(`Unexpected harbour vessel at ${key}`)
    if (key === 'crown' || key === 'foot') {
      if (row.corner || row.entrances || row.skyline || row.access) throw new Error(`Unexpected street corner at ${key}`)
      if (key === 'crown') {
        if (row.lift) throw new Error('Public lift cannot serve the east conservatory')
        return {}
      }
    }
    const site = key === 'foot' ? 'T1' : siteCodes[key]
    const link = record(row.lift)
    const lift = { site, to: text(link.to), name: text(link.name), destination: text(link.destination), roof: text(link.roof) }
    if (link.site !== site || travelTo[site] !== lift.to || !lift.name || !lift.destination || !lift.roof) {
      throw new Error(`Invalid lift profile at ${key}`)
    }
    if (key === 'foot') return { lift }
    const corner = record(row.corner)
    const detail = ['name', 'action', 'reset', 'setting', 'result']
    if (site === 'C00') detail.push('reprise')
    if (!site || stops.has(site) || corner.site !== site || !text(row.skyline) || detail.some(k => !text(corner[k]))) {
      throw new Error(`Missing or mismatched street corner at ${key}`)
    }
    stops.add(site)
    const access = list(row.access).map(text)
    const entrances = list(row.entrances).map(data => {
      const e = record(data)
      const code = text(e.key)
      const expected = code === 'roses' ? '气闸' : ['vault', 'lab'].includes(code) ? '升降舱' : '步行'
      const extra = code === 'windhall' && site === 'L08' && e.site === 'L05'
      if (!Object.hasOwn(streetDoors, code) || doors.has(code) || !text(e.name) ||
          e.via !== expected || e.site !== streetDoors[code] || (!extra && e.site !== site)) {
        throw new Error(`Invalid street entrance ${code} in ${key}`)
      }
      doors.add(code)
      return { key: code, name: text(e.name), via: expected, site: e.site }
    })
    if (entrances.length && !access.some(Boolean)) throw new Error(`Missing walk notes in ${key}`)
    return { lift, vessel, skyline: text(row.skyline), corner: { site, ...Object.fromEntries(detail.map(k => [k, text(corner[k])])) }, access, entrances }
  }
  const describe = (row, plate, palette, zoneId, key) => {
    if (!plate?.image) throw new Error(`Street atlas missing plate for ${zoneId}`)
    const paletteHex = list(palette).map(text)
    if (!paletteHex.length || paletteHex.some(c => !/^#[0-9a-f]{6}$/i.test(c))) {
      throw new Error(`Invalid palette in ${zoneId}`)
    }
    return {
      zoneId, paletteHex, plate: plate.id, ...studies(row, key),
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
      ...describe(row, image, row.paletteHex, central.id, key),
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
      ...describe(row, image, style.paletteHex, area.id, id),
      id, name: text(row.name), deck, number: Number(match[2]), control: style.lightingMood,
    }
  })
  if (center.length !== 3 || streets.length !== 12) throw new Error('Expected three elevations and twelve urban districts')
  if (stops.size !== 13 || doors.size !== 15) throw new Error('Expected thirteen street corners and fifteen entrances')
  return { status: text(atlas.status), center, streets }
}

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url))

// Only the disc-era reader depends on the old zone numbers and street maps.
export function loadStreetArchive(root = defaultRoot) {
  const { zones } = loadWorld(root).starport.discArchive
  const read = (name) => readJson(resolve(root, 'docs/.vitepress/data/world', name + '.json'))
  const raw = record(read('white-tower-streets'))
  const streetAtlas = parseStreetAtlas(raw.streetAtlas, zones)
  const botany = parseBotany(raw.botany, streetAtlas, zones)
  const walkways = parseWalkways(raw.walkways, read('walkways'), streetAtlas)
  const transit = parseTransit(raw.transit, read('transit'), walkways)
  const sky = {
    status: text(raw.sky.status),
    scope: text(raw.sky.scope),
    hours: list(raw.sky.hours).map(h => ({
      key: 'U05-' + text(h.id), label: text(h.label), time: text(h.time), note: text(h.note),
    })),
    looks: list(raw.sky.looks).map(v => ({
      key: text(v.key), label: text(v.label), site: text(v.site), note: text(v.note),
    })),
  }
  return { zones, streetAtlas, botany, walkways, transit, sky }
}
