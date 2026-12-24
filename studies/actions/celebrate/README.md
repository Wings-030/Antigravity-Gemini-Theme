# 第三幕 · 编译通过，接住这颗星！✨

![左边是 v1.0.4 的跳跃和站姿，右边是新的 B 版举星动作](compare.gif)

![在模拟输入框上用 148 方格回放](rail.gif)

[全程透明 WebP](celebrate.webp) · [半速检查](slow.webp) · [148×148 姿势](actual.webp) · [完整精灵表](sequence.png)

|腾空原画|分层主体|
|---|---|
|![双手托起四角星](art/apex.png)|![保留脸、肩颈、头发与衣裙的一体画稿](art/lift.png)|

原始角色设计来自 ZipZipPipe（Bilibili）。遵循 [CC BY-NC-SA 4.0](../../../LICENSE)，仅限非商用二创。

## 原画和动作

- 内置 ImageGen 参考 B 版 calm、joy、全身 key-pose 和屈膝稿画出 1254 方图。双手在脸侧托住同一颗四角星，保留左粉右金眼睛、右侧发饰与虎牙。再由同一原画补绘遮挡的衣领和裙摆。构建直接使用这两张 PNG，原画无需重抽。
- [motion.mjs](motion.mjs) 分离双手和星体，复用行走图集中的腿、尾巴和蓄力时的手臂。按髋、膝、踝角度计算鞋尖轨迹，近腿先收，另一脚先伸向地面。四角星在掌心上方变亮，粒子错开散开，落地后星光继续上浮。发梢与裙摆分别由 [drape.mjs](drape.mjs) 延迟跟随。
- 逐帧编号从 0 开始。0–6 下蹲后摆和蹬地，7–23 起跳至触地，24–32 缓冲、回弹、眯眼笑和复位。腾空段每帧 40 ms，髋部轨迹为 y = 93 − 132t(1 − t)，最高点上升 33 个画布单位。总长 2160 ms，适配 v1.0.4 的第三幕。首尾共用站姿。
- 对照左侧使用 v1.0.4 SVG 的 c-jump 与 c-star 原图，按旧动作时间点插值，在新帧时间上取样。对照与轨道环境为模拟预览，尚未接入正式主题。

## 重建

在仓库根目录使用 Node 22.12+ 和行走研究的锁定依赖。

```sh
npm ci --prefix studies/walk-16
node studies/actions/celebrate/build.mjs
node studies/actions/celebrate/rail.mjs
```

[build.mjs](build.mjs) 检查边界、触地、腾空、恒定加速度、首尾和编码帧时。精灵表按行读取，每格 444×444，6 列，最后 3 格留空。绘制时缩至 148×148，脚底基线 y=144。按 [frames.json](frames.json) 的 ms 时长显示，给**裁切后的方格**加 translateY。[rail.mjs](rail.mjs) 直接回放这个布局。actual.webp 提供不带轨道位移的方格，celebrate.webp 额外预留 44 单位头顶空间，已含位移，不能再叠加。
