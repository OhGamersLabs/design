import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createMarkdownRenderer } from 'vitepress'
import { createSearchRender } from '../docs/.vitepress/search-render.mjs'
import { loadWorld } from '../docs/.vitepress/world.mjs'

const read = path => readFileSync('docs/' + path, 'utf8')
const world = loadWorld()

test('the existing automaton bookmark and both character cards identify Mirathelon', () => {
  const race = world.racesById.automaton
  assert.equal(race.name, '弥拉瑟隆族')
  assert.equal(race.enName, 'Mirathelon')
  for (const id of ['kyuzo', 'rook']) {
    const character = world.characters[id]
    assert.equal(character.raceId, race.id)
    assert.ok(race.members.includes(id))
    assert.ok(character.raceLabel.startsWith(race.name))
    const { facts } = JSON.parse(read('.vitepress/data/' + id + '/home.json'))
    assert.ok(facts.some(fact => fact.note === character.raceLabel))
    assert.ok(read('characters/' + id + '/index.md').includes('/world/races#automaton">' + character.raceLabel + '</a>'))
  }
})

test('the chronicle is searchable by chapter, with matching previous and next pages', async () => {
  const path = 'world/mirathelon.md'
  const md = await createMarkdownRenderer(process.cwd())
  const env = { relativePath: path }
  const html = createSearchRender()(read(path), env, md)
  const anchors = [...html.matchAll(/<h[23] id="([^"]+)"/g)].map(match => match[1])
  assert.equal(anchors.length, new Set(anchors).size)
  for (const id of [
    'one-body', 'one-thought', 'staying-behind', 'one-message', 'nearby', 'kinship', 'echoes',
    'memory', 'death', 'memory-and-thought', 'the-catch', 'mimicry', 'porcelain', 'later-voyagers',
  ]) {
    assert.ok(anchors.includes(id), id)
  }
  for (const [, link] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(anchors.includes(link), link)
  }
  for (const id of ['mimicry', 'porcelain', 'later-voyagers']) {
    const heading = html.match(new RegExp('<h3 id="' + id + '"[^>]*>(.*?)</h3>'))
    assert.match(heading[1], /已定方向/, id)
  }
  const index = world.readingOrder.findIndex(page => page.path === '/world/mirathelon')
  assert.ok(index > 0)
  assert.equal(env.frontmatter.prev.link, world.readingOrder[index - 1].path)
  assert.equal(env.frontmatter.next.link, world.readingOrder[index + 1].path)
})
