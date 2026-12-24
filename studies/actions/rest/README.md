# 第五幕 · 伸个懒腰，偷偷打个哈欠 💤

![模拟输入框上的正面伸展](rail.gif)

[对比 v1.0.4](compare.gif) · [透明关键帧](art/key.png) · [序列图](sequence.png) · [完整动作](rest.webp) · [半速](slow.webp) · [148 方图](actual.webp)

原设 ZipZipPipe（Bilibili）。仅限非商用二创，遵循 [CC BY-NC-SA 4.0](../../../LICENSE)。

全程 25 帧、2520 ms。[姿态表](motion.mjs) 里左右手错开起落。0–6 帧吸气抬手，7–10 帧闭眼伸展，11–15 帧打哈欠，16–19 帧屈肘揉眼角，20–24 帧睁眼收手。肩线和猫耳略微倾斜，尾尖迟半拍，双脚持续接地。首尾与另两组正面动作共用站姿。

按[共用说明](../front/README.md)安装依赖后，从仓库根目录重建。

```sh
node studies/actions/rest/build.mjs
node studies/actions/rest/rail.mjs
```
