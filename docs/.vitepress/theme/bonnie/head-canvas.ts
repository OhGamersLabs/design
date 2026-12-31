export interface Box { x: number; y: number; r: number; b: number; label: string }
export interface Stage {
  name: string
  note: string
  bounds: Box[]
  counts: number[][]
  coherence: { positive: number; samples: number }[]
  files: Record<string, { file: string; bytes: number }>
  previews: Record<string, { file: string }>
}
export interface HeadModel {
  width: number
  height: number
  views: Box[]
  palette: { id: number; name: string; rgb: number[] }[]
  stages: Stage[]
  downloadBase: string
  previewBase: string
}

// All stages share a fixed frame per direction. The eight drawings are not equally spaced.
export function frame(model: HeadModel, angle: number) {
  if (!angle) return { x: 0, y: 0, width: model.width, height: model.height }
  const box = model.views[angle - 1]
  const side = 754
  return { x: Math.round((box.x + box.r + 1 - side) / 2),
    y: Math.round((box.y + box.b + 1 - side) / 2), width: side, height: side }
}

export function loadImage(src: string) {
  const image = new Image()
  image.src = src
  return image.decode().then(() => image)
}

export function paint(canvas: HTMLCanvasElement, model: HeadModel, stage: Stage, angle: number,
  image: HTMLImageElement, white: boolean, views?: HTMLImageElement, part = 0,
  labels?: HTMLImageElement, check?: HTMLImageElement, light = false) {
  const area = frame(model, angle)
  const scale = light && !angle ? 0.5 : 1
  // Downsample once with a high-quality filter so fine ink lines survive the mobile overview.
  const screenWidth = Math.ceil(canvas.clientWidth * Math.max(1, window.devicePixelRatio))
  const resize = !light && screenWidth > 0 && area.width > screenWidth * 1.6
  const target = resize ? document.createElement('canvas') : canvas
  const w = target.width = area.width * scale
  const h = target.height = area.height * scale
  const ctx = target.getContext('2d', { willReadFrequently: true })!
  const finish = () => {
    if (!resize) return
    canvas.width = screenWidth
    canvas.height = Math.round(h * screenWidth / w)
    const out = canvas.getContext('2d')!
    out.imageSmoothingQuality = 'high'
    out.drawImage(target, 0, 0, canvas.width, canvas.height)
  }
  const copy = (im: HTMLImageElement) => {
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(im, -area.x * scale, -area.y * scale, model.width * scale, model.height * scale)
  }
  const samples = (im?: HTMLImageElement) => {
    if (!im) return
    copy(im)
    return ctx.getImageData(0, 0, w, h).data
  }
  // Never interpolate numeric IDs. Read only the selected square when zoomed in.
  ctx.imageSmoothingEnabled = false
  const ids = samples(labels)
  const indices = samples(views)
  const flags = samples(check)
  ctx.imageSmoothingEnabled = true
  copy(image)
  if (!ids && !indices && !flags && !light) return finish()
  const pixels = ctx.getImageData(0, 0, w, h)
  const colors = pixels.data
  const box = stage.bounds[angle - 1]
  for (let i = 0; i < colors.length; i += 4) {
    const x = area.x + (i / 4) % w
    const y = area.y + Math.floor(i / 4 / w)
    if ((ids && ids[i] !== part) || (indices && ((indices[i] !== angle && indices[i] !== 0) ||
        x < box.x - 2 || x > box.r + 2 || y < box.y - 2 || y > box.b + 2))) {
      colors[i] = colors[i + 1] = colors[i + 2] = white ? 255 : 0
      colors[i + 3] = 255
    } else if (flags?.[i]) {
      colors[i] = 240 + colors[i] * 0.05
      colors[i + 1] *= 0.16
      colors[i + 2] *= 0.14
    }
  }
  if (!light) {
    ctx.putImageData(pixels, 0, 0)
    return finish()
  }

  const lit = ctx.createImageData(w, h)
  const p = lit.data
  return (dx: number, dy: number) => {
    const length = Math.hypot(dx, dy, 0.65)
    const lx = dx / length, ly = dy / length, lz = 0.65 / length
    for (let i = 0; i < colors.length; i += 4) {
      p[i + 3] = 255
      if (colors[i + 2] < 95) continue
      const x = 1 - colors[i] / 127.5, y = colors[i + 1] / 127.5 - 1, z = colors[i + 2] / 127.5 - 1
      const direct = Math.max(0, x * lx + y * ly + z * lz)
      const fill = Math.max(0, -x * lx * 0.72 - y * ly * 0.72 + z * 0.25)
      const k = 0.08 + 0.75 * direct + 0.1 * fill + 0.045 * (1 - z)
      p[i] = 247 * k + 2 * fill
      p[i + 1] = 248 * k + 11 * fill
      p[i + 2] = 249 * k + 28 * fill
    }
    ctx.putImageData(lit, 0, 0)
  }
}
