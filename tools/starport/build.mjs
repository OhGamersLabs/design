// node tools/starport/build.mjs ../world/scenes/white-tower [--check]
// World supplies geometry only at drafting time. The design site runs offline.
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { plan, relief } from './city.mjs'
import { section } from './section.mjs'
import { west, gorge, tide, rift } from './trails.mjs'

const [scene, option] = process.argv.slice(2)
if (!scene || option && option !== '--check') throw Error('Provide a White Tower scene directory, optionally followed by --check.')
const world = new URL('../../docs/.vitepress/data/world/white-tower-relief.json', import.meta.url)
const { trails, stations, profile, hillsides } = JSON.parse(await readFile(world, 'utf8')).relief
const load = f => import(pathToFileURL(resolve(scene, 'src', f + '.js')).href)
const [city, grid, tower, steps, valley, rock, cable, shore, sands, foundry, routes] = await Promise.all([
  'geography', 'basin/grid', 'terrace/registration', 'landform/west/plan',
  'landform/gorge/plan', 'landform/gorge/terrain', 'landform/gorge/cable',
  'landform/tides/plan', 'landform/tides/floor', 'landform/west/plots', 'landform/routes',
].map(load))
const { headlandPrint } = await import(pathToFileURL(resolve(scene, 'tools/landform/tides/shoreprint.mjs')).href)

// Stop on a scale or trail change so the editorial notes can be re-surveyed.
assert.deepEqual([city.CITY_RADIUS,city.DECK_RADIUS,city.SOFFIT,city.DECK,city.SUMMIT], [2500,2000,420,500,1000])
assert.deepEqual([tower.DECK_Y,tower.COURT_Y,tower.GARDEN_Y,tower.APEX], [620,620.6,940,1000])
assert.deepEqual([city.WELL_RING,city.WELL_RADIUS,city.wells.length,city.PASS.end-city.PASS.start], [1920,70,6,405])
const { destinations, trailPlans } = routes
const { streetPaths } = await load('landform/approach')
const { mountainRoad: road } = await load('landform/traverse')
const { hillsideTrails } = await load('landform/hillsides')
assert.deepEqual(hillsides.map(t=>t.key),Object.keys(hillsideTrails))
assert.equal(steps.hillSteps.reduce((n,t)=>n+t.steps,0),225)
function checkProfile({profile, stations}, path) {
  assert.deepEqual(profile, path.nodes.map(({y}, i) => [Math.round(path.lengths[i]), +y.toFixed(1)]))
  assert.deepEqual(stations, path.stations.map(({id, name, index}) => ({
    id, name, metres: profile[index][0], elevation: profile[index][1],
  })))
}
checkProfile({profile,stations},road)
for(const t of hillsides)checkProfile(t,hillsideTrails[t.key])
assert.deepEqual([foundry.mills.length,foundry.courts.length], [13,2])
assert.deepEqual(trails.map(t => t.key).sort(), Object.keys(trailPlans).sort())
for (const trail of trails) {
  const ways = trailPlans[trail.key]
  const [approach] = streetPaths[trail.key]
  assert.deepEqual([approach.name, Math.round(approach.length)], [trail.street,trail.lead])
  const { name, action } = destinations[trail.key]
  assert.deepEqual([name,action], [trail.title,trail.action])
  assert.deepEqual(ways.map(p => ({ name:p.name, meters:Math.round(p.distance) })), trail.routes)
  for (const way of ways) {
    const { x,z } = way.nodes[0]
    assert(Math.hypot(x-trail.x,z-trail.z) < .05, 'Review entrance for ' + trail.key)
  }
}
const ground = relief(grid)
const coast = headlandPrint(sands.tideAt(0).level)
const images = {
  lower: plan(city,ground,trails,false,road,hillsideTrails), upper: plan(city,ground,trails,true),
  section: section(city,grid,tower), west: west(steps,city,grid,foundry), gorge: gorge(valley,rock,cable),
  tide: tide(shore,sands,grid,coast.east), north: rift(shore,sands,grid,coast.north),
}
for (const [id,svg] of Object.entries(images)) {
  assert(!/NaN|undefined|Infinity/.test(svg), id)
  const output = new URL(`../../docs/public/characters/world/wt-survey-${id}-latest.svg`,import.meta.url)
  if (option === '--check') assert(svg === await readFile(output,'utf8'), 'Stale plate ' + id)
  else await writeFile(output,svg)
}
console.log(Object.keys(images).length+' survey plates '+(option ? 'matched.' : 'drawn.'))
