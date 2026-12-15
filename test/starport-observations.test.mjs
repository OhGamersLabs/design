import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { transformWithEsbuild } from 'vite'
import * as vue from 'vue'
import { compileScript, parse } from 'vue/compiler-sfc'
import * as renderer from 'vue/server-renderer'
import { loadWorld } from '../docs/.vitepress/world.mjs'
import * as charts from '../docs/.vitepress/theme/components/starport/observations.mjs'
import { bindImports } from './helpers/character-context.mjs'

const { observations, domainPlate, systemAnchor, systemForHash } = charts
const world = loadWorld()
const source = world.assets[domainPlate].web

test('two observation windows refer to existing L1 artwork and distinct systems', () => {
  const overview = world.starport.macroPlates.find(plate => plate.id === domainPlate)
  assert.deepEqual([source.width, source.height], [1536, 1024])
  assert.deepEqual(observations.map(s => [s.code, s.name, s.lightYears]), [
    ['03', '锈骨舰墓', 12], ['05', '冰封废星', 15],
  ])
  for (const system of observations) {
    assert.ok(overview.detail.includes(system.code + ' ' + system.name))
    assert.equal(systemForHash('#starport-system-' + system.code), system)
    const [x, y, w, h] = system.crop
    assert.equal(w / h, source.width / source.height)
    assert.ok(x >= 0 && y >= 0 && x + w <= source.width && y + h <= source.height)
    for (const { source: [u, v], point: [a, b] } of system.features) {
      assert.ok(u - 16 >= x && u + 16 <= x + w && v - 16 >= y && v + 16 <= y + h)
      assert.ok(a > 0 && a < 760 && b > 0 && b < 460)
    }
  }
  for (const hash of ['', '#' + charts.chartAnchor, '#starport-system-3', '#starport-system-04', '#starport-macro']) {
    assert.equal(systemForHash(hash), undefined)
  }
})

test('server rendering exposes both share targets and preserves the original gallery', async () => {
  const url = new URL('../docs/.vitepress/theme/components/starport/WorldObservations.vue', import.meta.url)
  const { descriptor, errors } = parse(readFileSync(url, 'utf8'), { filename: url.pathname })
  assert.deepEqual(errors, [])
  const script = compileScript(descriptor, {
    id: 'observation-test', genDefaultAs: '__component', inlineTemplate: true, templateOptions: { ssr: true },
  })
  const { code } = await transformWithEsbuild(script.content, url.pathname + '.ts', { loader: 'ts' })
  const modules = {
    vue, 'vue/server-renderer': renderer, vitepress: { withBase: path => '/artbook' + path },
    './observations.mjs': charts, './graveyard.svg': { default: 'graveyard.svg' }, './ice-world.svg': { default: 'ice-world.svg' },
  }
  const component = new Function('modules', bindImports(code, modules) + '\nreturn __component')(modules)
  const html = await renderer.renderToString(vue.createSSRApp(component, { source }))
  for (const system of observations) {
    const anchor = systemAnchor(system)
    assert.ok(html.includes('id="' + anchor + '"') && html.includes('href="#' + anchor + '"'))
    assert.ok(html.includes(system.name))
  }
  assert.ok(html.includes('/artbook' + source.path))
  assert.doesNotMatch(html, /data-lightbox-group|<dialog[^>]*\sopen/)
})
