import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import review from '../docs/.vitepress/data/story/student-half-price.json' with { type: 'json' }
import film from '../docs/.vitepress/data/bonnie-pv.json' with { type: 'json' }
import student from '../docs/.vitepress/data/student.data.mjs'
import { editionById, editions, findEditions, previousEdition } from '../docs/.vitepress/editions.mjs'
import { editionAssets } from '../docs/.vitepress/edition-assets.mjs'
import { restoreDiscPanel } from '../docs/.vitepress/theme/components/restore-disc-panel.mjs'
import { loadCharacters } from '../docs/.vitepress/characters.mjs'
import { loadStory, pageCountLabel } from '../docs/.vitepress/story.mjs'
import current from '../docs/.vitepress/data/world.data.mjs'
import archive from '../docs/.vitepress/data/disc.data.mjs'
import streets from '../docs/.vitepress/data/white-tower-streets.data.mjs'
import { attachmentHash, checkCharacterPages, checkFilm, checkPages, checkReview, checkStudies, reviewFiles, fingerprint, pinAssets, renderedPage, validateHighlights, validateRegistry, validateSearch } from '../tools/check-editions.mjs'

test('only Bonnie gets the film and neither full poster nor video loads on entry', () => {
  const markup = `<div id="pv">${film.title}<img src="/site/films/bonnie/ticket.webp"></div>`
  const pages = new Map([['/characters/bonnie/', renderedPage(markup)]])
  const check = (data = film) => checkFilm(data, 'docs/public/site/films/bonnie', pages)
  check()
  assert.throws(() => check({ ...film, chapters: film.chapters.toReversed() }), /chapters/)
  assert.throws(() => check({ ...film, assets: {} }), /asset changed/)
  assert.throws(() => check({ ...film, copies: {} }), /resolutions/)
  for (const element of ['<video poster="/site/films/bonnie/cover.webp"></video>',
    `<video src="/media/bonnie/${film.copies['1080p'].file}"></video>`]) {
    pages.set('/characters/bonnie/', renderedPage(markup + element))
    assert.throws(() => check(), /before opening/)
  }
  pages.set('/characters/bonnie/', renderedPage(markup))
  pages.set('/history/bonnie-pillar', renderedPage(markup))
  assert.throws(() => check(), /placement/)
})

const link = (path, hash, search) => previousEdition('/world/starport', '#' + hash, search) === '/history/' + path + (search ?? '') + '#' + hash

test('bookmarks reach independent readers, without intercepting today’s plans or outside locations', () => {
  for (const hash of ['zone-01', 'starport-kit-matrices', 'street-U08', 'lane-U09-1-travel', 'garden-L08', 'transit-west', 'starport-sky']) {
    assert.ok(link('disc', hash), hash)
  }
  for (const hash of ['disc-plan', 'starport-crossing', 'trail-west', 'wt-plan-upper']) assert.ok(link('relief', hash, '?trail=west&way=1'))
  assert.equal(previousEdition('/world/starport', '', '?trail=west&way=1'), '/history/relief?trail=west&way=1#starport-trails')
  assert.equal(previousEdition('/story/ep01', '#story-act-act2'), '/history/first-issue#story-act-act2')
  assert.equal(previousEdition('/world/', '#relic-dimensions'), '/history/mechanics#relic-dimensions')
  for (const hash of ['#starport-plan', '#starport-streets', '#wt-plate-21', '#starport-macro', '#//example.org']) {
    assert.equal(previousEdition('/world/starport', hash), null, hash)
  }
  assert.equal(previousEdition('/history/disc', '#zone-01'), null)
  assert.equal(previousEdition('/characters/darrow/', '#lane-U09'), null)
})

test('disc bookmarks align after native reload restoration and ignore stale panels', () => {
  const frames = []
  const view = Object.assign(new EventTarget(), {
    location: { hash: '#transit-local3-U09' },
    performance: { getEntriesByType: () => [{ type: 'reload' }] },
    requestAnimationFrame: fn => frames.push(fn),
  })
  const doc = { defaultView: view, readyState: 'interactive' }
  const positions = []
  const panel = { ownerDocument: doc, isConnected: true, scrollIntoView: opts => positions.push(opts.block) }
  restoreDiscPanel(panel)
  assert.equal(frames.length, 0)
  doc.readyState = 'complete'
  view.dispatchEvent(new Event('pageshow'))
  view.dispatchEvent(new Event('pageshow'))
  assert.equal(frames.length, 1)
  frames.shift()()
  assert.deepEqual(positions, ['start'])

  restoreDiscPanel(panel)
  view.location.hash = '#lane-U09-1-travel'
  frames.shift()()
  restoreDiscPanel(panel)
  panel.isConnected = false
  frames.shift()()
  assert.deepEqual(positions, ['start'])
})

test('all declared readers are excluded from search and marked for crawlers', () => {
  for (const path of ['history/index', 'story/ep01', ...editions.map(e => 'history/' + e.id)]) {
    const md = readFileSync(new URL('../docs/' + path + '.md', import.meta.url), 'utf8')
    if (path.startsWith('history/')) assert.match(md, /^layout: HistoryPage$/m)
    assert.match(md, /^search: false$/m)
    assert.match(md, /content: noindex, follow/)
    assert.match(md, /^releaseReady: false$/m)
  }
})

test('the mountain atlas never ships the old disc survey, and every lazy street view resolves in its own edition', () => {
  const world = current.load()
  const disc = archive.load()
  assert.equal(world.starport.discArchive, undefined)
  const owners = editionAssets()
  for (const id in world.assets) assert.ok(!owners.has('world/' + id), id)
  assert.ok(world.assets['wt-space-zero-gate-activation-latest'])
  assert.ok(world.assets['wt-prop-mother-core-bracelets-latest'])
  const atlas = streets.load().streetAtlas
  for (const entry of [...atlas.center, ...atlas.streets]) {
    assert.ok(disc.assets[entry.plate], entry.plate)
    assert.ok(!world.assets[entry.plate])
  }
})

test('the pin command is additive, and changing either public art or originals fails verification', () => {
  const key = 'world/test-latest'
  const asset = { web: { sha256: 'web' }, original: { sha256: 'original' } }
  const assets = new Map([[key, asset]])
  const pins = pinAssets({}, assets, 'disc', [key])
  const records = [editionById.disc]
  assert.equal(pins.disc[key], fingerprint(asset))
  assert.equal(validateRegistry(records, pins, assets).get(key), 'disc')
  assert.throws(() => pinAssets(pins, assets, 'disc', [key]), /Already archived/)
  assert.throws(() => pinAssets(pins, assets, 'relief', [key]), /Already archived/)
  assert.throws(() => pinAssets(pins, assets, 'disc', ['missing']), /No such catalog/)
  assert.throws(() => validateRegistry(records, pins, new Map()), /Missing archive/)
  for (const field of ['web', 'original']) {
    const replacement = new Map([[key, { ...asset, [field]: { sha256: 'replacement' } }]])
    assert.throws(() => validateRegistry(records, pins, replacement), /changed in place/)
  }
})

test('ownership, bookmark prefixes and current URLs cannot be ambiguous', () => {
  const a = editionById.disc
  const b = editionById.relief
  const validate = list => validateRegistry(list, {}, new Map())
  assert.throws(() => editionAssets({ a: { one: 'aa' }, b: { one: 'aa' } }), /Two editions/)
  assert.throws(() => validate([a, a]), /Duplicate/)
  assert.throws(() => validate([{ ...a, archivedOn: '2026-02-30' }]), /Invalid archive date/)
  assert.throws(() => validate([a, { ...b, anchors: ['zone-02'] }]), /Ambiguous/)
  for (const current of ['/history/disc', '//example.org/', 'https://example.org/']) {
    assert.throws(() => validate([{ ...a, current }]), /Invalid current/)
  }
  assert.throws(() => validate([{ ...a, current: '/story/ep01' }, editionById['first-issue']]), /former route/)
})

test('a thumbnail, a hidden image and a link to an original each count as a leak into the current edition', () => {
  const a = { ...editionById.disc, cover: '/site/thumbs/world/test-latest.webp' }
  const owners = new Map([['world/test-latest', 'disc']])
  const pages = new Map([
    ['/history/', renderedPage('<meta name="robots" content="noindex"><a href="/history/disc"><img src="' + a.cover + '"></a>')],
    ['/history/disc', renderedPage('<meta name="robots" content="noindex"><a href="/world/starport">山城</a><img src="/characters/world/test-latest.webp">')],
    ['/world/starport', renderedPage('<h1>白塔山城</h1>')],
  ])
  checkPages(pages, owners, [a])
  for (const sample of [
    '<img src="/site/thumbs/world/test-latest.webp">',
    '<img hidden src="/characters/world/test-latest.webp?size=2">',
    '<a href="/media/world/test-latest.png">原图</a>',
    '<img srcset="/characters/world/test-latest.webp 2x">',
    '<img src="/characters/world/wt-survey-lower-latest.svg">',
    '<a href="/world/starport#lane-U01">原街道</a>',
  ]) {
    pages.set('/world/starport', renderedPage(sample))
    assert.throws(() => checkPages(pages, owners, [a]), /Archive image|previous location/, sample)
  }
})

test('reader pagination derives from physical pages and catches gaps and overlapping spreads', () => {
  const ep = loadStory().episodesById.ep01
  assert.equal(ep.path, '/history/first-issue')
  assert.equal(ep.pages.length, 39)
  assert.equal(ep.pageCountLabel, '42 页全彩（36 单页 + 3 组双页跨页）')
  const pages = [{ index: 1, spread: true, pageLabel: 'P01–02' }, { index: 2, spread: false, pageLabel: 'P03' }]
  assert.match(pageCountLabel(pages), /^3 页/)
  assert.throws(() => pageCountLabel(pages.slice(1)), /misnumbered/)
  assert.throws(() => pageCountLabel([pages[0], { ...pages[1], pageLabel: 'P02' }]), /misnumbered/)
})

test('current hero and recent additions agree and do not reinstate the withdrawn white standing card', () => {
  const bonnie = loadCharacters().characters.bonnie
  const owners = editionAssets()
  validateHighlights(bonnie, owners)
  assert.equal(bonnie.home.tabs[0].key, 'three')
  assert.doesNotMatch(JSON.stringify(bonnie.home), /daggers-standing-card-latest|sun05-|structure20-/)
  assert.throws(() => validateHighlights({ ...bonnie, home: { ...bonnie.home, updated: '2026-01-01' } }, owners), /Stale/)
  bonnie.home.highlights[0].asset = 'sun05-scene-latest'
  assert.throws(() => validateHighlights(bonnie, owners), /archived character/)
})

test('the character archive excludes previous cards, studies and composites without dropping story ages', () => {
  const site = loadCharacters()
  const owners = editionAssets()
  for (const [id, current] of Object.entries({
    darrow: 'duo-front', cruz: 'back-rig-front', gunnar: 'rifle-front', 'soren-vane': 'magistrate-coat-front', bonnie: 'daggers-front',
  })) {
    const c = site.characters[id]
    assert.equal(c.home.tabs[0].assets[0], current + '-latest')
    assert.equal(c.portrait, current + '-latest')
    validateHighlights(c, owners)
    c.layers.items[0].front = id === 'bonnie' ? 'daggers-standing-card-latest' : 'character-card-latest'
    assert.throws(() => validateHighlights(c, owners), /archived character/)
  }
  for (const key of ['darrow/breakdown-sheet', 'darrow/female-breakdown-sheet', 'darrow/expressions-sheet',
    'cruz/breakdown-sheet', 'gunnar/breakdown-sheet', 'wylin/breakdown-sheet', 'dorji/breakdown-sheet',
    'dorji/vanguard-breakdown-sheet', 'miu/breakdown-sheet', 'miu/catgirl-breakdown-sheet',
    'darrow/female-expressions-sheet', 'soren-vane/breakdown-sheet', 'bonnie/expressions-sheet',
    'bonnie/daggers-armed-expressions', 'bonnie/goggles-over-eyes', 'cruz/anchor-card', 'gunnar/anchor-card']) {
    assert.equal(owners.get(key + '-latest'), 'character-studies')
  }
  for (const key of ['darrow/child-roy-card', 'darrow/child-roya-card', 'soren-vane/young-soren-card',
    'miu/chibi-card', 'dorji/chibi-card', 'rook/purge-tristate', 'bonnie/daggers-dual-wield',
    'cruz/expressions-sheet', 'wylin/expressions-sheet', 'miu/catgirl-expressions-sheet',
    'dorji/vanguard-expressions-sheet', 'kyuzo/breakdown-sheet', 'rook/breakdown-sheet']) {
    assert.equal(owners.has(key + '-latest'), false)
  }
})

test('a layer needs its own images and original links, even if the home page shows them', () => {
  const id = 'darrow'
  const image = 'goggles-front-latest'
  const asset = loadCharacters().characters[id].assets[image]
  const home = '/characters/darrow/'
  const path = home + 'goggles'
  const c = { id, assets: { [image]: asset }, readingOrder: [{ path: home }, { path }],
    layers: { items: [{ path, front: image, side: image, back: image }] } }
  const thumb = '<img src="' + asset.thumb.path + '">'
  const link = '<a href="' + asset.original.path + '">原图</a>'
  const pages = new Map([[home, renderedPage(thumb + link)], [path, renderedPage(thumb + link)]])
  checkCharacterPages(c, pages, new Map())
  for (const fragment of [thumb, link, '']) {
    pages.set(path, renderedPage(fragment))
    assert.throws(() => checkCharacterPages(c, pages, new Map()), /Missing layer view/)
  }
  c.layers = null
  assert.throws(() => checkCharacterPages(c, pages, new Map([['darrow/' + image, 'character-studies']])), /Missing drawing/)
})

test('each superseded illustration needs a pin, a reason and a working link into its own character', () => {
  const home = '/characters/bonnie/'
  const route = '/history/character-studies'
  const pages = new Map([[home, renderedPage('<a href="' + route + '#bonnie">档案</a><h2 id="expressions">表情</h2>')],
    [route, renderedPage('<h2 id="bonnie">邦妮</h2><a href="' + home + '">返回</a><a href="' + home + '#expressions">表情</a>')]])
  const item = { title: '三格', note: '见八板', current: home + '#expressions', link: '分板', assets: ['expressions-sheet-latest'] }
  const owners = new Map([['bonnie/expressions-sheet-latest', 'character-studies']])
  const check = (...entries) => checkStudies(pages, owners, { bonnie: entries })
  check(item)
  assert.throws(() => check(item, item), /repeated/)
  assert.throws(() => check({ ...item, note: '' }), /Invalid replacement/)
  assert.throws(() => check({ ...item, current: home + '#absent' }), /Invalid replacement/)
  assert.throws(() => check({ ...item, assets: ['daggers-front-latest'] }), /Unpinned/)
  owners.set('/catalog/bonnie/sample.json', 'character-studies')
  assert.throws(() => check(item), /Missing character study attachment/)
  pages.get(route).links.add('/catalog/bonnie/sample.json')
  check(item)
  owners.set('bonnie/extra-latest', 'character-studies')
  assert.throws(() => check(item), /Missing replacement/)
})

test('every search result must reach a current, existing section', () => {
  const pages = new Map([['/world/starport', renderedPage('<h2 id="starport-plan">山城</h2>')]])
  validateSearch(['/world/starport#starport-plan'], pages)
  for (const link of ['/history/', '/history/first-issue', '/story/ep01', '/world/starport#zone-01']) {
    assert.throws(() => validateSearch([link], pages), /Archived search/)
  }
  assert.throws(() => validateSearch(['/world/starport#absent'], pages), /Unreachable/)
})

test('the review edition keeps the complete 60-page sequence and the last spread', () => {
  const book = student.load()
  assert.equal(editionById['first-issue'].current, '/story/student-half-price')
  assert.equal(book.status, '最新审阅稿')
  assert.equal(book.panels, 201)
  assert.equal(book.pages.length, 59)
  assert.equal(book.pageCount, 60)
  assert.equal(book.pages.at(-1).label, '59–60')
  assert.deepEqual(book.scenes.map(scene => scene.at), [1, 9, 18, 22, 35, 42, 49, 54])
  const paths = reviewFiles(review)
  assert.deepEqual([...paths.keys()], book.pages.flatMap(p => [p.image, p.thumb].map(s => s.split('/student-half-price/')[1])))
  assert.throws(() => reviewFiles({ ...review, pages: review.pages.slice(1) }), /Invalid reading order/)
  assert.throws(() => reviewFiles({ ...review, scenes: [...review.scenes, { ...review.scenes[0], at: 60 }] }), /Invalid scene break/)
})

test('non-SSR review assets must be present, unchanged, and limited to declared files', t => {
  const folder = mkdtempSync(join(tmpdir(), 'reading-files-'))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  const book = { pages: review.pages.slice(0, 1), scenes: review.scenes.slice(0, 1) }
  const root = new URL('../docs/public/books/student-half-price/', import.meta.url)
  mkdirSync(join(folder, 'thumbs'))
  writeFileSync(join(folder, '01.jpg'), readFileSync(new URL('01.jpg', root)))
  assert.throws(() => checkReview(book, folder), /Missing reading files/)
  const thumb = join(folder, 'thumbs/01.jpg')
  writeFileSync(thumb, 'changed')
  assert.throws(() => checkReview(book, folder), /Review image changed/)
  writeFileSync(thumb, readFileSync(new URL('thumbs/01.jpg', root)))
  checkReview(book, folder)
  writeFileSync(join(folder, 'draft.txt'), 'unexpected')
  assert.throws(() => checkReview(book, folder), /Unexpected reading file/)
})

test('archive-only lookup supports old names, former paths and combined filters', () => {
  const ids = (terms, section = '全部') => findEditions(section, terms).map(entry => entry.id)
  assert.deepEqual(ids(' ０.００ 的游戏币 '), ['first-issue'])
  assert.deepEqual(ids('游戏币', '白塔'), [])
  assert.deepEqual(ids('/story/EP01'), ['first-issue'])
  assert.deepEqual(ids('34 页 初刊'), ['first-issue'])
  assert.deepEqual(ids('下三区 花木'), ['disc'])
  assert.deepEqual(ids('地势 步道'), ['relief'])
  assert.deepEqual(ids('邦妮 双匕首'), ['origins'])
  assert.deepEqual(ids('角色卡 达罗', '美术'), ['character-studies'])
  assert.deepEqual(ids('废稿 邦妮'), ['character-studies'])
  assert.deepEqual(ids('邦妮 标尺'), ['character-studies'])
  assert.deepEqual(ids('邦妮 Live2D', '美术'), ['bonnie-pillar'])
  assert.deepEqual(ids('倚柱远眺'), ['bonnie-pillar'])
  assert.equal(editionById['bonnie-pillar'].current, '/characters/bonnie/#live2d')
  assert.equal(previousEdition('/characters/bonnie/', '#live2d'), null)
  assert.deepEqual(ids(''), editions.map(entry => entry.id))
})

test('cast plates explain geographic labels on the source art without treating them as addresses', () => {
  const data = current.load()
  const notes = data.storyCast.standardCards.filter(npc => npc.plateNote)
  assert.equal(notes.length, 3)
  for (const npc of notes) {
    assert.match(npc.plateNote, /早期分区/)
    assert.doesNotMatch(npc.image.name, /区|贝尔梅尔/)
  }
  assert.doesNotMatch(JSON.stringify(data.storyCast), /雷恩/)
})

test('public attachments are pinned by exact path and cannot be overwritten or moved to the current site', () => {
  const key = '/characters/darrow/coin-core-orthographic-ruler-latest.svg'
  const asset = { staticHash: attachmentHash('docs/public', key) }
  const assets = new Map([[key, asset]])
  const pins = pinAssets({}, assets, 'mechanics', [key])
  assert.equal(editionAssets(pins).get(key), 'mechanics')
  assert.throws(() => validateRegistry([editionById.mechanics], pins, new Map([[key, { staticHash: 'other' }]])), /changed in place/)
  for (const path of ['/etc/passwd', '/catalog/../etc.json', '/media/character/original.png', '//host/path/file.md']) {
    assert.throws(() => attachmentHash('docs/public', path), /Invalid archive attachment/)
  }
  assert.throws(() => attachmentHash('docs/public', '/catalog/world/missing.md'), /Missing archive attachment/)
  const pages = new Map([
    ['/history/', renderedPage('<meta name="robots" content="noindex">')],
    ['/world/', renderedPage('<a href="' + key + '">图</a>')],
  ])
  assert.throws(() => checkPages(pages, editionAssets(pins), []), /Archive image or resource/)
})
