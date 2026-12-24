# Gemini Starlight · 行走样片

角色设计来自 ZipZipPipe（Bilibili），依照用户提供的原画进行 Q 版二创，遵循仓库的 [CC BY-NC-SA 4.0 许可](../../LICENSE)。仅供非商用。

![左侧 A 版星星眼，右侧 B 版日常表情](faces.gif)

![B 版表情特写，从左到右依次为日常、好奇、浅笑、露虎牙和眯眼笑](expressions.png)

左右共用同一套 16 帧步伐。[A 版](walk.webp) 保留星星眼和单眼笑。[B 版](walk-calm.webp) 使用原画中的粉金异瞳和椭圆瞳孔，默认放松嘴角。96 帧里有 54 帧保持自然闭嘴，其中 3 帧眨眼。开心时眼睛短暂闪出星光。

运行 `npm ci` 后，执行 `npm run calm` 可生成 [B 版基础精灵表](walk-calm.png)、透明动画、表情特写和 A/B 对比。对比使用随仓库提供的 A 版精灵表。

## A 版与 v1.0.2

![左侧 v1.0.2，右侧 16 帧样片](compare.gif)

两侧按相同尺寸与步频播放，下方刻度模拟地面向后移动。每轮步伐 720 ms。表情每六轮步伐循环一次，共 96 帧、4.32 秒。[透明动画](walk.webp) 每帧 45 ms，GIF 交替使用 40 和 50 ms。

- `walk.png` 是抿嘴笑的基础步态，透明 4 × 4 精灵表，每格 444 × 444，按从左至右、从上到下的顺序播放。显示尺寸为 148 × 148，鞋底基线约为 y = 144。
- `expression.mjs` 只在眼睛和嘴巴的局部切换画稿，沿用躯干的位置和转角。动图里有抿嘴、微张嘴和露虎牙三种嘴型，以及眨眼与单眼笑。
- [笑脸主体](joy.png) 与[四肢和尾巴](model.png) 由内置 ImageGen 绘制，详见[制作说明与提示词](art-direction.md)。`motion.mjs` 保持头部、长发、肩颈、上身和裙摆在同一张画中，控制肩部摆动、腿部关节、鞋底接触点和尾巴。头发和衣摆随躯干一起运动。
- 在本目录用 Node 22.12+ 执行 `npm ci` 和 `npm run build` 可重建并检查精灵表。单帧 45 ms，整轮 720 ms，按插件巡逻速度每轮前进 400 / 5.5 个画布单位。
- 执行 `npm run preview` 可从 A 版精灵表与保留的 `walk-v1.0.2.png` 重建对比 GIF 和透明 WebP。

[查看 16 帧透明精灵表](walk.png)

## v1.0.3 正式主题

深浅色对话页均采用 B 版。首页与停下时的六张动作图沿用原版。每趟走 3.96 秒，播放样片的前 88 帧，覆盖全部七种表情组合。样片末尾另有 8 帧自然表情，供独立循环。

在 v1.0.3 标签的本目录运行 `npm ci`、`npm run calm`、`npm run pack`、`npm run showcase`，依次安装依赖、生成 B 版、更新两份 SVG 里的步态与表情素材、重建 18 秒输入框巡逻 GIF。预览用模拟输入框展示插件中的精灵与时间线。

## v1.0.4

在 v1.0.4 标签中，[打字样片](../actions/typing/README.md) 重建后，从本目录运行 `node pack-typing.mjs` 再运行 `npm run showcase`。正式六幕为 480 拍，每拍 45 ms，共 21.6 秒。打字占第 88 至 239 拍，按 7 秒样片各帧的相对时长分配 6.84 秒。回程从第 288 拍开始，步态从第一帧重新起步。

## v1.1.0 六幕巡逻

[v1.0.4.svg](v1.0.4.svg) 保留旧版深色 SVG 中的步态、表情、打字精灵表和星空装饰，供 [source.mjs](source.mjs) 读取。更新这些原稿时，`npm run pack` 和 `node pack-typing.mjs` 只改本目录的素材副本。

在仓库根目录使用 Node 22.12+。已有[首页](../home/README.md)和[星灵](../actions/spirit/README.md)成片时，下面两行即可重建双模式输入框 SVG、同步首页 WebP 和三份预览 GIF。

```sh
npm ci --prefix studies/walk-16
node studies/walk-16/release.mjs
```

[release.mjs](release.mjs) 校验成片逐帧时长和循环标记，把猫娘与星灵的透明帧分别排成内嵌 WebP 精灵表。输入框按共用时间线逐帧切换，减少动态效果时停在打字坐姿。单独重建输入框 GIF 可在本目录运行 `npm run showcase`。如改动星灵原稿，请先运行 `npm run showcase -- --study`，再重建首页和插件资源。
