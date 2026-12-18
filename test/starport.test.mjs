import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { loadWorld } from '../docs/.vitepress/world.mjs'
import { assetById } from '../docs/.vitepress/theme/character-site.mjs'
import { loadRelief } from '../docs/.vitepress/white-tower-relief.mjs'

const world = loadWorld()
const city = loadRelief()
const disc = world.starport.discArchive
const { hero, trails, survey } = city.relief
const search = readFileSync('docs/public/catalog/world/wt-relief-notes.md', 'utf8')
const active = readFileSync('docs/world/starport.md', 'utf8')

test('White Tower atlas keeps its terrain scale separate from the archived master plan', () => {
  assert.deepEqual(city.facts.map(f => f.value), ['5,000 m', '4,000 m', '+500 m', '+1,000 m'])
  assert.equal(disc.pillars.length, 6)
  assert.equal(disc.zones.length, 7)
  assert.equal(survey.candidates.reduce((a, b) => a + b.area, 0).toFixed(4), '7.0021')
  assert.equal(survey.candidates.reduce((a, b) => a + b.linked, 0).toFixed(4), survey.connected.toFixed(4))
  assert.ok(survey.candidates.every(c => c.linked > 0 && c.linked <= c.area))
  assert.ok(survey.land > 7.0021 && 7.0021 >= survey.standing && survey.standing >= survey.connected)
  assert.deepEqual([survey.baseline,survey.connected],[5.4862,5.9149])
  const paired = survey.resolutions
  assert.deepEqual(paired.map(r => r.step), [6.25,3.125,1.5625])
  assert.equal(paired.at(-1).after, survey.connected)
  assert.equal(paired.at(-1).before, survey.baseline)
  assert.ok(paired.slice(1).every(r => (r.after - r.before).toFixed(2) === '0.43'))
  assert.match(survey.note, /只用于预留用地/)
  assert.doesNotMatch(search, /3,55[02]|12,000 m|2,400 m/)
  const old = JSON.parse(readFileSync('docs/public/catalog/world/wt-city-archive.json', 'utf8'))
  assert.equal(old.status, 'archived')
  assert.match(old.current, /#starport-plan$/)
  assert.ok(world.starport.city)
  assert.equal(world.starport.relief, undefined)
  assert.match(active, /塔庭与五片街坊 .*#starport-plan/)
  assert.doesNotMatch(active, /disc-relief|starport-archive|\?trail=/)
  assert.match(readFileSync('docs/history/relief.md', 'utf8'), /<DiscReliefStudy \/>/)
  assert.ok(search.includes('{#disc-plan}') && !search.includes('{#starport-plan}'))
  assert.ok(disc.references.length && world.starport.groundBase && world.starport.orbitalStarport)
})

test('two reversible hillside walks preserve the bridge underpass and street entrance', () => {
  const paths = city.relief.hillsides
  assert.deepEqual(paths.map(r=>[r.key,r.profile.length,r.profile.at(-1)[0]]),[['kilns',21,409],['pines',28,650]])
  for (const {key,stations,profile} of paths) {
    assert.equal(stations.length,5)
    assert.ok(search.includes('?trail='+key))
    for (const s of stations) {
      assert.ok(search.includes(s.name))
      assert.ok(profile.some(([x,y])=>x===s.metres&&y===s.elevation))
    }
  }
  assert.equal(paths[1].stations.find(s=>s.id==='bridge').elevation,284.6)
})

test('the eight stopping points lie on the actual downhill profile in order', () => {
  const { profile, stations } = city.relief
  assert.deepEqual(stations.map(s => s.id), ['ridge','L18','L21','L17','L13','L11','L10','L08'])
  assert.deepEqual([profile[0],profile.at(-1)], [[0,498.5],[8132,3.9]])
  assert.ok(profile.every(([x,y], i) => Number.isFinite(y) && (!i || x >= profile[i-1][0])))
  assert.ok(search.includes('{#starport-crossing}') && search.includes('?trail=through&back=1'))
  for (const [i,s] of stations.entries()) {
    assert.ok(search.includes(s.name) && profile.some(([x,y]) => s.metres === x && s.elevation === y))
    if (i) assert.ok(s.metres > stations[i-1].metres)
  }
})

test('each legacy entrance has an archive anchor, a district, coordinates and a standalone drawing', () => {
  assert.deepEqual(trails.map(t => t.key), ['west', 'gorge', 'tide', 'north'])
  for (const t of trails) {
    assert.ok(search.includes('{#trail-' + t.key + '}') && search.includes('?trail=' + t.key))
    assert.ok(disc.zones.some(z => z.id === 'zone-' + t.zone))
    assert.ok(Math.hypot(t.x, t.z) > 0 && Math.hypot(t.x, t.z) <= 2500)
    assert.ok(t.location && t.route && t.wayfinding && t.landscape)
    assert.ok(t.street && t.lead > 0)
    assert.ok(t.feedback && search.includes(t.action))
    for (const [i, path] of t.routes.entries()) {
      assert.ok(path.meters > 0 && path.name)
      assert.ok(search.includes('?trail=' + t.key + (i ? '&way=' + i : '')))
    }
    assert.ok(survey.candidates.some(c => c.label === t.ecosystem))
  }
  for (const key of ['lower', 'upper', 'section', 'access', ...trails.map(t => t.key)]) {
    const svg = readFileSync('docs/public/characters/world/wt-survey-' + key + '-latest.svg', 'utf8')
    assert.match(svg, /<title>白塔星城/)
    assert.doesNotMatch(svg, /NaN|Infinity|undefined|<script|href=/)
  }
})

test('five distinct environment studies resolve to the full-size art, original and thumbnail', () => {
  const art = [hero, ...trails]
  assert.equal(new Set(art.map(p => p.id)).size, 5)
  for (const plate of art) {
    const a = assetById(city.assets, plate.id)
    assert.equal(a.web.path, '/characters/world-relief/' + plate.id + '.webp')
    assert.equal(a.thumb.path, '/site/thumbs/world-relief/' + plate.id + '.webp')
    assert.equal(a.original.path, '/media/world-relief/' + plate.id + '.png')
    assert.ok(a.web.width > a.thumb.width && a.web.width >= 1600)
  }
})
