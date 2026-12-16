// Drafting coordinates are SVG units. A single scale maps both axes on each plate.
export const ink = '#153b44', muted = '#45676b', sea = '#88bdc6', paper = '#fcf9ed'
export const rust = '#a6361e', ochre = '#c89041', teal = '#076b72'
export const px = n => Math.round(10 * n) / 10
export const range = n => Array.from({ length: n }, (_, i) => i)
export const trace = pts => 'M' + pts.map(([x, y]) => px(x) + ' ' + px(y)).join('L')
export const poly = (p, fill, attrs = '') => `<path d="${trace(p)}Z" fill="${fill}" ${attrs}/>`
export const curve = (d, stroke, width, attrs = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`
export const line = (pts, ...rest) => curve(trace(pts), ...rest)
export const ring = (x, y, r, fill, stroke = 'none', w = 1, attrs = '') =>
  `<circle cx="${px(x)}" cy="${px(y)}" r="${px(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${attrs}/>`
export const box = (x, y, w, h, fill, attrs = '') =>
  `<rect x="${px(x)}" y="${px(y)}" width="${px(w)}" height="${px(h)}" fill="${fill}" ${attrs}/>`
export const text = (x, y, label, size = 24, color = ink, anchor = 'middle', attrs = '') =>
  `<text x="${px(x)}" y="${px(y)}" font-size="${size}" fill="${color}" text-anchor="${anchor}" ${attrs}>${label}</text>`
export const halo = `stroke="${paper}" stroke-width="7" paint-order="stroke" font-weight="650"`

export function sheet(title, w, h, content) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}" font-family="PingFang SC,Microsoft YaHei,Noto Sans CJK SC,sans-serif" stroke-linejoin="round" stroke-linecap="round">`,
    `<title>白塔星城 · ${title}</title>`,
    `<defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="${ink}" stroke-opacity=".07" fill="none"/></pattern>`,
    `<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="${ink}" opacity=".16" fill="none"/></pattern></defs>`,
    box(0, 0, w, h, paper), box(0, 0, w, h, 'url(#grid)'),
    ...content, box(10, 10, w - 20, h - 20, 'none', 'stroke="#b6b7a8"'), '</svg>\n',
  ].join('\n')
}

export function scaleBar(x, y, metres, k, label = 20) {
  const w = metres * k
  return box(x, y - 10, w, 10, paper, `stroke="${ink}"`) +
    box(x, y - 10, w / 2, 10, ink) + text(x, y - 18, '0', label) +
    text(x + w, y - 18, metres + ' m', label)
}

export function north(x, y) {
  return text(x, y - 29, 'N', 21, ink, 'middle', 'font-weight="700"') +
    poly([[x,y-20],[x+14,y+23],[x,y+15],[x-14,y+23]], paper, `stroke="${ink}" stroke-width="1.7"`) +
    poly([[x,y-20],[x,y+15],[x-14,y+23]], ink)
}
