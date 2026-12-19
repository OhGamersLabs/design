import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import manifest from '../docs/.vitepress/data/bonnie-live2d.json' with { type: 'json' }
import { checkPlayer, checkPlayerPages } from '../tools/check-bonnie-live2d.mjs'
import { renderedPage } from '../tools/check-editions.mjs'
import { loadCharacters } from '../docs/.vitepress/characters.mjs'

const directory = fileURLToPath(new URL('../docs/public/site/live2d/bonnie/', import.meta.url))
const renderer = fileURLToPath(new URL('../docs/.vitepress/theme/bonnie/rig.generated.mjs', import.meta.url))
const check = (data, path = directory) => checkPlayer(data, path, renderer)

test('Bonnie playback accepts only the matching renderer, lossless textures in draw order and poster', () => {
  check(manifest)
  const copies = () => structuredClone(manifest)
  for (const change of [
    m => m.textures.pop(),
    m => { m.textures[0] = m.textures[1] },
    m => { m.textures[3].file = '../outside.webp' },
    m => { m.textures[1].width++ },
    m => m.textures.reverse(),
    m => { m.rigSha256 = m.posterSha256 },
    m => { m.posterSha256 = m.rigSha256 },
    m => { m.bytes++ },
  ]) {
    const data = copies()
    change(data)
    assert.throws(() => check(data), /Bonnie Live2D/)
  }
})

test('unlisted files, missing content and links to source files fail the playback check', t => {
  const dir = mkdtempSync(join(tmpdir(), 'bonnie-site-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  assert.throws(() => check(manifest, dir), /missing playback/)
  symlinkSync(join(directory, manifest.poster), join(dir, manifest.poster))
  assert.throws(() => check(manifest, dir), /unexpected file: poster.jpg/)
  unlinkSync(join(dir, manifest.poster))
  writeFileSync(join(dir, 'artwork.psd'), '')
  assert.throws(() => check(manifest, dir), /unexpected file: artwork.psd/)
})

test('every profile starts with a design chapter and Bonnie opens on current orthographic views', () => {
  const { characters } = loadCharacters()
  for (const [id, character] of Object.entries(characters)) {
    assert.deepEqual(character.home.chapters[0], { id: 'design', label: '设计档案' }, id)
    assert.ok(!character.home.chapters.some(chapter => chapter.id === 'live2d'), id)
  }
  assert.deepEqual(characters.bonnie.home.tabs[0].assets, ['daggers-front-latest', 'daggers-side-latest', 'daggers-back-latest'])
})

test('the sky animation and the archived player cannot replace or leak into one another', () => {
  const svg = '/characters/bonnie/cloud-breeze-latest.svg'
  const path = '/characters/bonnie/'
  const archive = '/history/bonnie-pillar'
  const poster = '/site/live2d/bonnie/poster.jpg'
  const banner = '<header data-subject="bonnie"><iframe src="' + svg + '"></iframe></header>'
  const gallery = '<section id="design"></section>'
  const profile = markup => renderedPage('<h2 id="live2d">云上来风</h2>' + markup +
    '<a href="' + svg + '">全屏</a><a href="' + archive + '">往期</a>')
  const sky = profile(banner + gallery)
  const scene = { links: new Set([path + '#live2d']), images: new Set([poster]), text: '56 层交互审阅稿', noindex: true }
  const pages = new Map([[path, sky], [archive, scene]])
  checkPlayerPages(pages, fileURLToPath(new URL('../docs/public/', import.meta.url)))
  for (const change of [
    copy => copy.set(path, profile(gallery + banner)),
    copy => copy.set(path, profile('<img src="' + svg + '">' + gallery)),
    copy => copy.get(path).images.clear(),
    copy => copy.get(path).links.delete(archive),
    copy => copy.get(path).images.add(poster + '?v=1'),
    copy => copy.get(path).links.add('/site/live2d/bonnie/' + manifest.textures[0].file),
    copy => { copy.get(path).text += '倚柱远眺' },
    copy => copy.get(archive).images.add(svg),
    copy => copy.get(archive).links.clear(),
    copy => { copy.get(archive).noindex = false },
    copy => copy.set('/history/character-studies', scene),
    copy => copy.set('/characters/cruz/', sky),
  ]) {
    const copy = structuredClone(pages)
    change(copy)
    assert.throws(() => checkPlayerPages(copy), /Bonnie Live2D/)
  }
})
