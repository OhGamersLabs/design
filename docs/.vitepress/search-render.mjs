import world from './data/world/world.json' with { type: 'json' }

// These layouts render their sections directly from the current data, outside Markdown.
// Build the same headings for VitePress so a result opens the exact card, including on mobile.
const aliases = {
  terran: '人族', avian: '羽人族', 'nano-kin': '星兽族',
  'libra-peacekeeper': '维和员', 'libra-cleaner': '清道夫', 'old-flynn': '老弗林',
  'child-roy': '罗伊', 'child-roya': '罗娅', 'foster-mother': '养母',
}
function sections(path) {
  if (path === 'story/student-half-price.md') {
    return [{ name: '零点之下 · 第一话 · 学生半价', id: 'reader', tagline: '彩漫 · 最新审阅稿 · 罗伊与罗娅' }]
  }
  if (path === 'world/races.md') return world.races
  if (path === 'world/cast.md') return [...world.storyCast.majorCharacters, ...world.storyCast.standardCards]
  return []
}

export function createSearchRender() {
  return (src, env, md) => {
    const cards = sections(env.relativePath).map(item => [
      '## ' + item.name + ' {#' + item.id + '}',
      [item.enName, aliases[item.id], item.debut, item.faction, item.tagline].filter(Boolean).join(' · '),
    ].join('\n\n')).join('\n\n')
    const html = md.render(cards ? src + '\n\n' + cards : src, env)
    if (env.relativePath?.startsWith('history/') || env.frontmatter?.search === false) return ''
    // A contextual archive link on a current page is navigation, not current reference material.
    return html.replace(/<a\b[^>]*href="\/history\/[^"]*"[^>]*>[^<]*<\/a>/g, '')
  }
}
