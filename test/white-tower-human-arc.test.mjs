import assert from 'node:assert/strict'
import { chapters } from '../docs/.vitepress/data/human-arc.mjs'
import test from 'node:test'
import { loadWorld } from '../docs/.vitepress/world.mjs'
import { loadBook } from '../tools/check-tower.mjs'

const world = loadWorld()
const { darrow, bonnie, cruz, gunnar, dorji } = world.characters
const cast = (id) => world.storyCast.standardCards.find(c => c.id === id)
const book = loadBook()
const lot = (key) => book.lots.find(m => m.key === key)
const range = id => chapters.find(chapter => chapter.id === id).range

// StoryPage and CharacterLore display the same pactScene. Use the independent
// character histories, world rules and atlas when checking the encounter.
test('首次隔街相遇，后两次分别借助轨道中继和舰桥双槽', () => {
  assert.deepEqual(chapters.map(c => c.id), ['bonnie', 'cruz', 'gunnar'])
  const rule = world.coinPact.axioms.find(a => a.code === '铁律 03')
  assert.match(rule.body, /几条街.*轨道中继.*三号船坞.*双槽.*四十光年/)
  for (const text of [darrow.pactScene, bonnie.story.join(''), range('bonnie')]) {
    assert.match(text, /几条街/)
    assert.doesNotMatch(text, /数公里/)
  }
  assert.match(range('cruz'), /两千公里/)
  assert.match(range('gunnar'), /四十光年/)
  assert.match(cruz.pactScene, /轨道中继.*两千公里.*三号船坞/)
  assert.match(gunnar.pactScene, /双槽.*四十光年/)
})

test('归航号的历史与当前展场分开，起飞前后留有两种走法', () => {
  const ark = world.facts.find(f => f.term === '归航号')
  assert.match(ark.value, /悬街/)
  assert.match(ark.note, /四百年/)
  assert.doesNotMatch(ark.note, /展场.{0,8}四百年/)
  assert.match(world.echoesAndArk.cards[0].body, /绕行.*起飞.*轨道/)
  assert.match(cast('renn-darrow').persona.dailyHabits.find(h => h.detail.includes('小罗伊')).title, /悬街/)
  assert.match(gunnar.story.join(''), /封网.*舰桥.*冈纳.*击穿.*升空/)
  assert.match(cruz.story.join(''), /抢修辅助起飞回路/)
  assert.match(world.starport.groundBase.intro, /常规地面入轨.*质量投射轨/)
})

test('达罗家的小院和面摊仍是邻居，修船件与整船靠港各有去处', () => {
  const yard = cast('foster-mother')
  const guild = cast('guild-noodle-boss')
  assert.match(yard.story, /悬街/)
  assert.match(yard.story, /船件/)
  assert.match(yard.story, /回响镇/)
  assert.ok(guild.story.includes(lot('B000').title))
  assert.match(guild.faction, /小院对面/)
  assert.equal(lot('B000').event.worker, '面摊主')
  assert.equal(lot('H132').lot.block, '回响镇')
  assert.match(lot('H132').title, /渡口/)
})

test('人族生活在封闭母域，识得多族技术早于见到多吉本人', () => {
  assert.match(world.racesById.terran.homeland, /常住居民都是人族.*其他种族/)
  assert.match(cruz.story.join(''), /多族/)
  assert.match(gunnar.story[0], /从未见过门外智慧异族/)
  assert.match(dorji.story[0], /离开白塔后.*非人异族伙伴/)
  assert.doesNotMatch(dorji.pactScene, /宇宙只有人类/)
  assert.match(dorji.pactScene, /第四道空间波.*人类硬汉.*七头身/)
  assert.match(world.racesById['nano-kin'].physiology, /战躯.*休眠态/)
})

test('牧铃村归栏和松灯旧驿点灯沿用当地的岗位和时段', () => {
  for (const [key, worker, task, time] of [
    ['H199', '牧人', '归栏', '17:35'],
    ['H234', '守驿人', '点驿灯', '18:25'],
  ]) {
    const event = lot(key).event
    assert.deepEqual([event.worker, event.task, event.time], [worker, task, time])
  }
})
