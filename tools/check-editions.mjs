import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parse } from '@vue/compiler-dom'
import { editions, previousEdition } from '../docs/.vitepress/editions.mjs'
import { editionAssets } from '../docs/.vitepress/edition-assets.mjs'
import { loadCharacters } from '../docs/.vitepress/characters.mjs'
import studies from '../docs/.vitepress/data/character-studies.json' with { type: 'json' }
import { checkMeasurementDownloads } from './check-bonnie-measurements.mjs'
import { checkPlayer, checkPlayerPages } from './check-bonnie-live2d.mjs'
import { checkHead } from './head-assets.mjs'
import { filmFiles } from '../worker/film.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const pinFile = resolve(root, 'docs/.vitepress/data/edition-pins.json')
const dist = resolve(root, 'docs/.vitepress/dist')
const read = path => readFileSync(path, 'utf8')
const json = path => JSON.parse(read(path))
const ensure = (ok, message) => { if (!ok) throw new Error(message) }
const isArchive = path => path.startsWith('/history/')
const byPath = path => path.split('#')[0]
const routeOf = file => '/' + file.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')

export function attachmentHash(base, key) {
  ensure(/^\/(?:characters|catalog|books)\/(?:[a-z0-9-]+\/)+[a-z0-9-]+\.(?:png|svg|md|json|jpg|webp)$/.test(key),
    'Invalid archive attachment: ' + key)
  const path = resolve(base, key.slice(1))
  ensure(existsSync(path), 'Missing archive attachment: ' + key)
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

function catalog(keys, base) {
  const result = new Map()
  for (const collection of readdirSync(resolve(root, 'catalog'))) {
    const path = resolve(root, 'catalog', collection, 'manifest.json')
    if (!existsSync(path)) continue
    for (const asset of json(path).assets) result.set(collection + '/' + asset.id, asset)
  }
  // Blueprints and downloadable notes have a public path but no paired PNG in R2.
  for (const key of keys) {
    if (key.startsWith('/')) result.set(key, { staticHash: attachmentHash(base, key) })
  }
  return result
}

// Both files are part of the edition. The release checks verify the hashes against actual bytes.
export function fingerprint(asset) {
  if (asset.staticHash) return asset.staticHash
  return createHash('sha256').update(asset.web.sha256 + '\n' + asset.original.sha256).digest('hex')
}

export function pinAssets(pins, assets, id, keys) {
  ensure(editions.some(e => e.id === id) && keys.length, 'Usage: npm run archive:pin -- <edition> <collection/slug | /public-path> ...')
  const owners = editionAssets(pins)
  const added = { ...pins[id] }
  for (const key of keys) {
    ensure(assets.has(key), 'No such catalog image: ' + key)
    ensure(!owners.has(key) && !Object.hasOwn(added, key), 'Already archived: ' + key)
    added[key] = fingerprint(assets.get(key))
  }
  return { ...pins, [id]: Object.fromEntries(Object.entries(added).sort(([a], [b]) => a.localeCompare(b, 'en'))) }
}

export function validateRegistry(records, pins, assets) {
  const owners = editionAssets(pins)
  const ids = new Set()
  const previous = new Set()
  const bookmarks = []
  for (const item of records) {
    const { id, current, previousPath, source, cover } = item
    ensure(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) && id !== 'index' && !ids.has(id), 'Duplicate or invalid edition: ' + id)
    ids.add(id)
    const saved = new Date(item.archivedOn)
    ensure(Number.isFinite(+saved) && saved.toISOString().slice(0, 10) === item.archivedOn, 'Invalid archive date: ' + id)
    ensure([item.title, item.section, item.edition, item.summary, item.currentTitle].every(s => s?.trim()), 'Missing edition label: ' + id)
    ensure(/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*(?:#[\w-]+)?$/.test(current) && !isArchive(current), 'Invalid current route: ' + current)
    ensure(/^\/[a-zA-Z0-9/-]+\.(svg|webp|jpg)$/.test(cover) && !cover.startsWith('//'), 'Invalid archive cover: ' + cover)
    ensure(/^[0-9a-f]{40}\/docs\/[a-zA-Z0-9._/-]+$/.test(source) && !source.includes('..'), 'Missing immutable source: ' + id)
    if (previousPath) {
      ensure(/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?$/.test(previousPath) && !isArchive(previousPath) && !previous.has(previousPath), 'Invalid previous path: ' + previousPath)
      previous.add(previousPath)
    }
    for (const kind of ['anchors', 'prefixes']) {
      for (const value of item[kind] ?? []) {
        const path = byPath(current)
        const prefix = kind === 'prefixes'
        const overlaps = bookmarks.some(b => b.path === path &&
          (b.value === value || b.prefix && value.startsWith(b.value) || prefix && b.value.startsWith(value)))
        ensure(/^[\w-]+$/.test(value) && !overlaps, 'Ambiguous bookmark: ' + path + '#' + value)
        bookmarks.push({ path, value, prefix })
      }
    }
    for (const key of item.studies ?? []) ensure(owners.get(key) === id, 'Unpinned study: ' + key)
  }
  for (const id of Object.keys(pins)) ensure(ids.has(id), 'Unregistered archive: ' + id)
  for (const record of records) ensure(!previous.has(byPath(record.current)), 'Archive points to a former route: ' + record.current)
  for (const [key, id] of owners) {
    ensure(assets.has(key), 'Missing archive image: ' + key)
    ensure(fingerprint(assets.get(key)) === pins[id][key], 'Archived artwork changed in place: ' + key + '. Give new material a separate path.')
  }
  for (const key of assets.keys()) {
    if (key.startsWith('origins/')) ensure(owners.get(key) === 'origins', 'Original drawing needs an archive pin: ' + key)
  }
  return owners
}

const views = layer => [layer.front, layer.side, layer.back, ...Object.values(layer.tpose ?? {})]

export function validateHighlights(character, owners) {
  const { id, home } = character
  const dates = home.highlights.map(h => h.date)
  ensure(dates.length > 0 && dates[0] === home.updated && dates.every((date, i) => !i || date <= dates[i - 1]), 'Stale or unsorted highlights: ' + id)
  ensure(home.tabs.length && home.tabs.every(tab => tab.assets.length) &&
    new Set(home.tabs.map(tab => tab.key)).size === home.tabs.length, 'Missing or duplicate character tab: ' + id)
  const ids = [character.portrait, ...home.highlights.map(h => h.asset), ...home.tabs.flatMap(t => t.assets),
    ...(character.layers?.items ?? []).flatMap(views)]
  for (const image of ids) {
    const asset = character.assets[image]
    ensure(asset && !owners.has(asset.collection + '/' + image), 'Missing or archived character feature: ' + id + '/' + image)
  }
}

// A thumbnail on the front page does not establish that a drawing is still
// available in its own chapter. Check the artwork and its source link together.
const shows = (page, asset) => (page.images.has(asset.web.path) || page.images.has(asset.thumb.path))
  && page.links.has(asset.original.path)

export function checkCharacterPages(character, pages, owners) {
  const { id, assets, readingOrder, layers } = character
  const chapters = readingOrder.map(({ path }) => {
    ensure(pages.has(path), 'Missing character page: ' + path)
    return pages.get(path)
  })
  for (const layer of layers?.items ?? []) {
    for (const image of views(layer)) {
      ensure(shows(pages.get(layer.path), assets[image]), 'Missing layer view or original: ' + layer.path + '/' + image)
    }
  }
  for (const asset of Object.values(assets)) {
    const key = asset.collection + '/' + asset.id
    const owner = owners.get(key)
    const destinations = owner ? [pages.get('/history/' + owner)] : chapters
    ensure(destinations.some(page => page && shows(page, asset)), 'Missing drawing or original for ' + id + ': ' + key)
  }
}

export function checkStudies(pages, owners, groups = studies) {
  const path = '/history/character-studies'
  const archive = pages.get(path)
  const seen = new Set()
  for (const [id, entries] of Object.entries(groups)) {
    const home = '/characters/' + id + '/'
    ensure(entries.length && archive?.ids.has(id) && archive.links.has(home) && pages.get(home)?.links.has(path + '#' + id),
      'Missing character archive or return link: ' + id)
    for (const { title, note, link, current, assets } of entries) {
      const [route, anchor] = current.split('#')
      const target = pages.get(route)
      ensure(title?.trim() && note?.trim() && link?.trim() && assets.length && route.startsWith(home) &&
        target && (!anchor || target.ids.has(anchor)) && archive.links.has(current), 'Invalid replacement for ' + id + ': ' + current)
      for (const image of assets) {
        const key = id + '/' + image
        ensure(!seen.has(key) && owners.get(key) === 'character-studies', 'Unpinned or repeated character study: ' + key)
        seen.add(key)
      }
    }
  }
  for (const [key, edition] of owners) {
    if (edition !== 'character-studies') continue
    if (key.startsWith('/')) ensure(archive?.links.has(key), 'Missing character study attachment: ' + key)
    else ensure(seen.has(key), 'Missing replacement for character study: ' + key)
  }
}

// Inspect actual SSR markup including hidden lightbox links. Exclude scripts and embedded hydration data.
export function renderedPage(source) {
  const data = { images: new Set(), links: new Set(), ids: new Set(), noindex: false, text: '' }
  function visit(node, opening) {
    if (['script', 'style', 'template'].includes(node.tag)) return
    if (node.type === 2) data.text += node.content
    if (node.tag) {
      const attrs = Object.fromEntries(node.props.map(p => [p.name, p.value?.content]))
      if (attrs.id) data.ids.add(attrs.id)
      if (node.tag === 'header' && !data.ids.has('design') && !data.ids.has('identity'))
        opening = attrs['data-subject']
      if (opening && node.tag === 'iframe') data.openingFrame = { subject: opening, src: attrs.src }
      if (node.tag === 'meta' && attrs.name === 'robots') data.noindex = /\bnoindex\b/.test(attrs.content)
      if (node.tag === 'a' && attrs.href) data.links.add(attrs.href)
      if (attrs.src) data.images.add(attrs.src)
      if (node.tag === 'video' && attrs.poster) data.images.add(attrs.poster)
      if (attrs.srcset) for (const part of attrs.srcset.split(',')) data.images.add(part.trim().split(/\s+/)[0])
      if (node.tag === 'img' && attrs.alt) data.text += attrs.alt
    }
    node.children?.forEach(child => visit(child, opening))
  }
  visit(parse(source, { parseMode: 'html', comments: false }))
  return data
}

export function checkFilm(film, folder, pages) {
  const copies = filmFiles(film.copies)
  ensure(copies.size === 2 && film.copies['1080p'] && film.copies['720p'], 'Missing Bonnie film resolutions')
  ensure(film.chapters[0]?.at === 0 && film.chapters.every(({ at, name }, index, all) =>
    name && Number.isFinite(at) && at < film.duration && (!index || at > all[index - 1].at)), 'Invalid film chapters')
  const files = new Set(['cover.webp', 'en.vtt', 'ticket.webp', 'zh.vtt'])
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    ensure(entry.isFile() && files.delete(entry.name), 'Unexpected film file: ' + entry.name)
    const digest = createHash('sha256').update(readFileSync(resolve(folder, entry.name))).digest('hex')
    ensure(film.assets[entry.name] === digest, 'Film asset changed: ' + entry.name)
  }
  ensure(!files.size, 'Missing Bonnie film assets')
  ensure(pages.has('/characters/bonnie/'), 'Missing Bonnie film page')
  for (const [path, page] of pages) {
    const here = path === '/characters/bonnie/'
    ensure(page.images.has('/site/films/bonnie/ticket.webp') === here, 'Wrong PV placement: ' + path)
    ensure(![...page.images].some(url => copies.has(url) || url === '/site/films/bonnie/cover.webp'),
      'Film loaded before opening: ' + path)
    if (here) ensure(page.ids.has('pv') && page.text.includes(film.title), 'Missing Bonnie film entry')
  }
}

export function checkPages(pages, owners, records = editions) {
  const found = new Set()
  const index = pages.get('/history/')
  ensure(index, 'Missing archive index')
  const retired = new Set(records.map(e => e.previousPath).filter(Boolean))
  const allowed = new Set(['/history/', ...records.map(e => e.path)])
  for (const entry of records) {
    const archive = pages.get(entry.path)
    const [current, anchor] = entry.current.split('#')
    const target = pages.get(current)
    ensure(target && (!anchor || target.ids.has(anchor)) && !previousEdition(current, '#' + (anchor ?? '')), 'No current destination: ' + entry.current)
    ensure(archive?.links.has(entry.current) && index.links.has(entry.path) && index.images.has(entry.cover), 'Missing archive entry or return link: ' + entry.id)
    if (entry.previousPath) ensure(pages.get(entry.previousPath)?.links.has(entry.path), 'Missing fallback: ' + entry.previousPath)
    for (const id of target.ids) ensure(!previousEdition(current, '#' + id), 'Bookmark hides a current section: ' + current + '#' + id)
  }
  for (const [path, page] of pages) {
    if (isArchive(path)) ensure(allowed.has(path), 'Unregistered archive page: ' + path)
    if (isArchive(path) || retired.has(path)) ensure(page.noindex, 'Missing noindex: ' + path)
    if (!isArchive(path) && !retired.has(path)) {
      ensure(!/白塔\s*78\s*万|雷恩|开篇雨夜检疫机坪|[下上]\s*3\s*区|4\s*区风索|初代十人名录|0\.00 的游戏币|34 页全彩|十二公里圆盘|上下十二街区/.test(page.text), 'Retired material in current copy: ' + path)
    }
    for (const link of page.links) {
      if (link === '#VPContent') continue // VitePress skip link on the redirect page.
      const url = new URL(link, 'https://design.invalid' + path)
      if (url.origin === 'https://design.invalid') ensure(!previousEdition(url.pathname, url.hash, url.search), 'Link to a previous location on ' + path + ': ' + link)
    }
    for (const raw of [...page.images, ...page.links]) {
      const url = new URL(raw, 'https://design.invalid' + path)
      if (url.origin !== 'https://design.invalid') continue
      const file = decodeURIComponent(url.pathname)
      const key = owners.has(file) ? file : /^\/(?:media|characters|site\/thumbs)\/([^/]+\/[^/]+)\.(?:webp|png)$/.exec(file)?.[1]
      let owner = owners.get(key)
      if (/^\/(?:site\/(?:botany|gardens|streets|lanes|skies|transit)\/|catalog\/world\/wt-city-archive\.)/.test(file)) owner = 'disc'
      if (/^\/(?:characters\/world\/wt-survey-|catalog\/world\/wt-relief-notes\.)/.test(file)) owner = 'relief'
      if (!owner) continue
      ensure(path === '/history/' + owner || path === '/history/' && records.some(e => e.cover === file && e.id === owner), 'Archive image or resource on ' + path + ': ' + file)
      if (key && path === '/history/' + owner && page.images.has(raw)) found.add(key)
    }
  }
  for (const key of owners.keys()) if (!key.startsWith('/')) ensure(found.has(key), 'Archived image missing from its reader: ' + key)
}

export function validateSearch(documents, pages) {
  ensure(documents.length, 'Empty search index')
  for (const url of documents) {
    const [path, anchor] = url.split('#')
    ensure(!isArchive(path) && !previousEdition(path, '#' + (anchor ?? '')), 'Archived search result: ' + url)
    ensure(pages.has(path) && (!anchor || pages.get(path).ids.has(decodeURIComponent(anchor))), 'Unreachable search result: ' + url)
  }
}

// Keep the web reading copy independent of the old episode in catalog/story.
// Most sheets are loaded on demand, so SSR link validation alone cannot check them.
export function reviewFiles(book) {
  const files = new Map()
  let page = 1
  for (const item of book.pages) {
    ensure(item.page === page && [1, 2].includes(item.span) && item.title?.trim() &&
      Number.isInteger(item.panels) && item.panels > 0, 'Invalid reading order at ' + page)
    const name = String(page).padStart(2, '0') + '.jpg'
    files.set(name, item.sha256)
    files.set('thumbs/' + name, item.thumbSha256)
    page += item.span
  }
  ensure(book.scenes[0]?.at === 1 && book.scenes.every(({ at, name, time }, i) =>
    name && time && (!i || at > book.scenes[i-1].at) && book.pages.some(p => p.page === at)), 'Invalid scene break')
  return files
}

export function checkReview(book, folder) {
  const expected = reviewFiles(book)
  for (const file of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (file.isDirectory()) continue
    const name = relative(folder, resolve(file.parentPath, file.name)).split(sep).join('/')
    ensure(file.isFile() && expected.has(name), 'Unexpected reading file: ' + name)
    const hash = createHash('sha256').update(readFileSync(resolve(folder, name))).digest('hex')
    ensure(hash === expected.get(name), 'Review image changed: ' + name)
    expected.delete(name)
  }
  ensure(!expected.size, 'Missing reading files: ' + [...expected.keys()].join(', '))
}

export async function runChecks() {
  const pins = json(pinFile)
  const owners = validateRegistry(editions, pins, catalog(editionAssets(pins).keys(), dist))
  const site = loadCharacters()
  for (const { id } of [...site.roster, ...site.majorCast]) validateHighlights(site.characters[id], owners)
  const files = readdirSync(dist, { recursive: true })
  const paths = files.filter(file => file.endsWith('.html') && !file.startsWith('site/'))
  const pages = new Map(paths.map(file => [routeOf(file), renderedPage(read(resolve(dist, file)))]))
  checkPages(pages, owners)
  checkStudies(pages, owners)
  checkMeasurementDownloads(root, dist, pages, owners)
  checkPlayerPages(pages, dist)
  checkHead(dist)
  ensure(pages.has('/characters/bonnie/head-model'), 'Missing Bonnie head reference page')
  checkFilm(json(resolve(root, 'docs/.vitepress/data/bonnie-pv.json')), resolve(dist, 'site/films/bonnie'), pages)
  const player = json(resolve(root, 'docs/.vitepress/data/bonnie-live2d.json'))
  checkPlayer(player, resolve(dist, 'site/live2d/bonnie'), resolve(root, 'docs/.vitepress/theme/bonnie/rig.generated.mjs'))
  for (const { id } of [...site.roster, ...site.majorCast]) checkCharacterPages(site.characters[id], pages, owners)
  const book = json(resolve(root, 'docs/.vitepress/data/story/student-half-price.json'))
  checkReview(book, resolve(dist, 'books/student-half-price'))
  const route = '/story/student-half-price'
  for (const path of ['/', '/story/', route]) {
    const page = pages.get(path)
    ensure(page && page.text.includes(book.title) && page.text.includes(book.status) &&
      (route === path || page.links.has(route)), 'Missing current review: ' + path)
  }
  const chunks = files.filter(file => /^assets\/chunks\/@localSearchIndexroot\..+\.js$/.test(file))
  ensure(chunks.length === 1, 'Expected one Chinese search index')
  const { default: serialized } = await import(pathToFileURL(resolve(dist, chunks[0])))
  const documents = Object.values(JSON.parse(serialized).documentIds)
  validateSearch(documents, pages)
  ensure(documents.includes(route + '#reader'), 'Missing reader search entry')
  ensure(documents.includes('/characters/bonnie/#live2d'), 'Missing Bonnie Live2D search entry')
  ensure(documents.includes('/characters/bonnie/head-model#views'), 'Missing head reference search entry')
  ensure(documents.includes('/characters/bonnie/#pv'), 'Missing Bonnie PV search entry')
  console.log('Verified Bonnie sky cover and archived playback: %d layers, %d textures and poster.', player.layers, player.textures.length)
  console.log('Verified %d review sheets and thumbnails across %d scenes.', book.pages.length, book.scenes.length)
  const attachments = [...owners.keys()].filter(key => key.startsWith('/')).length
  console.log('Edition checks passed: %d pages, %d search entries, %d archives, %d pinned images, %d attachments.',
    pages.size, documents.length, editions.length, owners.size - attachments, attachments)
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (process.argv[2] === '--pin') {
    const keys = process.argv.slice(4)
    const next = pinAssets(json(pinFile), catalog(keys, resolve(root, 'docs/public')), process.argv[3], keys)
    writeFileSync(pinFile, JSON.stringify(next, null, 2) + '\n')
    console.log('Pinned %d archive assets in %s', process.argv.length - 4, process.argv[3])
  } else await runChecks()
}
