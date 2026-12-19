import records from './data/editions.json' with { type: 'json' }

export const editions = records.map(record => ({ ...record, path: '/history/' + record.id }))
  .sort((a, b) => String(b.archivedOn).localeCompare(String(a.archivedOn)))
export const editionById = Object.fromEntries(editions.map(item => [item.id, item]))

// This lookup stays inside the archive. These terms never enter VitePress search.
export function findEditions(section, query) {
  const normalize = text => text.normalize('NFKC').toLowerCase()
  const words = normalize(query).trim().split(/\s+/)
  return editions.filter(item => {
    if (section !== '全部' && section !== item.section) return false
    const text = normalize([item.section, item.title, item.edition, item.archivedOn, item.summary,
      item.currentTitle, item.keywords, item.previousPath, item.id].join(' ')).replace(/\s+/g, '')
    return words.every(word => text.includes(word))
  })
}

// A hash is a bookmark, never a redirect URL. Only local, registered paths are returned.
export function previousEdition(path, hash, search = '') {
  const anchor = hash.slice(1)
  if (path === '/world/starport' && new URLSearchParams(search).has('trail') && !anchor) {
    return editionById.relief.path + search + '#starport-trails'
  }
  for (const entry of editions) {
    if (entry.previousPath === path ||
      (entry.current.split('#')[0] === path &&
        (entry.anchors?.includes(anchor) || entry.prefixes?.some(prefix => anchor.startsWith(prefix))))) {
      return entry.path + search + hash
    }
  }
  return null
}
