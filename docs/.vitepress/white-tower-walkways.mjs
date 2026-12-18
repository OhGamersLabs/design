import { list, record, text, number } from './data/character-data.mjs'

// The outer survey covers two decks, with the North Well and the
// crystal gallery as public buildings. The listening gallery at the
// inner quay is part of East Bay, despite loading the nearest canal gate.
const sites = [
  ['U01', 'U02', 'U03', 'U04', 'T2'], ['U05', 'U06', 'U07', 'U08'],
  ['U09', 'U10', 'U11', 'U12', 'T3'], ['U13', 'U14', 'U15', 'U16'],
  ['U17', 'U18', 'U19', 'U20'], ['U21', 'U22', 'U23', 'U24'],
  ['L01', 'L02', 'L03', 'L04'], ['L08', 'L05', 'L06', 'L07', 'L09', 'quay'],
  ['L10', 'L11', 'L12', 'L13'], ['L14', 'L15', 'L16', 'L17'],
  ['L18', 'L19', 'L20', 'L21'], ['L22', 'L23', 'L24', 'L25'],
]

function label(x) {
  const name = text(x).trim()
  if (!name) throw new Error('A street label is missing')
  return name
}
function bound(n, low, high) {
  const q = number(n)
  if (q < low || q > high) throw new Error('Out of range in city plan')
  return q
}
function placement(q) {
  return { x: bound(q.x, 0, 600), y: bound(q.y, 0, 600), u: bound(q.u, 1, 599), v: bound(q.v, 1, 599) }
}
function compass(q) {
  return { north: bound(q.north, -360, 360), ruler: bound(q.ruler, 1, 599) }
}
function worker(raw) {
  const x = record(raw)
  const lines = list(x.lines).map(label)
  if (lines.length !== 2 || lines[0] === lines[1]) throw new Error('Missing work dialogue')
  return { ...placement(x), duty: label(x.duty), role: label(x.role), who: label(x.who), lines }
}
function line(value) {
  const path = label(value)
  const points = path.split(' ').map(q => {
    const v = q.split(',')
    if (v.length !== 2 || !v.every(t => /^\d+(?:\.\d+)?$/.test(t))) throw new Error('Invalid survey line')
    return v.map(t => bound(Number(t), 0, 600))
  })
  if (points.length < 2) throw new Error('Missing walking segment')
  return { path, points }
}

export function parseWalkways(raw, surveys, atlas) {
  const input = record(raw)
  const layers = list(input.layers).map(entry => {
    const layer = record(entry)
    return { label: label(layer.label), body: label(layer.body) }
  })
  if (layers.length !== 3) throw new Error('Expected street, frontage and skyline references')
  const ids = new Set()
  const plans = list(surveys).map(entry => {
    const row = record(entry)
    const id = label(row.id)
    const ward = atlas.streets.find(s => s.id === id)
    const site = label(row.site)
    const parcels = sites.find(a => a[0] === site)
    if (!ward || !parcels || ids.has(id) || site !== ward.corner.site) throw new Error('Mismatched street ' + id)
    ids.add(id)
    const keys = new Set()
    const workplaces = new Map()
    const routes = list(row.routes).map((entry, rank) => {
      const item = record(entry)
      const key = label(item.key)
      const gate = label(item.site)
      const expected = !rank ? site : gate === 'quay' ? 'quay' : 'b' + gate
      if ((!rank && gate !== site) || !parcels.includes(gate) || key !== expected || keys.has(key)) {
        throw new Error('Mismatched walking route ' + key)
      }
      keys.add(key)
      const { path, points } = line(item.path)
      const station = record(item.station)
      const origin = record(item.origin)
      if (points[0][0] !== origin.x || points[0][1] !== origin.y) throw new Error('Incorrect path origin ' + key)
      const gatePoint = { x: bound(station.x, 38, 562), y: bound(station.y, 38, 562) }
      let index = 0
      const stops = list(item.stops).map((entry, i) => {
        const stop = record(entry)
        const p = placement(stop)
        while (++index < points.length && (p.x !== points[index][0] || p.y !== points[index][1])) {}
        if (index === points.length || stop.n !== i + 1) throw new Error('Stop off route ' + key)
        return { ...p, n: i + 1, name: label(stop.name) }
      })
      if (!stops.length || index !== points.length - 1) throw new Error('Unmarked end of ' + key)
      const workers = list(item.workers).map(worker)
      const people = gate === 'quay' ? label(item.people) : ''
      if (people ? workers.length : workers.length !== 2 || workers[0].duty !== 'day' ||
        workers[1].duty !== 'night' || workers[0].who === workers[1].who) throw new Error('Invalid shifts ' + key)
      const pair = JSON.stringify(workers.map(({ duty, who, role, lines }) => [duty, who, role, lines]))
      if (workplaces.has(gate) && workplaces.get(gate) !== pair) throw new Error('Shift mismatch ' + gate)
      workplaces.set(gate, pair)
      return {
        key, site: gate, title: label(item.title), name: label(item.name), metres: bound(item.metres, 1, 1000),
        ...compass(item), architecture: label(item.architecture), planting: label(item.planting), roads: label(item.roads),
        origin: { x: points[0][0], y: points[0][1] }, station: gatePoint, footing: label(item.footing),
        path, stops, workers, people,
      }
    })
    const pins = new Set()
    const places = list(row.places).map(entry => {
      const pin = record(entry)
      const key = label(pin.key)
      const target = routes.find(route => route.key === key)
      if (!target || pins.has(target.site) || pin.main !== (key === site)) throw new Error('Invalid site ' + key)
      pins.add(target.site)
      const secondary = pin.secondary ? label(pin.secondary) : ''
      if (secondary && !routes.some(r => r.key === secondary && r.key !== key && r.site === target.site)) {
        throw new Error('Detached second route at ' + key)
      }
      return { ...placement(pin), label: label(pin.label), key, main: pin.main, secondary }
    })
    const marked = new Set(places.flatMap(q => [q.key, q.secondary]))
    if (pins.size !== parcels.length || routes.some(q => !marked.has(q.key))) throw new Error('Unmapped entrance ' + id)
    return {
      id, site, name: ward.name, mark: (ward.deck === 'upper' ? '上' : '下') + ' 0' + ward.number,
      ...compass(row), overview: label(row.overview), street: label(row.street), sky: label(row.sky), places, routes,
    }
  })
  if (ids.size !== sites.length) throw new Error('Incomplete district survey')
  return { status: label(input.status), scope: label(input.scope), layers, plans }
}
