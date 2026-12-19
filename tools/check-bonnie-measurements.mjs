import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { garmentModel } from '../docs/.vitepress/theme/components/garment-measurements.mjs'

// Compare what the reader actually downloads with the sources used to render the rulers.
export function checkMeasurementDownloads(root, dist, pages, owners) {
  const current = '/characters/bonnie/dimensions'
  const history = '/history/character-studies'
  const archive = '/catalog/bonnie/measurements-archive.json'
  assert.equal(owners.get(archive), 'character-studies')
  assert.ok(pages.get(history).ids.has('bonnie-measurements') && pages.get(history).links.has(archive) &&
    pages.get(history).links.has(current + '#garment-dimensions') &&
    pages.get(current).links.has(history + '#bonnie-measurements'), 'Missing measurement archive or return link')
  const source = name => readFileSync(resolve(root, 'catalog/bonnie', name + '.json'), 'utf8')
  const download = name => {
    const url = '/catalog/bonnie/' + name + '.json'
    const raw = source(name)
    assert.ok(pages.get(current).links.has(url), 'Missing measurement download: ' + url)
    assert.ok(raw === readFileSync(resolve(dist, url.slice(1)), 'utf8'), 'Outdated download: ' + url)
    assert.doesNotMatch(raw, /\/(?:Users|private|tmp)\//, 'Local evidence path in ' + url)
    return JSON.parse(raw)
  }
  const body = download('body-measurements')
  const garments = download('garment-measurements')
  const daggers = download('dagger-dimensions')
  const hash = createHash('sha256').update(source('body-measurements')).digest('hex')
  assert.equal(garments.bodyMeasurementsSha256, hash)
  assert.equal(daggers.designUnit.bodyMeasurementRecord.sha256, hash)
  checkReferencePositions(garments)
  checkDaggerSources(daggers, body.views.front, JSON.parse(source('manifest')).assets)
}

export function checkReferencePositions(data) {
  for (const [view, references] of Object.entries(data.referencePositions)) {
    const id = 'innerwear-' + view
    const model = garmentModel(data, id, 'bonnie')
    for (const [key, ref] of Object.entries(references)) {
      const row = model.rows.find(r => r.id === key)
      assert.ok(ref.sourceId === id && ref.measurementId === key && ref.sourceSha256 === model.source.sha256 &&
        Number.isFinite(row?.normalized) && ref.nominal === Number(row.normalized.toFixed(3)),
      'Stale first-layer reference: ' + view + '/' + key)
    }
  }
}

export function checkDaggerSources(data, front, assets) {
  const { designUnit: unit, currentDimensions: current, carryingDesign: carry } = data
  assert.equal(unit.bodySourceSHA256, front.source.sha256)
  assert.equal(unit.bodyOriginal, front.resources.original)
  assert.equal(unit.H0Px, front.height.floorY - front.height.crownY)
  assert.equal(unit.h0Px, front.landmarks.chin.y - front.height.crownY)
  function check(role, record) {
    const asset = assets.find(a => a.id === 'daggers-' + role + '-latest')
    const { source, resources } = record
    assert.ok(asset && source.sha256 === asset.original.sha256 && source.width === asset.original.width &&
      source.height === asset.original.height && source.path === '.release/bonnie/' + asset.id + '.png' &&
      resources.original === asset.original.path && resources.web === asset.web.path,
    'Stale dagger reference: ' + role)
  }
  const [board] = data.sourceObservations
  check('scale-board', board)
  assert.deepEqual(current.source, board.source)
  check('mount-board', carry.mountBoard)
  check('back', data.figureObservations[0])
  const views = ['front', 'side', 'back', 'tpose-front', 'tpose-right', 'tpose-back', 'tpose-left']
  assert.deepEqual(carry.acceptedFigureSources.map(item => item.role).sort(), views.sort())
  for (const item of carry.acceptedFigureSources) check(item.role, item)
  for (const blade of board.observations) {
    const parts = Object.values(blade.segments)
    assert.equal(parts.reduce((sum, item) => sum + item.length_px, 0), blade.length_px)
    assert.equal(current.values[blade.name].sourceLengthPx, blade.length_px)
    for (const part of parts) assert.equal(part.length_px / blade.length_px, part.fraction_of_L)
  }
}
