import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadBook, verify } from '../tools/check-tower.mjs'
import { approachCheck } from '../docs/public/atlas/white-tower/detail/approach.js'
import { audit } from '../docs/public/atlas/white-tower/detail/audit.js'
import { chapterPages, createBook } from '../docs/public/atlas/white-tower/detail/model.js'
import { tabs } from '../docs/public/atlas/white-tower/detail/plates.js'
import { junction, stairLevel } from '../docs/public/atlas/white-tower/detail/grading.js'
import { routeClearance, dist } from '../docs/public/atlas/white-tower/detail/geometry.js'

const book = loadBook()
const read = (name) => readFileSync(new URL('../docs/' + name, import.meta.url), 'utf8')
const detail = 'public/atlas/white-tower/detail/'
function changed(update) {
  const d = structuredClone(book.data),
    a = structuredClone(book.atlas)
  update(d, a)
  return audit(createBook(a, d)).failed
}
function rejects(update, key, pattern) {
  const failures = changed(update)
  assert.ok(
    failures.some((r) => r.key === key && pattern.test(r.label)),
    JSON.stringify(failures.slice(0, 5)),
  )
}

test('render the whole city, with both scales, three states and clean vector exports', () => {
  const results = verify(book)
  assert.equal(results.lots, 474)
  assert.ok(results.drawingsWithStates > 3000)
  assert.ok(results.checks > 3500)
  assert.equal(book.highlights.length, 38)
  assert.equal(Object.keys(book.lanes).length, 463)
  assert.equal(book.lots.flatMap((m) => m.rooms).length, 48)
  assert.equal(book.lots.filter((m) => m.access?.kind === '岩壁穿行厢').length, 5)
  for (const m of book.all) {
    const screens = tabs(m)
    assert.equal(screens.length, new Set(screens.map((t) => t.id)).size)
    for (const tab of screens) {
      if (!tab.states || tab.reference) continue
      const versions = tab.states.map((_, i) => tab.draw(m, book, i))
      assert.equal(new Set(versions).size, 3, m.key + ' ' + tab.id)
    }
  }
})

test('entry to deck, two market floors and the uncommitted ship are protected by independent checks', () => {
  rejects((d) => (d.tower.selected.width = 24), 'rose', /D 档/)
  rejects((d) => (d.tower.tower.stairDepth = -0.2), 'rose', /三级/)
  rejects((d) => (d.tower.tower.stairDepth = 0.1), 'rose', /三级/)
  rejects((d) => (d.tower.tower.doorClear = 4), 'rose', /退距/)
  rejects((d) => (d.tower.tower.doorHeight = 5), 'rose', /退距/)
  rejects((d) => (d.tower.tower.garden = 800), 'rose', /三级/)
  rejects((d) => (d.tower.eastEntry.entry[1][0] += 15), 'tower', /换乘/)
  rejects((d) => (d.tower.yard.shipLength = 120), 'yard', /占位/)
  rejects((d) => (d.routes.light1.afterDeparture = false), 'yard', /直行/)
  rejects((d) => (d.market.lift[1] -= 1.5), 'B000', /货台/)
  rejects((d) => (d.market.eastSteps.risers = 12), 'B000', /东阶/)
  rejects((d) => (d.routes.inside0.service[8][2] += 5), 'carF', /停靠/)
})

test('halfway landings use tread elevations. People never take the cargo basket', () => {
  const first = book.data.streets.workshop0[0]
  assert.equal(stairLevel(first, 18), 389)
  const l = book.lanes.B002
  assert.equal(junction(l.points.at(-1), book.data.streets.workshop0).y, 389)
  assert.equal(l.grade.steps, 0)
  assert.deepEqual(book.daily.find((r) => r.id === 'dusk').route.slice(-2), ['stair0', 'market2'])
  assert.equal(book.daily.find((r) => r.id === 'dusk').graphDistance, 419.041)
  rejects((d) => (d.daily[0].graphDistance += 8), 'B000', /行路/)
  const drawing = read('public/characters/world/white-tower/wt-06-latest.svg')
  assert.ok(
    drawing.includes('M1107.94 626.34 1138.95 637.63 1145.18 640.96 1139.03 657.88 1101.44 644.2'),
  )
  assert.ok(!drawing.includes('M1100.28 630.58 1100.28 630.58'))
  rejects((d) => (d.streets.workshop0[1].pieces[2][1] += 1), 'stairB', /绞盘巷/)
  rejects((d) => d.streets.workshop0[0].pieces[1][2]--, 'B002', /茶棚/)
})

test('village branches share a landing and retain the original building envelope', () => {
  const m = book.byId.H138
  assert.equal(m.access.kind, '岩壁穿行厢')
  assert.equal(m.y, m.lot.base)
  assert.ok(m.access.travel > 19 && m.lane.run < 10)
  for (const place of book.lots.filter((m) => m.rural)) {
    assert.ok(place.y + place.h <= place.lot.top)
    assert.equal(place.access.grade.line[0][1], place.y)
    const lane = place.lane
    assert.ok(lane.points.length >= 2 && lane.ground.length === lane.points.length)
    assert.ok(lane.ground.every(Number.isFinite))
  }
  assert.equal(book.byId.H132.y, 10.8)
  assert.equal(book.byId.H132.access.steps, 16)
  rejects((d) => (d.homes.H132.points.at(-1)[0] += 5), 'H132', /接点/)
  rejects((_, a) => (a.sections.B169.delta += 5), 'B169', /原地形/)
  rejects((d) => (d.homes.B169.points[0][1] += 1), 'B169', /门位/)
})

test('obstacles are measured from the actual path, including crossings between vertices', () => {
  assert.equal(
    routeClearance(
      [
        [0, 0],
        [8, 0],
      ],
      [
        [
          'part',
          [
            [3, -2],
            [5, -2],
            [5, 2],
            [3, 2],
            [3, -2],
          ],
          [],
        ],
      ],
    ),
    0,
  )
  rejects(
    (d) =>
      d.floors.B018.fixtures.push([
        'post',
        [
          [0, 0],
          [100, 0],
          [100, 50],
          [0, 50],
          [0, 0],
        ],
        [],
      ]),
    'B018',
    /净距/,
  )
  rejects((d) => (d.floors.B018.rooms[0].route[0][0] += 2), 'B018', /净距/)
  rejects((d) => (d.gates.north.width = 30), 'tower', /北口/)
  for (const m of book.lots.filter((m) => m.floor)) {
    assert.ok(m.rooms.every((r) => r.measured >= 0.6 && dist(r.routeXZ[0], m.door) < 0.005))
  }
})

test('world page, 29 original figures and the new viewer share valid destinations', () => {
  const visible = (scope, key) => chapterPages(scope, book.byId[key]).neighbors.map((m) => m.key)
  assert.equal(visible(book.lots, 'B008')[1], 'B009')
  assert.equal(visible(book.highlights, 'B008')[1], 'B010')
  assert.deepEqual(visible(book.lots, 'yard'), [])
  assert.deepEqual(visible([book.byId.B018], 'B018'), [])
  for (const scope of [book.highlights, book.lots, book.all.filter((m) => m.opening?.overhead)]) {
    const ordered = chapterPages(scope).groups.flatMap((g) => g.entries)
    assert.equal(ordered.length, scope.length)
    assert.equal(visible(scope, ordered[0].key)[0], ordered.at(-1).key)
    assert.equal(visible(scope, ordered.at(-1).key)[1], ordered[0].key)
  }
  const html = read(detail + 'index.html')
  const reader = read('public/atlas/white-tower/reader.js')
  const renderer = read('.vitepress/theme/components/WhiteTowerPlan.vue')
  const targets = [
    ...reader
      .split('const detail = {')[1]
      .split('}')[0]
      .matchAll(/: '([^']+)'/g),
  ].map((m) => m[1])
  assert.equal(targets.length, 29)
  for (const [, target] of renderer.matchAll(/\['([a-zA-Z0-9]+\/[^']+)', '[^']+-[^']+',/g)) {
    targets.push(target)
    assert.ok(html.includes('id="' + target + '"'))
  }
  for (const target of targets) {
    const [id, view, step] = target.split('/'),
      m = book.byId[id]
    assert.ok(m, target)
    if (!view) continue
    const tab = tabs(m).find((t) => t.id === view)
    assert.ok(tab, target)
    if (step) assert.ok(tab.states[+step])
  }
  assert.equal((html.match(/class="fallback"/g) || []).length, 12)
  assert.ok(read('world/starport.md').includes('{#starport-checks}'))
})

test('narrow chamfers use overhead tracks, with headroom instead of imaginary side pockets', () => {
  const entries = book.lots.filter((m) => m.opening)
  assert.equal(entries.length, 463)
  const overhead = entries.filter((m) => m.opening.overhead)
  assert.equal(overhead.length, 11)
  assert.equal(book.byId.B012.opening.type, '分节上翻门')
  assert.equal(book.byId.B018.opening.type, '双扇侧滑门')
  for (const m of entries) {
    const o = m.opening
    assert.ok(o.pocket >= o.needSide && o.header >= o.needHeader && o.depth >= o.needDepth, m.key)
    assert.equal(o.overhead, o.pocket < m.w / 2 + 0.09, m.key)
  }
  const alternate = structuredClone(book)
  alternate.byId.B012.opening.overhead = false
  alternate.byId.B018.frame.local[alternate.byId.B018.frame.hit.edge][0] = -2
  alternate.byId.B060.lot.top = alternate.byId.B060.y + alternate.byId.B060.h + 0.35
  const rows = audit(alternate).failed
  for (const k of ['B012', 'B018', 'B060'])
    assert.ok(
      rows.some((r) => r.key === k && r.group === '门扇'),
      k,
    )
})

test('props are placed at their host only. An out-of-scale grip or unreachable dial fails review', () => {
  const check = audit(book)
  assert.equal(check.rows.filter((r) => r.group === '零件').length, 48)
  assert.equal(check.rows.filter((r) => r.group === '引用').length, 441)
  assert.equal(new Set(book.all.map((m) => m.device.shape)).size, 17)
  const altered = structuredClone(book)
  altered.byId.B018.device.reach = 0.8
  altered.byId.B000.device.depth = 0.01
  const failures = audit(altered).failed
  assert.ok(failures.some((r) => r.key === 'B018' && r.group === '人物'))
  assert.ok(failures.some((r) => r.key === 'B000' && r.group === '零件'))
})

test('exit traces clear cut-open door jambs, neighboring buildings and stay in their original lane', () => {
  const check = approachCheck(book.lots, 0.3)
  const entrances = book.lots.filter((m) => m.lane)
  const revised = entrances.filter((m) => m.access.trace.turn)
  assert.equal(revised.length, 18)
  assert.ok(revised.every((m) => m.rural && m.access.trace.original < 0.3 && check(m).gap > 0.36))
  for (const m of entrances) {
    const a = check(m)
    assert.ok(a.ok && a.gap >= 0.3 && a.offset + 0.3 <= m.lane.w / 2, m.key)
  }
  const bad = structuredClone(book.byId.H088)
  bad.access.trace = { ...bad.access.trace, points: bad.lane.points, turn: 0 }
  assert.equal(check(bad).ok, false)
  assert.ok(check(bad).gap < 0.002)
  const m = book.byId.H088,
    [x, z] = m.access.trace.points[1]
  const adjacent = {
    key: 'test',
    outline: [
      [x - 0.15, z - 0.15],
      [x + 0.15, z - 0.15],
      [x + 0.15, z + 0.15],
      [x - 0.15, z + 0.15],
      [x - 0.15, z - 0.15],
    ],
  }
  const near = approachCheck([m, adjacent], 0.3)(m)
  assert.equal(near.ok, false)
  assert.equal(near.nearest, 'test')
  assert.ok(check(book.byId.H162).gap < 0.307)
  const review = audit(book).review
  assert.deepEqual(
    review.map((r) => r.key),
    ['H162', 'B056', 'H010', 'H061'],
  )
  assert.equal(review[0].reserveMm, 7)
  assert.ok(review.every((r) => r.ok && r.reserveMm < 50))
})
