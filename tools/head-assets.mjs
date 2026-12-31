import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { headFiles } from '../worker/head.js'

const root = resolve(import.meta.dirname, '..')
const digest = file => createHash('sha256').update(readFileSync(file)).digest('hex')

export function checkHead(publicDir, originals = false) {
  const model = JSON.parse(readFileSync(resolve(publicDir, 'catalog/bonnie/head-model.json'), 'utf8'))
  const routes = headFiles(model)
  if (model.views?.length !== 8 || model.palette?.length !== 13 ||
      model.palette.some(({ id, rgb }, i) => id !== i || rgb.length !== 3 ||
        rgb.some(n => !Number.isInteger(n) || n < 0 || n > 255))) throw new Error('Invalid head reference legend')
  const folder = resolve(publicDir, 'site/models/bonnie')
  const remaining = new Set(readdirSync(folder))
  for (const [i, stage] of model.stages.entries()) {
    if ([stage.bounds, stage.counts, stage.coherence].some(rows => rows?.length !== 8))
      throw new Error('Incomplete head reference views')
    for (const [j, box] of model.views.entries()) {
      const { x, y, r, b, pixels } = stage.bounds[j]
      const values = stage.counts[j]
      if (box.index !== j + 1 || box.x < 0 || box.y < 0 || box.r >= model.width || box.b >= model.height ||
          x < box.x || y < box.y || r > box.r || b > box.b || x > r || y > b ||
          values.length !== 13 || values.some((v, id) => !Number.isInteger(v) || v < 0 || (id > 5 + i && v)) ||
          values.reduce((a, b) => a + b, 0) !== pixels) throw new Error('Invalid head reference view')
    }
    for (const kind of ['drawing', 'normal', 'depth']) {
      const { file, sha256 } = stage.previews[kind]
      if (file !== `0${i}-${kind}-${sha256.slice(0, 12)}.webp` || !remaining.delete(file) ||
          digest(resolve(folder, file)) !== sha256) throw new Error('Invalid head preview ' + kind)
    }
  }
  if (remaining.size) throw new Error('Unlisted head previews')
  if (originals) {
    for (const [path, { bytes, sha256 }] of routes) {
      const data = readFileSync(resolve(root, '.release', path.slice('/media/'.length)))
      if (data.length !== bytes || createHash('sha256').update(data).digest('hex') !== sha256) {
        throw new Error('Head reference integrity mismatch: ' + path)
      }
    }
  }
  return routes
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const routes = checkHead(resolve(root, 'docs/public'), process.argv.includes('--local'))
  process.stdout.write(JSON.stringify(Object.fromEntries(routes)))
}
