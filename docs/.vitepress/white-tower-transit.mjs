import { list, number, record, text } from './data/character-data.mjs'
import { connections } from './white-tower-connections.mjs'

function label(value) {
  const s = text(value).trim()
  if (!s) throw new Error('Missing service description')
  return s
}
function between(value, min, max) {
  const n = number(value)
  if (n < min || n > max) throw new Error('Out of range on transit diagram')
  return n
}
const trunk = new Map([
  ['inner', 'ring'], ['outer', 'ring'], ['cliff', 'public'], ['bay', 'public'],
  ['cable', 'public'], ['sea', 'public'], ['rise', 'lift'],
])
const termini = new Map([['C00', 0], ['T1', 0], ['T4', 13]])
export function parseTransit(meta, raw, walks) {
  if (!walks?.plans) throw new Error('A transit survey needs walking maps')
  const data = record(raw), notes = record(meta)
  const sites = new Map()
  for (const w of walks.plans) for (const r of w.routes) {
    const zone = Number(w.id.at(-1)) + (w.id.startsWith('LOWER') ? 6 : 0)
    if (!sites.has(r.site)) sites.set(r.site, { zone, key: r.key })
  }
  const marked = new Map()
  const entrances = list(data.entrances).map(entry => {
    const p = record(entry)
    const id = label(p.id)
    const ref = sites.get(id)
    const expected = ref?.zone ?? termini.get(id)
    if (expected === undefined || marked.has(id) || p.zone !== expected || p.key !== (ref?.key ?? '') ||
        p.upper !== (id === 'C00' || (expected > 0 && expected <= 6))) throw new Error('Wrong boarding gate ' + id)
    const stop = { id, name: label(p.name), key: text(p.key), zone: expected,
      upper: p.upper, x: between(p.x, 1, 699), y: between(p.y, 1, 629) }
    marked.set(id, stop)
    return stop
  })
  if (entrances.length !== sites.size + termini.size || entrances.length !== 55) throw new Error('Incomplete gate list')
  const linesByKey = new Map()
  const lines = list(data.lines).map(entry => {
    const src = record(entry)
    const key = label(src.key), kind = label(src.kind)
    const zone = /^local([1-9]|1[0-2])$/.test(key) ? Number(key.slice(5)) : 0
    if ((zone ? 'local' : trunk.get(key)) !== kind || linesByKey.has(key)) throw new Error('Unknown service ' + key)
    const ids = list(src.ids).map(label)
    if (ids.some(k => !marked.has(k)) || new Set(ids).size !== ids.length ||
        (key === 'rise' ? ids.length : ids.length < 2)) throw new Error('Unexpected stop on ' + key)
    if (zone && (ids.some(id => marked.get(id).zone !== zone) ||
        ids.length !== entrances.filter(p => p.zone === zone).length)) throw new Error('Wrong local district ' + key)
    const color = label(src.color)
    if (!/^#[\da-f]{6}$/i.test(color)) throw new Error('Invalid line colour')
    const layer = {}
    if (kind === 'ring') {
      if (src.radius !== (key === 'inner' ? 2000 : 4900) || src.deck !== (key === 'inner' ? 2227 : 2105) ||
          ids.some(id => !marked.get(id).upper)) throw new Error('Check underslung ring ' + key)
      Object.assign(layer, { radius: src.radius, deck: src.deck })
    }
    const line = { key, kind, zone, ids, mark: label(src.mark), name: label(src.name),
      system: label(src.system), access: label(src.access), color, ...layer }
    linesByKey.set(key, line)
    return line
  })
  if (lines.length !== trunk.size + 12) throw new Error('Incomplete transit plan')
  const pair = (a, b, line) => a + '/' + b + '/' + line
  const pairs = new Map()
  const edges = list(data.edges).map(entry => {
    const src = record(entry)
    const start = label(src.start), end = label(src.end), via = label(src.via)
    const line = linesByKey.get(via)
    const key = pair(start, end, via)
    if (!line || !marked.has(start) || !marked.has(end) || pairs.has(key) || start === end ||
        (via === 'rise' ? marked.get(start).upper === marked.get(end).upper || [start, end].some(id => id === 'T4' || id === 'quay')
          : !line.ids.includes(start) || !line.ids.includes(end))) throw new Error('Illegal segment ' + key)
    const path = label(src.path)
    if (!/^M[\d. ]+[LQA][\d. ]+$/.test(path)) throw new Error('Invalid transit path ' + key)
    const edge = { start, end, via, path, secs: between(src.secs, .01, 1800), metres: between(src.metres, 1, 80000) }
    pairs.set(key, edge)
    return edge
  })
  for (const line of lines) for (const a of line.ids) for (const b of line.ids) {
    if (a !== b && !pairs.has(pair(a, b, line.key))) throw new Error('Missing segment on ' + line.key)
  }
  for (const e of edges) {
    const reverse = pairs.get(pair(e.end, e.start, e.via))
    if (!reverse || reverse.metres !== e.metres || reverse.secs !== e.secs) throw new Error('Missing reverse service')
  }
  const plan = { lines, entrances, edges, status: label(notes.status), scope: label(notes.scope), scenery: label(notes.scenery) }
  for (const p of entrances) {
    if (!connections(plan, 'C00', p.id).length) throw new Error('Isolated landing ' + p.id)
  }
  return plan
}
