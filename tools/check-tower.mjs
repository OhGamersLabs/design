import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createBook } from '../docs/public/atlas/white-tower/detail/model.js'
import { audit } from '../docs/public/atlas/white-tower/detail/audit.js'
import { tabs } from '../docs/public/atlas/white-tower/detail/plates.js'
import { fitting } from '../docs/public/atlas/white-tower/detail/fittings.js'

const root = new URL('../docs/public/atlas/white-tower/', import.meta.url)
const load = (name) => JSON.parse(readFileSync(new URL(name, root), 'utf8'))
export const loadBook = () => createBook(load('atlas.json'), load('detail/survey.json'))

const previews = [
  ['B000', 'shop', 1],
  ['B018', 'faces', 0],
  ['B018', 'door', 1],
  ['B012', 'door', 1],
  ['B000', 'use', 1],
  ['tower', 'tower', 2],
  ['carA', 'car', 0],
  ['yard', 'yard', 0],
  ['H182', 'use', 1],
  ['B169', 'grade', 0],
  ['rose', 'rose', 2],
  ['H132', 'bank', 2],
]

export function previewFiles(book) {
  return previews.map(([key, id, phase]) => {
    const m = book.byId[key],
      plate = tabs(m).find((t) => t.id === id)
    return [
      new URL(
        '../../characters/world/white-tower/wt-detail-' + key.toLowerCase() + '-' + id + '-latest.svg',
        root,
      ),
      plate.draw(m, book, phase) + '\n',
    ]
  })
}

export function verify(book, write = false) {
  const report = audit(book)
  if (report.failed.length) throw Error(JSON.stringify(report.failed.slice(0, 10), null, 2))
  let renders = 0
  for (const m of book.all) {
    const plates = tabs(m)
    if (!['L6', 'L7'].every((level) => plates.some((t) => t.level === level)))
      throw Error(m.key + ' 缺页')
    const part = fitting(m)
    if (part.pin >= part.D || part.D * 2 >= part.L || part.depth <= 0)
      throw Error(m.key + ' 原寸零件越界')
    for (const tab of plates) {
      if (tab.reference) continue
      for (const step of tab.states ? [0, 1, 2] : [0]) {
        const svg = tab.draw(m, book, step)
        if (
          !svg.includes('viewBox="0 0 1680 1188"') ||
          /NaN|undefined|Infinity|(?:width|height|r)="-|<script|<foreignObject|\son\w+=|\shref=|javascript:|@import|file:\/\/|\/Users\//i.test(
            svg,
          )
        ) {
          throw Error(m.key + ' ' + tab.id + ' ' + step + ' 图纸无效')
        }
        renders++
      }
    }
  }
  for (const [file, xml] of previewFiles(book)) {
    if (write) writeFileSync(file, xml)
    else if (readFileSync(file, 'utf8') !== xml)
      throw Error(fileURLToPath(file) + ' 预览与图册不一致，运行 npm run tower:examples')
  }
  return { lots: book.lots.length, drawingsWithStates: renders, checks: report.passed }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('White Tower L6–L7', verify(loadBook(), process.argv.includes('--examples')))
}
