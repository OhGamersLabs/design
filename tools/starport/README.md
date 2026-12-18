# 白塔星城山海图纸

> 这些脚本只复核旧版五公里双层城（OhGamersLabs/world #20）的地形与路径。请将命令中的场景路径指向对应版本。现行塔庭与五片街坊另有独立图册。

`/world/starport` 的图纸直接使用随设计站提交的八张 SVG。建站和浏览均可脱离游戏工程。只有调整地形、路线或重新出图时才需要配套的 `world` 仓库。

## 按实机几何重新出图

下城总图另绘两条山径。游戏的 `landform/hillsides.js` 给出各自的地面层、站点和里程，出图会逐点核对 `relief.hillsides`。松岭山径从桥下走，不能用同一位置的桥面标高替换。

在两个仓库各自安装依赖后，从设计站根目录执行。把示例中的目录换成包含 `src/geography.js` 和 `tools/landform/tides/shoreprint.mjs` 的场景目录。

```sh
SCENE=../world/scenes/white-tower
node tools/starport/build.mjs "$SCENE"
node tools/starport/build.mjs "$SCENE" --check
node --test test/starport.test.mjs
```

- 生成器写入 `docs/public/characters/world/wt-survey-*-latest.svg`。`--check` 逐字节比对，不写入文件。
- 总图以塔轴为原点，东为 +X，北为 −Z。两层共用比例尺。下城地形取自 `basin/grid.js`，道路取自实际街道中心线。纵剖沿 Z = 0，海拔与平距同尺。图上点符号及文字按可读性放大。
- 山海长线从游戏的 `landform/traverse.js` 取折点及里程。校对 `relief.stations`（八个街口）与 `relief.profile`（平距取整至米、标高取至 0.1 米）。`?trail=through` 从西山桥头下山，`&back=1` 从回响酒馆上山，`&from=L17` 可选峡湾浮台。
- 四处详图分别读取炉坊基址与石阶、峡谷路径和站台、潮门与北港低潮岩面。四个入口、分路及平距取自 `landform/routes.js`。入口坐标是 X、Z，先对照游戏中 `?trail=` 的默认落脚点，再复核 `&way=1` 支路和互动位置。
- 生成器遇到标高、半径、路径或站点不一致时会中止。核对场景后，修订 `docs/.vitepress/data/world/white-tower-relief.json` 中的 `relief`、`WhiteTowerAtlas.vue` 的图注及 `docs/public/catalog/world/wt-relief-notes.md` 的存档索引。查看新图中引线、道路和文字是否重叠。
- 查阅路线时，游戏参数附加 `&street=walk` 可从原街区出发走到入口。生成器同时核对每条引路的出发地和长度。

## 下城步行复测

第八张图独立取两次游戏检查的格点数据。按场景的 `tools/landform/survey.mjs` 和 `access.mjs` 先后输出地形和连通报告，使用相同尺度与筛选条件。检查地形时使用对应版本的建筑投影，连通检查指向对应版本的游戏。原版为 world 的 `b5d0428`，道路预留沿用该版的 `keepClear`。新版取公共道路预留 `publicWay`，另行刻画自然步道。

```sh
node tools/starport/access.mjs "$OLD_SURVEY" "$OLD_FIELD" "$SURVEY" "$FIELD" --check
```

去掉 `--check` 会重绘对照图。地形目录提供 `survey.json`、`ward.bin`、`out.bin`，连通目录提供 `access-report.json` 与 `linked.bin`。图面将每边 3,200 个格点合并成 800 个显示单元，按每个单元出现最多的类别上色。面积以全部原始格点核算。1.5625 米间距和 3.125 米间距用于相互验证，6.25 米间距保留作窄路漏检的对照。所有结果仅表示下城候选地中与道路双向连通的静态格点投影。

## 本地查阅

```sh
npm run build
npm run check:site
python3 tools/local-preview.py --port 4781
```

浏览 [山海手稿](http://127.0.0.1:4781/world/starport#disc-relief)。总图切换上下城，点图可放大。五幅设定画的整幅 WebP、缩略图和清单都随站点入库。按仓库原图约定，PNG 放在本地 `.release/world-relief/wt-relief-*-latest.png`，通过 `/media/world-relief/` 查阅，完整素材库可执行 `npm run check:local`。只有原图入口依赖本地 PNG。

十二公里原图和方案在 [原案总规](http://127.0.0.1:4781/world/starport#starport-archive) 归档。原案 Markdown 以静态下载提供，排除在当前页面和搜索索引之外。
