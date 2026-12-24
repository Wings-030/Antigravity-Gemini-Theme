# Gemini Starlight · 行走样片

角色设计来自 ZipZipPipe（Bilibili），依照用户提供的原画进行 Q 版二创，遵循仓库的 [CC BY-NC-SA 4.0 许可](../../LICENSE)。仅供非商用。

![左侧 v1.0.2，右侧 16 帧样片](compare.gif)

两侧按相同的画布尺寸与步频播放，下方刻度模拟地面向后移动。GIF 每对帧使用 40 / 50 ms，两帧合计 90 ms，整轮 720 ms。[透明动画](walk.webp) 每帧精确为 45 ms。

- `walk.png` 是透明 4 × 4 精灵表，每格 444 × 444，按从左至右、从上到下的顺序播放。显示尺寸为 148 × 148，鞋底基线约为 y = 144。
- `art.mjs` 绘制肢体、服装、头发和尾巴。头部使用内置 ImageGen 生成的 `head.png`。保持画面左眼粉、右眼金、右侧三颗星发饰、闭嘴浅笑与不对称服装。原画 JPEG 不随样片分发。
- 在本目录用 Node 22.12+ 执行 `npm ci` 和 `npm run build` 可重建并检查精灵表。单帧 45 ms，整轮 720 ms，按插件巡逻速度每轮前进 400 / 5.5 个画布单位。
- 这是独立试作，尚未替换主题中的 8 帧动画。确认效果后再接入深浅色 SVG。
- 执行 `npm run preview` 可从精灵表与仓库 v1.0.2 的 `assets/chat-column-dark.svg` 重建对比 GIF 和透明 WebP。

<details>
<summary>头部绘制提示词</summary>

Use case: identity-preserve, reference edit. My attached original character illustration is the sole model sheet. Draw one isolated full HEAD PART on transparent alpha for a high-quality detailed chibi sprite rig. EXACTLY trace this character's features and costume details from my image, keep the same drawing style. Preserve her expression, small CLOSED gentle smug cat smile, calm slightly half-lidded catlike eyelashes, jewel-pink iris on viewer LEFT and golden yellow iris on viewer RIGHT. Her irises are solid different colors and small glints like the reference. Face mostly forward turned just slightly toward screen right. Chibi round face, slightly larger eyes. Her periwinkle BLUE-violet hair with fine luminous cyan and lilac cel highlights has two small symmetrical coiled side buns behind the ears, smooth curved long bangs, little tapered cheek wisps, two pointed blue cat ears with pink and white tufts, and ONE ahoge arcing once to the viewer right. Match precisely the original hair ornament in front of the RIGHT bun: a prominent four-pointed star with gold rim and multicolor FACETED BLUE CYAN PURPLE MAGENTA interior, longer bottom point, plus TWO tiny gold-edged four point purple stars, one directly below each side of that star. Keep her little dangling star earring. No changes of design or colors. Reproduce the lovely delicate dark-indigo ink linework and elegant intricately shaded anime cel painting of the reference. This sprite layer must be ONLY the floating head ending at chin, with both buns, NO long back hair, NO body, NO neck, NO hands or fingers anywhere, no floating decorations or background. Complete silhouette with all ear tips and ahoge intact, framed in square with clear padding. Transparent background.

</details>
