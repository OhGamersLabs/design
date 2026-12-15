// The domain plate and the two distances come from different sources.
// L1 chart 02 v3 identifies the pictograms. The orbital starport atlas
// (03_orbital_starport_L3_L7.md, §外轨两大战略邻接体) gives approximate
// distances from White Tower. All numbers in the viewports are artwork
// pixels, never orbital coordinates or a local scale.
export const domainPlate = 'wt-starchart-terran-domain-latest'
export const observations = [
  {
    code: '03',
    name: '锈骨舰墓',
    lightYears: 12,
    crop: [185, 226, 240, 160],
    description: '残舰和散落的碎片围绕橙色光源排成弧带，开口朝向画面右侧。',
    features: [
      { label: '残舰弧带', point: [202, 112], source: [284, 269], text: '沿弧带向下看，几段长舰体之间留着缺口。下缘的一段船脊伸到橙色光源下方。' },
      { label: '橙色光源', point: [573, 193], source: [334, 309], text: '橙色光源靠近弧带的开口。对照总图，先找到这点暖光，再往画面左侧辨认分散的舰体。' },
      { label: '商探航路', point: [364, 412], source: [315, 368], text: '从碎环矿带向画面左上方追踪青色虚线。箭头越过蓝色双线后，指向残舰弧带的下缘。' },
    ],
  },
  {
    code: '05',
    name: '冰封废星',
    lightYears: 15,
    crop: [402, 334, 240, 160],
    description: '蓝白光源夹在一段残缺的弧形结构与带环的青蓝色星球之间。',
    features: [
      { label: '带环星体', point: [601, 136], source: [556, 420], text: '浅色星环斜穿冰蓝色星体，朝画面右上方倾斜。对照总图，星环较低的一端贴近青色箭头。' },
      { label: '断裂弧段', point: [144, 214], source: [458, 423], text: '画面左侧的弧形结构围着蓝白光源，开口朝向冰封废星。仔细看，它和星球上的斜环之间隔着一段空隙。' },
      { label: '商探航路', point: [346, 408], source: [529, 462], text: '从碎环矿带沿青色虚线向上，沿着穿过蓝色双线的中间一支，就能找到星环下方的箭头。' },
    ],
  },
]

export const chartAnchor = 'starport-chart-02'
export const systemAnchor = (system) => 'starport-system-' + system.code
export const systemForHash = (hash) => observations.find((system) => '#' + systemAnchor(system) === hash)
