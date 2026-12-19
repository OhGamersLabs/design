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

export function checkPlayerPages(pages) {
  const bonnie = pages.get(path)
  check(bonnie?.ids.has('live2d') && bonnie.links.has('#live2d') && bonnie.images.has(folder + 'poster.jpg') &&
    bonnie.text.includes('56 层交互审阅稿'), 'missing entry on character page')
  for (const [route, page] of pages) {
    for (const src of [...page.images, ...page.links]) {
      if (src.startsWith(folder)) check(route === path && src === folder + 'poster.jpg', 'unexpected asset on ' + route)
    }
    if (route !== path) check(!page.links.has('#live2d'), 'misplaced chapter on ' + route)
  }
}
