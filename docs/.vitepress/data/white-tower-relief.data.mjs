import { defineLoader } from 'vitepress'
import { fileURLToPath } from 'node:url'
import { loadRelief } from '../white-tower-relief.mjs'

const root = new URL('../../../', import.meta.url)

export default defineLoader({
  watch: [
    fileURLToPath(new URL('docs/.vitepress/data/world/white-tower-relief.json', root)),
    fileURLToPath(new URL('catalog/world-relief/manifest.json', root)),
    fileURLToPath(new URL('docs/public/site/thumbs/index.json', root)),
  ],
  load: () => loadRelief(fileURLToPath(root)),
})
