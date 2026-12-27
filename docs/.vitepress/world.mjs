import { existsSync } from 'node:fs'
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

function parseSectionCards(raw, listKey) {
  const obj = record(raw)
  return {
    lead: text(obj.lead),
    items: list(obj[listKey]).map((entry) => {
      const item = record(entry)
      return { code: text(item.code), title: text(item.title), body: text(item.body) }
    }),
  }
}

function parsePersona(p) {
  const item = record(p)
  return {
    id: text(item.id),
    name: text(item.name),
    roleTag: text(item.roleTag),
    mbti: item.mbti === undefined ? '' : text(item.mbti),
    archetype: text(item.archetype),
    temperament: list(item.temperament).map((t) => {
      const layer = record(t)
      return { label: text(layer.label), text: text(layer.text) }
    }),
    desiresAndAversions: item.desiresAndAversions === undefined ? [] : list(item.desiresAndAversions).map((d) => {
      const entry = record(d)
      return { label: text(entry.label), detail: text(entry.detail) }
    }),
    speechStyle: text(item.speechStyle),
    dailyHabits: list(item.dailyHabits).map((h) => {
      const habit = record(h)
      return { title: text(habit.title), detail: text(habit.detail) }
    }),
    actingCues: text(item.actingCues),
    actingSpectrum: item.actingSpectrum === undefined ? [] : list(item.actingSpectrum).map((g) => {
      const group = record(g)
      return {
        axis: text(group.axis),
        count: number(group.count),
        faces: list(group.faces).map((f) => {
          const face = record(f)
          return { name: text(face.name), gearState: text(face.gearState), cue: text(face.cue) }
        }),
      }
    }),
  }
}

export function loadWorld(root = defaultRoot) {
  const source = record(readJson(resolve(root, 'docs/.vitepress/data/world/world.json')))
  const manifestPath = resolve(root, 'catalog/world/manifest.json')
  const thumbs = existsSync(manifestPath)
    ? Object.fromEntries(Object.entries(record(readJson(resolve(root, 'docs/public/site/thumbs/index.json')))).map(([key, value]) => {
      const thumb = record(value)
      return [key, { path: text(thumb.path), width: number(thumb.width), height: number(thumb.height) }]
    }))
    : {}
  let assets = {}
  if (existsSync(manifestPath)) {
    const manifest = parseManifest(readJson(manifestPath))
    const assetNames = parseNames(source.assetNames ?? {})
    assets = buildAssetIndex({ character: 'world', manifests: [manifest], names: assetNames, thumbs })
  }
  const collectionAssetsCache = { world: assets }
  function getCollectionAssets(collection) {
    if (Object.hasOwn(collectionAssetsCache, collection)) return collectionAssetsCache[collection]
    const mPath = resolve(root, 'catalog', collection, 'manifest.json')
    const nPath = resolve(root, 'docs/.vitepress/data', collection, 'asset-names.json')
    if (!existsSync(mPath) || !existsSync(nPath)) {
      collectionAssetsCache[collection] = {}
      return {}
    }
    const manifest = parseManifest(readJson(mPath))
    const rawNames = parseNames(readJson(nPath))
    const ownIds = new Set(manifest.assets.map((a) => a.id))
    const filteredNames = Object.fromEntries(Object.entries(rawNames).filter(([k]) => ownIds.has(k)))
    const idx = buildAssetIndex({ character: collection, manifests: [manifest], names: filteredNames, thumbs })
    collectionAssetsCache[collection] = idx
    return idx
  }
  const races = list(source.races).map((entry) => {
    const race = record(entry)
    return {
      id: text(race.id),
      name: text(race.name),
      enName: text(race.enName),
      tagline: text(race.tagline),
      physiology: text(race.physiology),
      homeland: text(race.homeland),
      surnameRule: text(race.surnameRule),
      members: list(race.members).map(text),
    }
  })
  const raceIds = new Set(races.map((r) => r.id))
  const characters = Object.fromEntries(
    Object.entries(record(source.characters)).map(([id, value]) => {
      const ch = record(value)
      const raceId = text(ch.raceId)
      if (!raceIds.has(raceId)) throw new Error(`Unknown raceId for ${id}: ${raceId}`)
      return [
        id,
        {
          id: text(ch.id),
          name: text(ch.name),
          enName: text(ch.enName),
          ...(ch.twinNote === undefined ? {} : { twinNote: text(ch.twinNote) }),
          raceId,
          raceLabel: text(ch.raceLabel),
          role: text(ch.role),
          pactTrait: text(ch.pactTrait),
          pactScene: text(ch.pactScene),
          tagline: text(ch.tagline),
          signatureGear: text(ch.signatureGear),
          bonds: text(ch.bonds),
          story: list(ch.story).map(text),
          personas: ch.personas === undefined ? [] : list(ch.personas).map(parsePersona),
        },
      ]
    }),
  )
  const originSection = parseSectionCards(source.originAndFactions, 'factions')
  const pactSection = parseSectionCards(source.coinPact, 'axioms')
  const echoesSection = parseSectionCards(source.echoesAndArk, 'cards')
  const pillars = list(source.pillars).map((entry) => {
    const item = record(entry)
    return { code: text(item.code), title: text(item.title), body: text(item.body) }
  })
  const overviewChapters = list(source.overviewChapters).map((entry) => {
    const ch = record(entry)
    return { id: text(ch.id), label: text(ch.label) }
  })
  const readingOrder = [
    { path: '/world/', title: '世界观总览' },
    { path: '/world/starport', title: '白塔星城与星港' },
    { path: '/world/races', title: '五大种族与姓氏谱系' },
    { path: '/world/mirathelon', title: '零点之下 · 弥拉瑟隆' },
    { path: '/world/cast', title: '剧情角色与敌方图鉴' },
  ]
  const rawStarport = source.starport === undefined ? null : record(source.starport)
  const resolveWorldPlate = (entry) => {
    const item = record(entry)
    const id = text(item.id)
    const image = Object.hasOwn(assets, id) ? assetById(assets, id) : null
    return {
      id,
      level: item.level === undefined ? '' : text(item.level),
      tier: item.tier === undefined ? '' : text(item.tier),
      caption: text(item.caption),
      detail: text(item.detail),
      image,
    }
  }
  const parseSiteSection = (raw) => {
    if (raw === undefined || raw === null) return null
    const section = record(raw)
    return {
      title: text(section.title),
      subtitle: text(section.subtitle),
      intro: text(section.intro),
      facts: section.facts === undefined ? [] : parseFacts(section.facts),
      blueprints: section.blueprints === undefined ? [] : list(section.blueprints).map(resolveWorldPlate),
      povPlates: section.povPlates === undefined ? [] : list(section.povPlates).map(resolveWorldPlate),
      plates: section.plates === undefined ? [] : list(section.plates).map(resolveWorldPlate),
    }
  }
  const parseVernacularTier = (raw) => {
    const tier = record(raw)
    const fg = record(tier.facadeGrammar)
    return {
      subdistrictId: text(tier.subdistrictId),
      title: text(tier.title),
      dna: text(tier.dna),
      facadeGrammar: {
        podium: text(fg.podium),
        bayAndFenestration: text(fg.bayAndFenestration),
        rooflineAndCornice: text(fg.rooflineAndCornice),
      },
      archetypes: list(tier.archetypes).map((a) => {
        const item = record(a)
        return {
          name: text(item.name),
          floors: text(item.floors),
          heightM: text(item.heightM),
          frontageM: text(item.frontageM),
          use: text(item.use),
          signs: item.signs === undefined ? [] : list(item.signs).map(text),
        }
      }),
      trimsheets: list(tier.trimsheets).map(text),
      paletteHex: list(tier.paletteHex).map(text),
      greeneryRatio: number(tier.greeneryRatio),
      lightingMood: text(tier.lightingMood),
      prohibitions: list(tier.prohibitions).map(text),
    }
  }
  const rawArchive = rawStarport ? record(readJson(resolve(root, 'docs/.vitepress/data/world/white-tower-disc.json'))) : null
  const discArchive = rawArchive ? {
    references: list(rawArchive.references).map(resolveWorldPlate),
    pillars: list(rawArchive.pillars).map((entry) => {
      const item = record(entry)
      return { code: text(item.code), clock: text(item.clock), title: text(item.title), detail: text(item.detail) }
    }),
    modulePlates: list(rawArchive.modulePlates).map(resolveWorldPlate),
    zones: list(rawArchive.zones).map((entry) => {
      const zone = record(entry)
      const rawVernacular = zone.vernacularArchitecture === undefined || zone.vernacularArchitecture === null
        ? null
        : record(zone.vernacularArchitecture)
      return {
        id: text(zone.id),
        code: text(zone.code),
        name: text(zone.name),
        orientation: text(zone.orientation),
        upperTitle: text(zone.upperTitle),
        upperSummary: text(zone.upperSummary),
        lowerTitle: text(zone.lowerTitle),
        lowerSummary: text(zone.lowerSummary),
        structureNote: text(zone.structureNote),
        storyAnchor: text(zone.storyAnchor),
        blueprints: list(zone.blueprints).map(resolveWorldPlate),
        vernacularPlate: zone.vernacularPlate === undefined || zone.vernacularPlate === null
          ? null
          : resolveWorldPlate(zone.vernacularPlate),
        kitPlate: zone.kitPlate === undefined || zone.kitPlate === null
          ? null
          : resolveWorldPlate(zone.kitPlate),
        vernacularArchitecture: rawVernacular
          ? {
            upper: parseVernacularTier(rawVernacular.upper),
            lower: parseVernacularTier(rawVernacular.lower),
          }
          : null,
        povPlates: zone.povPlates === undefined ? [] : list(zone.povPlates).map(resolveWorldPlate),
      }
    }),
    vernacularKitMatrices: rawArchive.vernacularKitMatrices === undefined || rawArchive.vernacularKitMatrices === null
      ? null
      : (() => {
        const m = record(rawArchive.vernacularKitMatrices)
        return {
          title: text(m.title),
          subtitle: text(m.subtitle),
          intro: text(m.intro),
          plates: list(m.plates).map(resolveWorldPlate),
          boundaryTransitions: m.boundaryTransitions === undefined ? [] : list(m.boundaryTransitions).map((entry) => {
            const seam = record(entry)
            return {
              id: text(seam.id),
              tier: text(seam.tier),
              azimuthDeg: text(seam.azimuthDeg),
              sectors: text(seam.sectors),
              blendRule: text(seam.blendRule),
              hardBarrier: text(seam.hardBarrier),
            }
          }),
        }
      })(),
  } : null
  const parseMountainCity = (value) => {
    const city = record(value)
    const atlas = record(readJson(resolve(root, 'docs/public/atlas/white-tower/atlas.json')))
    const styles = record(atlas.styles)
    const terrace = record(city.terrace)
    const heights = record(city.elevations)
    return {
      atlas: text(city.atlas),
      layout: text(city.layout),
      studies: text(city.studies),
      terrace: {
        option: text(terrace.option),
        diameter: number(terrace.diameter),
        width: number(terrace.width),
        projection: number(terrace.projection),
        clearDepth: number(terrace.clearDepth),
        garden: number(heights.garden),
        balcony: number(heights.balcony),
      },
      places: list(city.places).map((entry) => {
        const place = record(entry)
        return {
          name: text(place.name),
          letter: text(place.letter),
          purpose: text(place.purpose),
          styles: list(place.styles).map((code) => {
            const style = record(styles[text(code)])
            return { zone: text(style.zone), sheet: text(style.detail), origin: text(style.historic) }
          }),
        }
      }),
      sheets: Object.fromEntries(Object.entries(record(city.sheets)).map(([id, name]) => [id, text(name)])),
    }
  }
  const starport = rawStarport ? {
    city: parseMountainCity(rawStarport.mountainCity),
    discArchive,
    title: text(rawStarport.title),
    subtitle: text(rawStarport.subtitle),
    intro: text(rawStarport.intro),
    facts: parseFacts(rawStarport.facts),
    scaleLadder: list(rawStarport.scaleLadder).map((entry) => {
      const item = record(entry)
      return { code: text(item.code), title: text(item.title), body: text(item.body) }
    }),
    macroPlates: list(rawStarport.macroPlates).map(resolveWorldPlate),
    aerialPlates: rawStarport.aerialPlates === undefined ? [] : list(rawStarport.aerialPlates).map(resolveWorldPlate),
    groundBase: parseSiteSection(rawStarport.groundBase),
    orbitalStarport: parseSiteSection(rawStarport.orbitalStarport),
    l7Assets: parseSiteSection(rawStarport.l7Assets),
  } : null
  const rawCast = source.storyCast === undefined ? null : record(source.storyCast)
  const storyCast = rawCast ? {
    title: text(rawCast.title),
    subtitle: text(rawCast.subtitle),
    intro: text(rawCast.intro),
    tierRules: list(rawCast.tierRules).map((entry) => {
      const item = record(entry)
      return { code: text(item.code), title: text(item.title), body: text(item.body) }
    }),
    majorCharacters: list(rawCast.majorCharacters).map((entry) => {
      const item = record(entry)
      return {
        id: text(item.id),
        home: text(item.home),
        name: text(item.name),
        enName: text(item.enName),
        tier: text(item.tier),
        faction: text(item.faction),
        raceLabel: text(item.raceLabel),
        debut: text(item.debut),
        bodyScale: text(item.bodyScale),
        tagline: text(item.tagline),
        layerSpec: text(item.layerSpec),
      }
    }),
    standardCards: list(rawCast.standardCards).map((entry) => {
      const item = record(entry)
      const collection = item.collection === undefined ? 'world' : text(item.collection)
      const asset = text(item.asset)
      const collAssets = getCollectionAssets(collection)
      const resolved = Object.hasOwn(collAssets, asset) ? assetById(collAssets, asset) : null
      const exprAsset = item.expressionsAsset === undefined ? null : text(item.expressionsAsset)
      const resolvedExpr = exprAsset && Object.hasOwn(collAssets, exprAsset) ? assetById(collAssets, exprAsset) : null
      const exprPlates = item.expressionPlates === undefined ? [] : list(item.expressionPlates).map((plateEntry) => {
        const plate = record(plateEntry)
        const pid = text(plate.id)
        const resolvedPlate = Object.hasOwn(collAssets, pid) ? assetById(collAssets, pid) : null
        return {
          id: pid,
          caption: text(plate.caption),
          detail: text(plate.detail),
          image: resolvedPlate,
        }
      })
      return {
        id: text(item.id),
        collection,
        asset,
        name: text(item.name),
        enName: text(item.enName),
        tier: text(item.tier),
        faction: text(item.faction),
        raceLabel: text(item.raceLabel),
        debut: text(item.debut),
        updated: text(item.updated),
        tagline: text(item.tagline),
        signature: text(item.signature),
        story: text(item.story),
        ...(item.plateNote === undefined ? {} : { plateNote: text(item.plateNote) }),
        persona: item.persona === undefined ? null : parsePersona(item.persona),
        ...(exprAsset ? { expressionsAsset: exprAsset, expressionsImage: resolvedExpr } : {}),
        ...(exprPlates.length ? { expressionPlates: exprPlates } : {}),
        ...(item.profileLink === undefined ? {} : { profileLink: text(item.profileLink) }),
        ...(item.profileLinkLabel === undefined ? {} : { profileLinkLabel: text(item.profileLinkLabel) }),
        portrait: resolved ? { asset, ...resolved.thumb } : null,
        image: resolved,
      }
    }),
  } : null
  return {
    title: text(source.title),
    subtitle: text(source.subtitle),
    updated: text(source.updated),
    status: text(source.status),
    intro: text(source.intro),
    facts: parseFacts(source.facts),
    overviewChapters,
    originAndFactions: { lead: originSection.lead, factions: originSection.items },
    coinPact: { lead: pactSection.lead, axioms: pactSection.items },
    echoesAndArk: { lead: echoesSection.lead, cards: echoesSection.items },
    pillars,
    races,
    racesById: Object.fromEntries(races.map((r) => [r.id, r])),
    characters,
    storyCast,
    starport,
    readingOrder,
    assets,
  }
}
