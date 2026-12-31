# OhGamers Design Library

OhGamers 星环设定集使用 VitePress 1.6.4 和 Vue 3。首页、导航和站内搜索默认指向现行资料。已被取代的方案集中在「往期档案」，仍可通过原有书签查阅。

`catalog/releases.json` 的 `contentReady: false` 与各主页的 `releaseReady: false` 表示审阅状态。现行资料可能仍在审阅，正式发布、工程认证与艺术定稿需要另行确认。

## 站点结构

- 首页 `/` 从人物图版进入星环小队、剧情人物、白塔山城、主线故事和通用规范。达罗兄妹共用一份角色档案。
- 角色主页 `/characters/<id>/` 的图签、图卡和最近更新来自 `docs/.vitepress/data/<id>/`。按 `character.json` 确定阅读顺序，按 `anchor-map.json` 迁移角色旧网址和锚点。角色原稿从「往期档案」查阅。
- `/world/` 收录母核、抛币与归航号。山城图册、星港和母域星图在 `/world/starport`，种族谱系和剧情图鉴分别在 `/world/races` 和 `/world/cast`。对应文字设定来自 `docs/.vitepress/data/world/world.json`，山城图册从 `docs/public/atlas/white-tower/` 读取。
- `/story/` 是主线总览。`/story/student-half-price` 收录第一话《学生半价》最新审阅稿。阅读图与缩略图在 `docs/public/books/student-half-price/`，页序、跨页、场次和文件指纹在 `docs/.vitepress/data/story/student-half-price.json`。读者可以用 `#p-19` 等页码分享书签。画中沿用的地名只适用于本稿，现行地理设定查山城图册。
- `/standards/` 收录四档通用素体、表演和徽记规范。通用素体使用共享集合 `base-bodies`。
- `/history/` 分组收录圆盘城、地形步道试作、群像、角色原稿与动作研究、往期角色立绘与表情、母核与归航号早期图解，以及《0.00 的游戏币》。原 `/story/ep01` 书签继续定位到这部作品。

## 如何归档一版内容

1. 先核对当前整合分支的正文、图稿清单和设定依据。同一题材只留一个现行入口。独立试作或未定稿明确标注状态，文件名里的 `-latest` 只代表该图的固定地址。
2. 在 `docs/.vitepress/data/editions.json` 登记档案。填写唯一的 `id`、归档日期 `archivedOn`、主题、标题、版别、摘要、封面、固定提交对应的 `source` 和返回现行资料的 `current`、`currentTitle`。在 `keywords` 补充档案专用的检索词，便于按俗称或地名查找。整页迁移用 `previousPath`，同页移出的章节用 `anchors` 或 `prefixes`。不要复用这些路径或锚点。
3. 新建 `docs/history/<id>.md`，参考 `docs/history/origins.md` 使用 `layout: HistoryPage`、`search: false`、`releaseReady: false` 及 `noindex, follow`。保留原有章节锚点。整页迁移还需在原址留下带链接的无脚本回退页，同样关闭搜索和索引。档案条会显示归档状态、返回入口和源文件链接。
4. 先给归档图固定内容，再向现行页加入新稿。执行 `npm run archive:pin -- <id> <collection>/<slug> ...`，把清单中网页图与原图的 SHA-256 组合指纹写入 `edition-pins.json`。非清单附件使用站点路径，例如 `npm run archive:pin -- relief /catalog/world/wt-relief-notes.md`，由构建检查对应文件的完整字节。该命令只追加，不覆盖。为新稿另建图像 ID，在档案阅读页中保留原图引用。图册、图板等按需加载的资源要随所属阅读器迁移。
5. 更新首页、正文、最近更新与搜索标题，移除现行页中的过期图文。重新构建并检查原书签、档案回链和默认搜索。新漫画若替换了整部作品，也需为前一部另建档案，保留原始页序、跨页及文件指纹。

`npm run build` 完成后会自动运行 `npm run check:editions`。检查覆盖档案归属和指纹、回链、旧书签冲突、原稿、角色最近更新、漫画阅读文件及生成的搜索索引。搜索结果必须落在现行页的有效锚点上。再用 `npm run check:site` 和 `npm run check:local` 校验链接及原始文件。

### 角色换稿

先按用途核对当前多视图、表情、装备和剧情年龄。检查总图内部的每个小图，以及角色头像、首页轮播、全部页签、最近更新、分层页、图注、灯箱和原图。绘制时间只用于定位候选，独立形态、年龄和仍适用的结构参考可分别保留。

被替换的角色图用 `npm run archive:pin -- character-studies <角色 ID>/<图稿 ID> ...` 登记，并在 `docs/.vitepress/data/character-studies.json` 填写该组图的归档原因、现行章节链接和图稿 ID。角色页与档案按角色 ID 互链。画师原稿和早期动作研究继续归入 `origins`。混有往期小图的总图须整体归档，正背对照可用 `LayerComparison` 直接读取现行分层，避免另存一张拼图。

构建检查会逐层核对各角度和原图链接，检查每件角色图稿能从本人章节或所属档案打开。归档清单、归档图、替代链接必须对应，旧图不能从其他章节、隐藏页签或原图链接重新进入现行页。

如果图稿附有测量表，换图时请同步检查取点、原图指纹、正文与下载文件。邦妮的三份现行表在 `catalog/bonnie/`，前两份由构建同步，双匕首表要一并更新 `docs/public/catalog/bonnie/` 中的副本。`npm run check:editions` 会校验下载内容、第一层参照值与武器图来源。往期取点另存为固定附件，仅在档案中提供下载。

双匕首表的 `schemaVersion` 为 2。整长目标仍在 `designTargets.values`，图面分段长度读取 `sourceObservations[0].observations[].segments.*.length_px`。皮挂片、过期接缝坐标及旧版测量证据已移出，硬鞘视图见 `carryingDesign.acceptedFigureSources` 与 `carryingDesign.mountBoard`。数字 28° 指单刀相对水平线的设计角，不能用作两刀交角。

### 角色封面与动画档案

邦妮的 [头部建模](/docs/characters/bonnie/head-model.md) 收录光头和七层累进发型，每层含八个角度。页面仅按需加载当前视图。索引 `docs/public/catalog/bonnie/head-model.json` 记录坐标约定、色表、各视角边界和文件指纹。构建时校验索引与 `docs/public/site/models/bonnie/` 里的 WebP。原尺寸 PNG 和浮点 EXR 在本地 `.release/bonnie/head/`，运行 `node tools/head-assets.mjs --local` 或 `npm run check:local` 校验。通过现有 R2 绑定读取 `x_ops/design/models/bonnie/head/` 下已登记的同名文件。更新时先上传核验完整数据，再切换站点。禁止覆盖不同内容的同名文件。

角色页统一使用 `ProfileCover`，先展示封面和章节栏，`#design` 接入现行设计图。邦妮的 `/characters/bonnie/#live2d` 打开《云上来风》，沿用 #42 的独立 SVG 和手写签名。离屏或切入后台时暂停，系统开启减少动态效果时显示静帧。其余封面优先选取现行图集内的角色卡，没有角色卡时采用首张设定图。图集默认展示三视图，罗克展示满装四视，达罗兄妹共用双人正面图。

《倚柱远眺》56 层交互审阅稿归入 `/history/bonnie-pillar`。播放器使用 WebGL 2，打开档案只展示封面，点击后才加载约 20 MB 的无损 WebP。旗帜层按六条分别播放，故实际需要 61 张贴图。原始整层旗帜、未裁切分层、PSD、Cubism 工程和制作工具留在本地。

播放目录 `docs/public/site/live2d/bonnie/` 只收录封面和贴图。`docs/.vitepress/data/bonnie-live2d.json` 中的顺序对应 `theme/bonnie/rig.generated.mjs` 的绘制顺序。换版时需一起核对画面、动作、贴图尺寸和文件指纹。构建会检查文件范围、指纹、角色页入口与搜索落点。

### 邦妮角色 PV

《绝路与抢在窗前》采用 82.18 秒的含封面导演剪辑，保留原声与片头签名。角色页只加载小幅入口图。站内搜索和 `/characters/bonnie/#pv` 打开影片封面，读者点播放或选择段落后才请求正片。关闭后恢复《云上来风》原先的播放状态。

`docs/.vitepress/data/bonnie-pv.json` 记录段落、两档播放文件和静态附件指纹。`docs/public/site/films/bonnie/` 只放两张 WebP 和中英文声音字幕。两个 MP4 存在本地 `.release/bonnie/`，文件名取 SHA-256 的前 16 位。核对本地影片时运行 `npm run check:local`。仅构建页面无需 MP4。母版、工程和参赛片尾留在本地。

两档视频都超过 [Workers 静态文件大小限制](https://developers.cloudflare.com/workers/platform/limits/#static-assets)。Worker 只提供清单指定的两个 `/media/bonnie/parkour-<hash>.mp4`，由现有 R2 绑定读取 `x_ops/design/films/bonnie/` 下的同名对象，支持单段字节请求。发布新版时先验证两档指纹，先传文件再切站点。旧文件保留供回退，当前 Worker 只允许访问本版。更新片源时一起复核时间点、封面和字幕。

## 本地运行

使用 Node.js 22 或更高版本，以及装有 Pillow 的 Python 3.10 或更高版本。

```sh
npm ci
npm test
npm run build
npm run check:local
npm run check:site
python3 tools/local-preview.py --port 4173
```

打开站点根地址 <http://127.0.0.1:4173/>，再从首页卡片或顶栏「角色」进入角色。这个预览同时提供构建页面和清单精确映射的原图；`npm run dev` 可用于正文与组件开发，但 VitePress 自带服务器不提供 `.release` 中的媒体。编辑后重新构建并刷新预览。

## 图像与原图

角色与设定清单中的每张图使用稳定的 `<slug>`，只包含小写字母、数字和连字符，并以 `-latest` 结束，例如 `body-front-latest`。名称不放衣层编号、迭代号或制作过程词。同一图稿的技术修正沿用原址。已归档的图稿禁止原地替换。

- 网页图：`docs/public/characters/<char>/<slug>.webp`。
- 原始 PNG：`.release/<char>/<slug>.png`，不进 Git；新克隆必须恢复原图后才能运行 `check:local`。
- 原图 URL：`/media/<char>/<slug>.png`。
- R2 当前对象：`x_ops/design/characters/<char>/latest/<slug>.png`。
- 缩略图：`docs/public/site/thumbs/<char>/<slug>.webp`，由工具生成。
- 逐图尺寸、字节数与 SHA-256：`catalog/<char>/manifest.json` 及其 `docs/public/catalog/<char>/manifest.json` 副本。
- Worker 精确允许路径：`catalog/releases.json`，schemaVersion 2，只保存角色、URL、R2 key 和 MIME，不固定远端文件大小或哈希。

新增图片时，把对应 WebP 和 PNG 放进上述位置，在 `asset-names.json` 中登记中文名，并在当前页面或页面数据中引用 slug。校色、修正输出格式等不改变方案的更新可替换未归档的同名 WebP 和 PNG。方案变更时按上节归档。`catalog/legacy-ids.json` 仅保存这次迁移的旧 ID 对照，不参与页面渲染。站点不再制作或提供 ZIP 原图包。

完成添加或替换后执行：

```sh
python3 tools/build-local-catalog.py
python3 tools/build-thumbs.py
npm run check:local
npm run build
npm run check:site
```

原始 PNG 已替换时，可按明确清单无损重建对应网页 WebP（长边超过 2048 px 时等比缩至 2048 px，与其余网页图一致；保留透明度，不改原图及未选中的 WebP）：

```sh
python3 tools/build-local-catalog.py --refresh-web bunny/daggers-front-latest bunny/daggers-back-latest
```

此选项只接受已存在的网页图及同名原图，所有选项通过校验后才写入；随后仍须执行缩略图和站点检查。

若图片用于尺寸标尺，还须核对该图的测量取点与源哈希，并更新 `catalog/<char>/` 下的对应测量 JSON。构建会据此生成以 `-latest.svg` 结束的标尺；不能把旧坐标直接套给新图。

`build-local-catalog.py` 校验稳定命名和原图存在性，重建本地清单，不需要来源映射、不制作资料包。`build-thumbs.py` 重建当前缩略图并移除废弃缩略图。`check:local` 核对网页图、PNG 与标尺的实际字节、尺寸元数据及 SHA-256。`ReleaseImage` 保持点击/键盘放大、原始尺寸切换、Esc 关闭、焦点恢复与原图链接。

## 检查与发布边界

`npm test` 运行 Worker、目录、页面与测量辅助函数、搜索、构建器、站点检查器及发布流程的离线测试。`npm run build` 校验允许路径并构建静态站。先构建，再运行 `npm run check:site`；它检查链接与旧锚点跳转、当前图片覆盖、原图完整性、稳定文件名、图注、方向、配色、外部资源和搜索。A1/A2 检查清单和页面引用，不再冻结某批图片哈希。`python3 tools/check-site.py --rules R1,R2` 可缩小规则范围；`--pages /characters/bonnie/weapon` 可缩小页面扫描范围，全局清单检查仍覆盖全仓。

授权发布到指定目标后，先检查远端计划，再应用图片替换。下面各条 Cloudflare 命令均需追加 `--credentials <本地凭据文件> --email <账户邮箱>`；不要将实际凭据写入文档或日志：

```sh
python3 tools/cloudflare-local.py preflight
python3 tools/cloudflare-local.py publish              # 默认 --dry-run，只读远端并输出 JSON Lines 计划
python3 tools/cloudflare-local.py publish --apply       # 上传原图；此命令会写 R2
python3 tools/cloudflare-local.py publish-film          # 只核对两档影片并列出计划
python3 tools/cloudflare-local.py publish-film --apply  # 仅上传缺少的影片，读回校验，拒绝覆盖同名不同内容
python3 tools/cloudflare-local.py publish-head         # 预检头部建模原图与浮点数据
python3 tools/cloudflare-local.py publish-head --apply # 只传缺少的文件，逐件读回校验
python3 tools/cloudflare-local.py dry-run               # Worker 部署预检
python3 tools/cloudflare-local.py deploy                # 此命令会部署 Worker/静态站
```

`publish` 逐图核对本地清单的 SHA-256 与字节数，不要求 `contentReady: true`，因此支持审阅站。缺失对象直接上传；内容相同则跳过。替换已有对象前，先把远端旧字节保存到 `x_ops/design/characters/<char>/history/<去掉-latest的slug>-<UTC YYYYMMDDTHHMMSSZ>.png`，读回验证后再覆盖当前对象，并读回验证新内容。这些 R2 对象备份仅供恢复，Worker 不提供该前缀的读取入口。站内「往期档案」另用登记过的资料和独立页面。大于 50 MB 的 PUT 使用 `wrangler r2 object put --remote`。每张图独立输出状态，任一失败最终返回非零。同一角色的发布须串行执行；若历史时间戳已存在，工具拒绝覆盖，保留远端当前对象。

`deploy` 保留生产就绪检查：`check:release` 在 `contentReady` / `releaseReady` 为 false 时仍拒绝。审阅部署需在另外授权的发布流程中使用已验证的目标；不要为放行审阅站修改就绪标志。`preflight(client)`、`Client`、`credential` 和 `wrangler` 保持供外部包装器调用的接口。凭据不进入仓库、日志或报告。

Worker 只读清单中的精确 R2 对象路径，仅接受 GET/HEAD，不提供任意键读取或列表接口。原图 ETag、修改时间与长度来自当前 R2 对象，匹配条件请求返回 304。原图、静态角色图与缩略图使用 `public, max-age=60, must-revalidate`，允许同 URL 更新生效。

## 新增角色

选择符合 `[a-z0-9]+(?:-[a-z0-9]+)*` 的 `<id>`，为同一角色在以下位置使用相同目录名；新增角色只需要数据、页面和图片，不需要修改注册表、组件或配置代码。`test/fixtures/fixture-character/` 是可运行的完整示例。

在 `docs/.vitepress/data/<id>/` 放入：

- `character.json`：必填的 `name`、`role`、`order`、`portrait`、`pages`；`portrait` 是卡片图片 ID，须属于本角色集合、有缩略图，不能用画师原稿。`pages` 按阅读顺序保存非主页的完整路径和标题，主页自动排在第一项。
- `home.json`：主页图签（`scene`、`three`、`tpose`、`line`、`card`；`card` 放竖幅角色卡，手机上整张显示、不裁切）、图片 ID、事实、色片、最新列表、状态和章节。`updated` 会印在资料库首页，须在 `allowedDates` 中。色片只能在 `swatch`（`orange`、`red`、`white`、`black`）和 `color`（六位十六进制颜色）中选择一个字段。
- `layers.json`（可选）：`chapter` 指向主页章节，`noun` 和 `wear` 提供层级卡片用词，`items` 保存层号、名称、页面路径、三视及 T 姿四视图片 ID、说明和事实。层号须为不重复的整数；没有此文件时不建立层级页。T 姿四视（`tpose`）可选：只画一种站姿的角色（机甲、动物）省略它，层页用 `AssetImage` 自己排四视，不放 `<LayerTpose>`。
- `asset-names.json`：图片 ID 到展示名称的映射，须恰好覆盖该角色清单及其画师原稿；不同角色可以使用相同的普通图片 ID。
- `anchor-map.json`：`stubs` 保存跳转桩的目标与标题，`anchors` 保存完整旧路径及锚点到新目标的映射；没有跳转时两项都写空对象。
- `display-text.json`：测量数据原文到展示文字的精确映射，以及可选的 `@labels` 视角名称；无需替换时写空对象。
- `site-check.json`：只含 `allowedDates`、`forbiddenWords` 和 `fixedCaptions`，数据角色也必须提供。检查器从 `character.json` 取页面标题、`anchor-map.json` 取跳转桩、`home.json` 的 `highlights` 取最新列表。

在 `docs/characters/<id>/` 添加 Markdown 页面，使用 `layout: CharacterPage` 和 `pageType: home | layer | reference | stub`。层级页另填数据中存在的 `layer`，参考页填 `category`，跳转桩设置 `search: false` 并写入锚点映射。主页使用 `releaseReady: false`，英雄区状态为 `本地审阅版，不是生产发布`。只有 `docs/characters/<id>/index.md` 存在时才出现首页卡片和「角色」菜单入口，按 `order` 升序、同序按 ID 排列；只有数据的角色也会加载和校验。

把网页 WebP 放在 `docs/public/characters/<id>/`，同名原始 PNG 放在 `.release/<id>/`。画师原稿使用 `docs/public/characters/origins/<id>-original-latest.webp` 与 `.release/origins/<id>-original-latest.png`；`OriginNote` 链接到原稿档案内对应的角色，原稿不加入现行页灯箱。页面路径和层级路径须在本角色的 `/characters/<id>/` 下，所有引用的图片 ID 都须存在。

准备好原图后运行：

```sh
python3 tools/build-local-catalog.py
python3 tools/build-thumbs.py
npm run archive:pin -- origins origins/<id>-original-latest   # 将 <id> 替换为新增角色 ID
npm test
npm run build
npm run check:local
npm run check:site
```

清单自动生成在 `catalog/<id>/` 与 `docs/public/catalog/<id>/`。如需测量标尺，再提供 `catalog/<id>/body-measurements.json` 和可选的 `garment-measurements.json`（依赖同角色的身体数据）；构建工具会遍历各角色，没有测量文件的角色会跳过。

Fixture 集成测试在独立临时副本生成小图并运行上述流程，对照新增前后的 Bunny 正文。无 `.release/bunny` 的克隆仍可运行 `npm test`：测试用 `build-local-catalog.py --root` 在独立目录生成 Fixture 清单，再将生成记录并入临时站点；Bunny 的已有清单保持原样，仅跳过依赖完整原图的 `check:local` 和 `check:site`，并输出原因。

## 目录

```text
docs/.vitepress/            # 配置、角色注册表与可复用组件
docs/.vitepress/data/<id>/  # 每个角色的页面数据与检查期望
docs/.vitepress/data/base-bodies/ # 全家族通用素体结构数据与图名
docs/standards/             # 通用规范与四档通用素体详情页
docs/characters/<id>/       # 各角色主页、内页与跳转桩
docs/history/               # 独立归档页和分类目录
docs/story/                 # 主线、漫画阅读页和迁移入口
docs/public/books/          # 彩漫阅读图和缩略图
docs/public/characters/     # 清单中的 WebP 与派生标尺
docs/public/site/thumbs/    # 自动生成的 -latest 缩略图与索引
catalog/<id>/               # 自动生成的角色清单及可选测量数据
catalog/base-bodies/        # 共享通用素体清单
catalog/origins/            # 共享画师原稿清单
tools/                      # 构建、完整性校验、本地预览与发布工具
tools/site_check/           # 构建后站点检查（check:site）
worker/                     # 静态站与受清单约束的 R2 入口
.release/<id>/              # 角色本地原图（不进 Git）
.release/origins/           # 各角色的画师原稿（不进 Git）
test/fixtures/fixture-character/ # 可运行的新增角色示例，不参与真实站点构建
```

软件保留原 [Apache-2.0 LICENSE](./LICENSE)。该许可不自动授予 Bunny 角色、美术、名称、商标及相关 IP 的转载、改编、再分发或商业使用权。
