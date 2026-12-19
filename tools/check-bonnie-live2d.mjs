import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, lstatSync } from 'node:fs'
import { join } from 'node:path'

const check = (ok, message) => { if (!ok) throw new Error('Bonnie Live2D: ' + message) }
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const path = '/characters/bonnie/'
const folder = '/site/live2d/bonnie/'

export function checkPlayer(manifest, directory, renderer) {
  // The flag layer uses six separate strips, replacing its full-size source.
  const { textures, layers, poster } = manifest
  check(layers === 56 && textures.length === layers + 5 && poster === 'poster.jpg', 'unexpected scene layout')
  const expected = new Set([poster])
  for (const { file } of textures) {
    check(/^[a-f0-9]{16}\.webp$/.test(file) && !expected.has(file), 'invalid or repeated texture')
    expected.add(file)
  }
  check(lstatSync(directory).isDirectory(), 'missing playback directory')
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    check(entry.isFile() && expected.delete(entry.name), 'unexpected file: ' + entry.name)
  }
  check(!expected.size, 'missing playback files: ' + [...expected].join(', '))
  check(sha(readFileSync(join(directory, poster))) === manifest.posterSha256, 'poster changed')
  const rig = readFileSync(renderer, 'utf8')
  check(sha(rig) === manifest.rigSha256 && !/sourceMappingURL|\/Users\/|parts_rgba|\.(?:psd|cmo3|can3|moc3)\b/i.test(rig),
    'unexpected playback module')
  const digest = createHash('sha256')
  let bytes = 0
  for (const { file, width, height } of textures) {
    const data = readFileSync(join(directory, file))
    check(data.length >= 25 && data.toString('ascii', 0, 4) === 'RIFF' &&
      data.toString('ascii', 8, 16) === 'WEBPVP8L' && data[20] === 0x2f &&
      sha(data).slice(0, 16) + '.webp' === file, 'invalid lossless texture: ' + file)
    const size = data.readUInt32LE(21)
    check(width === 1 + (size & 0x3fff) && height === 1 + ((size >>> 14) & 0x3fff), 'size mismatch: ' + file)
    digest.update(data)
    bytes += data.length
  }
  check(bytes === manifest.bytes && digest.digest('hex') === manifest.texturesSha256, 'texture order or contents changed')
}

const cover = '/characters/bonnie/cloud-breeze-latest.svg'
const archive = '/history/bonnie-pillar'

// The current artwork is the independent, animated SVG from a9fec89.
// The much larger WebGL scene may only load from its own archive reader.
export function checkPlayerPages(pages, dist) {
  const bonnie = pages.get(path)
  const old = pages.get(archive)
  check(bonnie?.openingFrame?.subject === 'bonnie' && bonnie.openingFrame.src === cover &&
    bonnie.ids.has('design'), 'sky animation must open the profile before the design gallery')
  check(bonnie?.ids.has('live2d') && bonnie.images.has(cover) && bonnie.links.has(cover) &&
    bonnie.text.includes('云上来风') && bonnie.links.has(archive), 'missing current cover or archive link')
  check(old?.images.has(folder + 'poster.jpg') && old.text.includes('56 层交互审阅稿') &&
    old.links.has(path + '#live2d') && old.noindex, 'missing archived player or current destination')
  if (dist) check(sha(readFileSync(join(dist, cover))) ===
    '1c770a9aa12d23b32284b6df6cff6c4640084e7d792454e5934a037eecac3fa3', 'unexpected sky animation')
  for (const [route, page] of pages) {
    for (const src of [...page.images, ...page.links]) {
      const file = new URL(src, 'https://design.invalid' + route).pathname
      if (file.startsWith(folder)) check((route === archive || route === '/history/') &&
        file === folder + 'poster.jpg', 'unexpected playback asset on ' + route)
      if (file === cover) check(route === path, 'misplaced sky cover on ' + route)
    }
    if (!route.startsWith('/history/')) check(!/倚柱远眺|56 层交互审阅稿/.test(page.text), 'archived scene on ' + route)
  }
}
