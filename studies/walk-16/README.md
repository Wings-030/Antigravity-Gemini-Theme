# Gemini Starlight · 行走样片

角色设计来自 ZipZipPipe（Bilibili），依照用户提供的原画进行 Q 版二创，遵循仓库的 [CC BY-NC-SA 4.0 许可](../../LICENSE)。仅供非商用。

![左侧 v1.0.2，右侧 16 帧样片](compare.gif)

两侧按相同的画布尺寸与步频播放，下方刻度模拟地面向后移动。GIF 每对帧使用 40 / 50 ms，两帧合计 90 ms，整轮 720 ms。[透明动画](walk.webp) 每帧精确为 45 ms。

- `walk.png` 是透明 4 × 4 精灵表，每格 444 × 444，按从左至右、从上到下的顺序播放。显示尺寸为 148 × 148，鞋底基线约为 y = 144。
- [整体造型](key-pose.png) 和 [动画素材](model.png) 由内置 ImageGen 绘制，详见[制作说明与提示词](art-direction.md)。`motion.mjs` 保持头部、长发、肩颈、上身和裙摆在同一张画中，控制肩部摆动、腿部关节、鞋底接触点和尾巴。头发和衣摆随躯干一起运动。
- 在本目录用 Node 22.12+ 执行 `npm ci` 和 `npm run build` 可重建并检查精灵表。单帧 45 ms，整轮 720 ms，按插件巡逻速度每轮前进 400 / 5.5 个画布单位。
- 这是独立试作，尚未替换主题中的 8 帧动画。确认效果后再接入深浅色 SVG。
- 执行 `npm run preview` 可从精灵表与仓库 v1.0.2 的 `assets/chat-column-dark.svg` 重建对比 GIF 和透明 WebP。

[查看 16 帧透明精灵表](walk.png)
