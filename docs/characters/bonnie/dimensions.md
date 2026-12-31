---
layout: CharacterPage
pageType: reference
category: 尺寸
title: 图面尺寸
sidebar: false
aside: false
---
# 图面尺寸 {.bunny-sr-only}
<span id="v2-·-图面尺寸与比例"></span>
<span id="人物与武器统一尺寸"></span>

[头部建模 · 逐层八视图](/characters/bonnie/head-model) 可对照光头与发冠的轮廓，查看各层发束和五官的可见范围。

## 身体尺寸 {#body-dimensions}
<span id="current-body-measurements"></span>

资料为二维投影，不作为衣物成品尺寸或穿鞋后身体总高。[下载身体测量表（JSON）](/catalog/bonnie/body-measurements.json)

::: info 图面比例与实际设定
**H** 是可见发冠最高点至赤脚地面的图面高度；**h** 是可见发冠至下颏的头高，包含发量，不另估被头发遮住的颅顶。头身比为 H ÷ h。

记录的是原图像素与占 H 的比例，**厘米身高未设定**。肩、腰、胯和胸部宽度是指定水平线上的可见投影，不是骨骼尺寸或胸腰臀围。正面衣物胸宽取基础文胸杯外缘的指定截面，不计外侧腋前肤线，也不是最大裸胸宽或杯码。图面躯干段与腿长的起止点见各项定义。
:::

选择视角查看同一张原图上的标尺与读数。表中的“—”表示遮挡或无法可靠取点，未用其他视角补值。近似取点的容差只表示线宽与选点范围，不代表统计精度。

<BodyMeasurements :data="measurements" />


## 服装尺寸 {#garment-dimensions}

白色内搭与红色短裤以当前第一层图面读数为参照。夹克采用**前长后短**：前襟略盖白衣，后中露出窄白边，侧摆连续斜切。先看设计目标，再用下方标尺核对各图的实际偏差。

第一层图面读数用于比较衣层位置，不设合格区间。

核对夹克时，在同一张图上比较白衣下摆与夹克前襟尖。前端盖量 D 高于设计范围，正面露腰空间 J2 小于设计下限，这两处仍待复核。切换下方标尺的视角，可查看对应原图的取点和读数。

[下载服装测量表（JSON）](/catalog/bonnie/garment-measurements.json) · [查阅往期测量记录](/history/character-studies#bonnie-measurements)

<GarmentMeasurements :data="garments" />


## 武器尺寸 {#weapon-dimensions}
<span id="assassin-daggers-dimensions"></span>

图面估读 **H0=2199 px**，对应正面身体图的可见发冠至赤脚地面（y=74→2273）；同图头高 **h0=337 px**。H0 是统一设计单位，不含护目镜和鞋底，厘米身高未设定。

整长设计目标为角色右侧墨黑匕首约 **0.225 H0**、角色左侧骨白匕首约 **0.263 H0**。各段长度与正面宽度按并列正面母版的比例分别换算，两把握柄段统一按四指戴手套抓握与正反手切握比例设定。

| 外观尺寸 | 角色右 · 墨黑 | 角色左 · 骨白 |
| --- | --- | --- |
| 整件总长（设计目标） | 0.225 H0 | 0.263 H0 |
| 刃部轴向段 | 约 0.128 H0 | 约 0.157 H0 |
| 护手中央段 | 约 0.012 H0 | 约 0.017 H0 |
| 红领段 | 约 0.004 H0 | 约 0.004 H0 |
| 可见握柄段 | 约 0.058 H0 | 约 0.055 H0 |
| 柄尾轴向段 | 约 0.022 H0 | 约 0.030 H0 |
| 刀身最大正面截宽 | 约 0.024 H0 | 约 0.025 H0 |
| 护手横向总宽 | 约 0.037 H0 | 约 0.040 H0 |
| 握柄最大正面截宽 | 约 0.023 H0 | 约 0.024 H0 |
| 刀身侧厚 / 握柄侧深 | 仅示轮廓，未标定 | 仅示轮廓，未标定 |

细分比例来自[并列正面母版](/characters/bonnie/weapon#design)（2496 × 1664）。墨黑、骨白两把匕首的图面整长分别约为 1184 px 和 1308 px，握柄连同柄尾分别占整长的 35.9% 和 32.3%。两把握柄的正面截宽分别为 119 px 和 118 px。窄侧视用于对照轮廓，刀身侧厚和握柄侧深没有独立标注。

总长取刀尖至柄尾端点的直线距，各接缝向同一长轴投影。刀身与握柄宽度取垂直长轴的同一截面，护手横向总宽另计刃口侧不对称翼形外伸范围。

[下载双匕首尺寸 JSON](/catalog/bonnie/dagger-dimensions.json) · [人物持握与后腰错层硬壳双鞘携行](/characters/bonnie/weapon#carry)

### 携行背面与多视角核对 {#dagger-figure-observations}

[携行背面原图](/media/bonnie/daggers-back-latest.png)的原生画布为 1664×2496。双匕首收纳于背后黑色裤腰皮带上的前后错层哑黑硬壳双短鞘中：后中红色裤袢两侧各有一只带银色铆钉的哑黑皮带卡扣，骨白硬鞘在外、墨黑硬鞘在内浅 X 交叉，鞘口可见橙色拇指快拔锁扣，外壳几何视窗露出骨白刃脊红线与墨黑微链细节。

在侧面、背面和 T 姿的两侧与背面图中，鞘底都收在红短裤裤脚上方，双鞘没有伸出臀部外轮廓。

- **站姿正面**：两把斜向握柄仅穿过裸腰与前景蓬松橙袖之间的白缝并自然隐入前景橙袖之后，胯外无刀尖探出。
- **T 姿正面**：无袖遮挡下对称露出两处上翘柄尾，画面左为墨黑切面橙点柄尾，画面右为骨白白嵌条握柄与紧凑六角战术尾环。
- **角色右侧面与 T 姿角色右侧面**：后腰皮带卡扣与紧贴臀线的超薄叠层哑黑硬鞘保持统一高度与薄度，近侧上翘为墨黑切面橙点握柄。
- **T 姿角色左侧面**：与角色右侧面严格对称的贴臀薄鞘厚度与皮带卡扣，上方近侧为骨白白嵌条握柄与紧凑六角战术尾环。

<script setup>
import BodyMeasurements from '../../.vitepress/theme/components/BodyMeasurements.vue'
import measurements from '../../../catalog/bonnie/body-measurements.json'
import GarmentMeasurements from '../../.vitepress/theme/components/GarmentMeasurements.vue'
import garments from '../../../catalog/bonnie/garment-measurements.json'
</script>
