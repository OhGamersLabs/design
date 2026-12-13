import { list, record, text } from './data/character-data.mjs'

// Keep the original zone table authoritative for names, layer and ratio.
// The study is deliberately sparse. Each specimen has one reference view,
// even if its shape is also used in other districts.
function name(value) {
  const s = text(value).trim()
  if (!s) throw new Error('Missing botanical label')
  return s
}

function owner(place) {
  if (place === 'C00' || place === 'roses') return 'court'
  const stop = /^([UL])(\d\d)$/.exec(place)
  if (!stop || !Number(stop[2])) throw new Error(`Invalid botanical stop ${place}`)
  const ends = stop[1] === 'U' ? [4, 8, 12, 16, 20, 24] : [4, 9, 13, 17, 21, 25]
  const n = ends.findIndex(x => Number(stop[2]) <= x)
  if (n === -1) throw new Error(`Outside the city ${place}`)
  return (stop[1] === 'U' ? 'UPPER_S' : 'LOWER_S') + (n + 1)
}

const routes = ['U10', 'U14', 'U15', 'U16', 'L15', 'L16', 'L17']

export function parseBotany(raw, atlas, zones) {
  const input = record(raw)
  const ids = new Set()
  const used = new Set()
  const stops = new Set()
  const areas = list(input.areas).map(item => {
    const row = record(item)
    const id = name(row.id)
    const center = id === 'court'
    const district = center ? atlas.center.find(a => a.key === id) : atlas.streets.find(a => a.id === id)
    if (!district || ids.has(id)) throw new Error(`Invalid or duplicate planting district ${id}`)
    ids.add(id)
    const zone = zones.find(z => z.id === district.zoneId)
    const ratio = center ? null : zone.vernacularArchitecture[district.deck].greeneryRatio
    const examples = list(row.examples).map(name)
    if (new Set(examples).size !== examples.length || (ratio === 0) !== (examples.length === 0)) {
      throw new Error(`Inconsistent planting list ${id}`)
    }
    for (const key of examples) used.add(key)
    const excursions = list(row.excursions).map(value => {
      const tour = record(value)
      const site = name(tour.site)
      if (!routes.includes(site) || stops.has(site) || owner(site) !== id || !ratio) {
        throw new Error(`Invalid garden route ${id} / ${site}`)
      }
      stops.add(site)
      return { site, name: name(tour.name), route: name(tour.route) }
    })
    return {
      id, ratio, examples, excursions, site: district.corner.site, zoneId: district.zoneId,
      name: center ? '中心白塔' : district.name,
      mark: center ? '00' : (district.deck === 'upper' ? '上' : '下') + district.number,
      heading: name(row.heading), description: name(row.description),
      placement: name(row.placement), caption: name(row.caption),
    }
  })
  const specimens = list(input.specimens).map(value => {
    const row = record(value)
    const code = name(row.code)
    const site = name(row.site)
    const area = owner(site)
    if (!/^[a-z]+$/.test(code) || !used.delete(code) || !areas.find(a => a.id === area)?.examples.includes(code)) {
      throw new Error(`Invalid plant reference ${site} / ${code}`)
    }
    return { code, area, site, name: name(row.name), title: name(row.title), model: name(row.model), note: name(row.note) }
  })
  if (used.size || areas.length !== 13 || stops.size !== routes.length || specimens.length !== 24) {
    throw new Error('Expected 13 areas, 24 botanical references and 7 side trips')
  }
  return { status: name(input.status), scope: name(input.scope), areas, specimens }
}
