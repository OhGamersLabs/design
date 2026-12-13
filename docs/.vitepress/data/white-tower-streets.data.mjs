import { defineLoader } from 'vitepress'
import { loadStreetArchive } from '../white-tower-streets.mjs'

export default defineLoader({
  watch: ['./world/white-tower-streets.json', './world/white-tower-disc.json', './world/walkways.json', './world/transit.json'],
  load() {
    const { zones, ...reader } = loadStreetArchive()
    return reader
  },
})
