import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { loadStreetArchive } from '../docs/.vitepress/white-tower-streets.mjs'
import { parseTransit } from '../docs/.vitepress/white-tower-transit.mjs'
import { connections } from '../docs/.vitepress/white-tower-connections.mjs'

const data = file => JSON.parse(readFileSync(new URL('../docs/.vitepress/data/world/' + file + '.json', import.meta.url)))
const meta = data('white-tower-streets').transit
const { walkways, transit } = loadStreetArchive()
const { entrances, lines, edges } = transit
const check = change => {
  const raw = data('transit')
  change(raw)
  assert.throws(() => parseTransit(meta, raw, walkways))
}

test('十二街区从步行图找到本区站，三种视角均有实景', () => {
  assert.match(transit.status, /待审/)
  assert.equal(entrances.length, 55)
  assert.equal(new Set(entrances.map(s => s.id)).size, 55)
  assert.equal(lines.length, 19)
  assert.equal(lines.filter(l => l.kind === 'local').length, 12)
  assert.equal(lines.filter(l => l.kind === 'ring').length, 2)
  assert.equal(edges.length, 420)
  const photos = new Set()
  for (const l of lines) for (const angle of ['', '-window', '-cabin']) photos.add(l.key + angle + '.webp')
  const dir = new URL('../docs/public/site/transit/', import.meta.url)
  assert.equal(photos.size, 57)
  assert.deepEqual(new Set(readdirSync(dir).filter(f => !f.startsWith('.'))), photos)
  for (const p of walkways.plans) {
    for (const r of p.routes) {
      const local = lines.filter(l => l.kind === 'local' && l.ids.includes(r.site))
      assert.equal(local.length, 1)
      assert.equal(entrances.find(s => s.id === r.site).zone, local[0].zone)
      assert.ok(r.footing && r.origin && r.station)
    }
  }
  assert.equal(entrances.find(p => p.id === 'quay').zone, 8)
  assert.ok(lines.find(l => l.key === 'local9').ids.includes('L10'))
})

test('全部起讫对可达，不能在同一处连续换两道直梯，快捷选项含停留也要更快', () => {
  let count = 0, alternatives = 0
  const time = path => path.reduce((sum, step) => sum + step.secs, 0) + (path.length - 1) * 2.5
  for (const a of entrances) for (const b of entrances) {
    if (a.id === b.id) continue
    const result = connections(transit, a.id, b.id)
    assert.ok(result.length > 0 && result.length <= 2)
    for (const path of result) {
      assert.equal(path[0].start, a.id)
      assert.equal(path.at(-1).end, b.id)
      for (let i = 1; i < path.length; i++) {
        assert.equal(path[i - 1].end, path[i].start)
        if (path[i].via === 'rise') assert.notEqual(path[i - 1].via, 'rise')
      }
    }
    count++
    if (result[1]) {
      assert.ok(result[1].length > result[0].length)
      assert.ok(time(result[1]) < time(result[0]))
      alternatives++
    }
  }
  assert.equal(count, 2970)
  assert.ok(alternatives > 0)
  const [demo] = connections(transit, 'U09', 'L10')
  assert.deepEqual(demo.map(e => e.via), ['rise', 'cable'])
  assert.equal(demo[0].end, 'L13')
  assert.deepEqual(connections(transit, 'U09', 'missing'), [])
})

test('错区、跨区冒充支线、井号、重复线路、标高、单向缺失和非法图形均报错', () => {
  check(t => { t.entrances.find(p => p.id === 'quay').zone = 9 })
  check(t => { t.entrances.find(p => p.id === 'T4').key = 'bT4' })
  check(t => { t.lines.find(l => l.key === 'local1').ids[0] = 'U22' })
  check(t => { t.lines.find(l => l.key === 'inner').deck += 50 })
  check(t => { t.edges.find(e => e.via === 'rise').end = 'quay' })
  check(t => t.lines.push(t.lines[0]))
  check(t => t.edges.pop())
  check(t => { t.edges[0].path = 'not a path' })
})
