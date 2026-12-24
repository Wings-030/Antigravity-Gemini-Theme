# 08 · 首页星空巡逻

猫娘和星灵沿着一条细细的光带横穿星空。她坐下来打字和伸懒腰的时候，抬头能看见流星。

角色原设 ZipZipPipe（Bilibili）。非商用二创，遵循 [CC BY-NC-SA 4.0](../../LICENSE)。

| 深色 | 浅色 |
| --- | --- |
| ![深色首页巡逻](preview-dark.gif) | ![浅色首页巡逻](preview-light.gif) |
| [原尺寸 WebP](home-dark.webp) · [v1.0.4 对照](https://github.com/Wings-030/Antigravity-Gemini-Theme/blob/v1.0.4/previews/gemini-starlight-dark.gif) | [原尺寸 WebP](home-light.webp) · [v1.0.4 对照](https://github.com/Wings-030/Antigravity-Gemini-Theme/blob/v1.0.4/previews/gemini-starlight-light.gif) |

候选包使用本目录的两份首页壁纸和两份预览。两张 WebP 均为 1344 × 756，两张 GIF 均为 640 × 360，保留全部 524 帧及每帧时长。每圈 21.6 秒，按以下时间点查看。

| 时间 | 画面 |
| --- | --- |
| 0–3.96 秒 | 猫娘转向右侧起步，星灵拖着星屑追赶。 |
| 3.96–10.80 秒 | 收脚、坐下、敲键盘。第一颗流星约在 5.2 秒划过。 |
| 10.80–12.96 秒 | 跳跃托星，星灵跟着举爪，爱心升起。 |
| 12.96–16.92 秒 | 独立左向画稿返程，金眼和星形发饰留在画面右侧。 |
| 16.92–19.44 秒 | 伸展、揉眼睛，星灵趴在光带上打盹。第二颗流星约在 17.3 秒出现。 |
| 19.44–21.60 秒 | 眨眼比耶，星灵惊醒挥爪，回到正面站姿。 |

## 重建与复核

在仓库根目录使用 Node 22.12+。如果已安装锁定依赖，跳过第一行即可。

```sh
npm ci --prefix studies/walk-16
node studies/home/build.mjs
node studies/home/review.mjs
```

- [时间线](timeline.mjs) 复用[六幕动作](../actions/patrol.mjs)和[星灵帧表](../actions/spirit/frames.json)。从[共用素材读取器](../walk-16/source.mjs)取得行走和打字帧，不从 GIF 放大角色。
- [场景](scene.mjs) 采用同尺寸的静态水彩背景 `assets/chat-*.webp`，避免旧首页人物和光晕残留。巡逻基线 y=254，角色与水平位移一起缩放至 1.16 倍，保留支撑脚位置。四角星在整圈内按整数周期闪烁。
- [构建](build.mjs) 默认依次生成两种模式。可传入 `dark` 或 `light` 单独重建。构建会检查边界、循环端点轮廓和预乘颜色。每个模式的原始 RGB 帧缓冲约 1.49 GiB，编码还需额外内存。
- [复核](review.mjs) 解码两张 WebP，逐帧检查 y≥304 的区域像素不变，比较首尾帧差与相邻帧差中位数，再从成品导出 GIF。两种格式均检查尺寸、帧时与无限循环标志。这两个脚本只写本目录，保留发布版资源。
