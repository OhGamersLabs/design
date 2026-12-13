import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { loadStreetArchive } from '../docs/.vitepress/white-tower-streets.mjs'

test('迎星观海台在五个时刻使用同一视点，另有六处观景提案', () => {
  const { hours, looks, status } = loadStreetArchive().sky
  assert.match(status, /待审/)
  assert.deepEqual(hours.map(h => h.time), ['06:10', '14:30', '17:40', '18:35', '20:30'])
  assert.deepEqual(hours.map(h => h.key), ['dawn', 'day', 'sunset', 'blue', 'night'].map(t => 'U05-' + t))
  assert.equal(looks.length, 6)
  assert.ok(looks.every(v => v.site))
  const all = [...hours, ...looks]
  assert.equal(new Set(all.map(v => v.key)).size, all.length)
  for (const v of all) {
    assert.ok(v.label && v.note)
    assert.match(v.key, /^(?:[UL]\d\d|domain|window)-(?:dawn|day|sunset|blue|night)$/)
    const bytes = readFileSync(new URL('../docs/public/site/skies/' + v.key + '.webp', import.meta.url))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', v.key)
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, v.key)
  }
})
