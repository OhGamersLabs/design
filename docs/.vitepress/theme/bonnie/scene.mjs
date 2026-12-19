import { createRig } from './rig.generated.mjs'
import catalog from '../../data/bonnie-live2d.json' with { type: 'json' }

// Keep only a few decoded images resident while transferring the textures to WebGL.
async function upload(rig, index, base, compact, signal) {
  const { file, width, height } = catalog.textures[index]
  const response = await fetch(base + file, { signal, credentials: 'same-origin' })
  if (!response.ok) throw new Error('Missing playback texture')
  const blob = await response.blob()
  signal.throwIfAborted()
  const resize = compact && Math.max(width, height) > 256
    ? { resizeWidth: Math.ceil(width / 2), resizeHeight: Math.ceil(height / 2), resizeQuality: 'high' }
    : {}
  const bitmap = await createImageBitmap(blob, { premultiplyAlpha: 'none', ...resize })
  try {
    signal.throwIfAborted()
    rig.upload(index, bitmap)
  } finally {
    bitmap.close()
  }
}

export async function prepareScene(canvas, base, signal, progress) {
  signal.throwIfAborted()
  const rig = createRig(canvas)
  const compact = canvas.clientWidth < 760 || navigator.deviceMemory <= 4
  let next = 0
  let completed = 0
  const total = catalog.textures.length
  async function worker() {
    while (!signal.aborted && next < total) {
      const index = next++
      await upload(rig, index, base, compact, signal)
      progress(++completed, total)
    }
  }
  try {
    await Promise.all(Array.from({ length: compact ? 3 : 5 }, worker))
    signal.throwIfAborted()
    rig.draw(1 / 60)
    return rig
  } catch (error) {
    rig.dispose()
    throw error
  }
}
