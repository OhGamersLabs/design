import test from 'node:test'
import assert from 'node:assert/strict'
import { createMarkdownRenderer } from 'vitepress'
import { createSearchRender } from '../docs/.vitepress/search-render.mjs'
const md = await createMarkdownRenderer(process.cwd())
const render = createSearchRender()
test('search excludes redirect stubs after parsing real frontmatter', () => {
  for (const name of ['face', 'archive', 'downloads']) {
    const env = { relativePath: `characters/bunny/${name}.md` }
    assert.equal(render('---\nsearch: false\n---\n# 旧入口\n不应索引', env, md), '')
    assert.equal(env.frontmatter.search, false)
  }
})
test('current page content remains searchable', () => {
  assert.ok(render('# 身体\n\n比例', { relativePath: 'characters/bunny/body-base.md' }, md).includes('比例'))
})
test('search omits archive links and even an archive page with a missing search flag', () => {
  assert.equal(render('# Early study', { relativePath: 'history/draft.md' }, md), '')
  const html = render('## 双持\n\n[林间前冲](/history/origins#action)', { relativePath: 'characters/bonnie/index.md' }, md)
  assert.doesNotMatch(html, /林间前冲/)
  assert.match(html, /双持/)
})
test('Vue-only cast and race cards expose their current names and real search anchors', () => {
  assert.match(render('', { relativePath: 'world/cast.md' }, md), /id="lorn-vele".*洛恩/)
  assert.match(render('', { relativePath: 'world/races.md' }, md), /id="nano-kin".*星兽族/)
})
test('the review comic has its own indexed heading and status', () => {
  const html = render('', { relativePath: 'story/student-half-price.md' }, md)
  assert.match(html, /id="reader".*学生半价/)
  assert.match(html, /最新审阅稿/)
})
