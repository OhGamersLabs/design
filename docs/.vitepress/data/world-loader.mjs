import { defineLoader } from 'vitepress'
import { fileURLToPath } from 'node:url'
import { loadWorld } from '../world.mjs'
import { editionAssets } from '../edition-assets.mjs'

const root = new URL('../../../', import.meta.url)

export function worldLoader(edition) {
  return defineLoader({
    watch: [
      'docs/.vitepress/data/edition-pins.json', 'docs/.vitepress/data/world/white-tower-disc.json',
      'docs/public/atlas/white-tower/atlas.json', 'docs/.vitepress/data/world/world.json',
      'catalog/*/manifest.json', 'docs/public/site/thumbs/index.json',
    ].map(path => fileURLToPath(new URL(path, root))),
    load() {
      const world = loadWorld(fileURLToPath(root))
      const { discArchive, ...current } = world.starport
      const owners = editionAssets()
      const assets = Object.fromEntries(Object.entries(world.assets).filter(([id]) => owners.get('world/' + id) === edition))
      if (edition === 'disc') return { assets, archive: discArchive }
      if (edition) return assets
      return { ...world, starport: current, assets }
    },
  })
}
