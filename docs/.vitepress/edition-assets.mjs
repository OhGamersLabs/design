// Only loaders and build checks need the immutable image fingerprints.
import snapshots from './data/edition-pins.json' with { type: 'json' }

export function editionAssets(pins = snapshots) {
  const owners = new Map()
  for (const [edition, assets] of Object.entries(pins)) {
    for (const key of Object.keys(assets)) {
      if (owners.has(key)) throw new Error('Two editions own ' + key)
      owners.set(key, edition)
    }
  }
  return owners
}
