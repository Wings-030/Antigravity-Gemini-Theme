# 第三幕 · 编译通过，接住这颗星！✨

![左边是侧身初稿，右边是正面托星](angle.gif)

左边是侧身初稿，右边是正面版。两边的起跳、最高点和落地时间一致。

![在模拟输入框上用 148 方格回放](rail.gif)

[对比 v1.0.4](compare.gif) · [全程透明 WebP](celebrate.webp) · [半速检查](slow.webp) · [148×148 姿势](actual.webp) · [完整精灵表](sequence.png)

|正面长发主体|腾空关键帧|
|---|---|
|![长发主体](../front/art/drape.png)|![最高点的完整构图](art/key.png)|

原始角色设计来自 ZipZipPipe（Bilibili）。遵循 [CC BY-NC-SA 4.0](../../../LICENSE)，仅限非商用二创。

## 动作与重建

[motion.mjs](motion.mjs) 使用[正面共用画稿与关节控制](../front/README.md)。0–6 帧下蹲后摆和蹬地，7–23 帧起跳至触地。抬手时两肘前收，星星在两掌间亮起。空中一腿收膝，另一腿先伸向地面。24–32 帧缓冲、回弹、眯眼笑和复位。腾空段每帧 40 ms，髋部轨迹为 y = 93 − 132t(1 − t)，最高点上升 33 个画布单位。全程 33 帧共 2160 ms。

[正面托星初稿](art/front.png)仍提供局部手势、四角星和笑脸。保留[侧身原画](art/apex.png)、[分层稿](art/lift.png)和[上一稿完整脚本](https://github.com/Wings-030/Antigravity-Gemini-Theme/tree/59b2a0d024d67390027da6de691f6fa153e9096a/studies/actions/celebrate)。在仓库根目录安装行走研究的锁定依赖后运行以下命令。最后一条只用于对比两个朝向，需要本地 Git 历史包含 59b2a0d。

```sh
node studies/actions/celebrate/build.mjs
node studies/actions/celebrate/rail.mjs
node studies/actions/celebrate/angle.mjs
```
