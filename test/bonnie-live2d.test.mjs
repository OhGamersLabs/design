import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import manifest from '../docs/.vitepress/data/bonnie-live2d.json' with { type: 'json' }
import { checkPlayer, checkPlayerPages } from '../tools/check-bonnie-live2d.mjs'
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

test('only Bonnie links to the chapter and only its cover is embedded before playback', () => {
  const { characters } = loadCharacters()
  for (const [id, character] of Object.entries(characters)) {
    assert.equal(character.home.chapters.some(chapter => chapter.id === 'live2d'), id === 'bonnie', id)
  }
  const scene = { ids: new Set(['live2d']), links: new Set(['#live2d']), images: new Set(['/site/live2d/bonnie/poster.jpg']), text: '56 层交互审阅稿' }
  const pages = new Map([['/characters/bonnie/', scene]])
  checkPlayerPages(pages)
  pages.set('/history/character-studies', scene)
  assert.throws(() => checkPlayerPages(pages), /unexpected asset/)
  pages.delete('/history/character-studies')
  scene.images.add('/site/live2d/bonnie/' + manifest.textures[0].file)
  assert.throws(() => checkPlayerPages(pages), /unexpected asset/)
  scene.links.clear()
  assert.throws(() => checkPlayerPages(pages), /missing entry/)
})
