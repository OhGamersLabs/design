import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assetById, buildAssetIndex } from './theme/character-site.mjs'
import { list, number, parseManifest, parseNames, readJson, record, text } from './data/character-data.mjs'

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url))

function parseFacts(value) {
  return list(value).map((entry) => {
    const fact = record(entry)
    return { term: text(fact.term), value: text(fact.value), ...(fact.note === undefined ? {} : { note: text(fact.note) }) }
  })
}

// The five-kilometre disc study has its own scale, routes and artwork.
// Keep it out of the active mountain plan and its asset namespace.
export function loadRelief(root = defaultRoot) {
  const rawStarport = record(readJson(resolve(root, 'docs/.vitepress/data/world/white-tower-relief.json')))
  const manifest = parseManifest(readJson(resolve(root, 'catalog/world-relief/manifest.json')))
  const assets = buildAssetIndex({
    character: 'world-relief',
    manifests: [manifest],
    names: parseNames(rawStarport.assetNames),
    thumbs: record(readJson(resolve(root, 'docs/public/site/thumbs/index.json'))),
  })
  const city = {
    assets,
    title: text(rawStarport.title),
    subtitle: text(rawStarport.subtitle),
    intro: text(rawStarport.intro),
    facts: parseFacts(rawStarport.facts),
    relief: (() => {
      const relief = record(rawStarport.relief)
      const survey = record(relief.survey)
      const hero = record(relief.hero)
      const path = (route) => ({
        stations: list(route.stations).map((entry) => {
          const s = record(entry)
          return { id: text(s.id), name: text(s.name), metres: number(s.metres), elevation: number(s.elevation) }
        }),
        profile: list(route.profile).map((entry) => list(entry).map((n) => number(n))),
      })
      return {
        hero: { id: text(hero.id), caption: text(hero.caption), detail: text(hero.detail) },
        ...path(relief),
        hillsides: list(relief.hillsides).map((entry) => {
          const r = record(entry)
          return { key:text(r.key), title:text(r.title), detail:text(r.detail), ...path(r) }
        }),
        trails: list(relief.trails).map((entry) => {
          const t = record(entry)
          return {
            key: text(t.key), id: text(t.id), title: text(t.title), zone: text(t.zone),
            route: text(t.route), ecosystem: text(t.ecosystem), location: text(t.location),
            street: text(t.street), lead: number(t.lead),
            x: number(t.x), z: number(t.z), wayfinding: text(t.wayfinding), landscape: text(t.landscape),
            action: text(t.action), feedback: text(t.feedback),
            routes: list(t.routes).map((item) => {
              const p = record(item)
              return { name: text(p.name), meters: number(p.meters) }
            }),
          }
        }),
        survey: {
          title: text(survey.title), basis: text(survey.basis), note: text(survey.note),
          land: number(survey.land),
          baseline: number(survey.baseline), standing: number(survey.standing), connected: number(survey.connected),
          resolutions: list(survey.resolutions).map((entry) => {
            const r = record(entry)
            return { step: number(r.step), before: number(r.before), after: number(r.after) }
          }),
          candidates: list(survey.candidates).map((entry) => {
            const c = record(entry)
            return { label: text(c.label), area: number(c.area), linked: number(c.linked), before: number(c.before), detail: text(c.detail) }
          }),
        },
      }
    })(),
  }
  for (const plate of [city.relief.hero, ...city.relief.trails]) assetById(assets, plate.id)
  return city
}
