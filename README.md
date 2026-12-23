# Gemini Starlight — Antigravity UI Theme Plugin ✨🐱💜

A paired **Dark & Light** starry Gemini UI theme plugin for **Google Antigravity**, featuring watercolor celestial nebula wallpapers, WCAG AA verified syntax highlighting, and an **animated chibi Gemini Catgirl** with her **floating star-spirit pet** right above your composer.

一套为 **Google Antigravity** 打造的成对**深色 + 浅色星空 Gemini 主题插件**：左右边缘柔和渐隐的水彩星云背景、经过 WCAG AA 对比度校验的配色与代码高亮，以及在输入框上方打字、蹦跳并伴随漂浮星灵小宠物晃动的动态 Q 版猫娘！

> **形象来源与版权声明 / Character Attribution:**
> 本主题中的 Q 版猫娘角色形象为基于原作者 **ZipZipPipe**（Bilibili）创作的 **Gemini 拟人猫娘形象** 进行的非商用二次创作。本仓库遵循 **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议开源，**严禁用于任何商业用途**。详情请见 [Credits & License](#credits--license--鸣谢与开源协议)。

---

## Preview / 效果预览

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="Animated Chibi Gemini Catgirl and Floating Star-Spirit Pet Patrolling Across the Composer" width="600" />
</p>

| Dark Mode (`Gemini Starlight`) | Light Mode (`Gemini Starlight`) |
| :---: | :---: |
| ![Gemini Starlight Dark](previews/gemini-starlight-dark.gif) | ![Gemini Starlight Light](previews/gemini-starlight-light.gif) |

> **Note on animation formats / 关于动图格式说明：** Antigravity 主题引擎原生支持动态 `.webp` 与动态 `.svg`（CSS `@keyframes`，支持系统减少动态效果设置），不支持直接加载 `.gif`。因此主题插件内部使用高清动态 `.webp`（首页）与动态 `.svg`（对话页）驱动猫娘与星灵小宠物的流畅动画，同时在 `previews/` 目录下提供 `.gif` 动图预览，方便展示与分享。

---

## Features / 特性

- **Paired Dark & Light Modes** (`Gemini Starlight`): Switch seamlessly between deep midnight cosmos (`#0b0e1d`) and airy pastel lavender twilight (`#f6f5fa`) under one unified preset name.
- **Full Surface Coverage & Desktop-Pet Patrol Animation (`v1.0.0`)**:
  - **Chat Column (`wallpapers.chatColumn`)**: Aspect-ratio-safe animated `.svg` (`preserveAspectRatio="xMidYMax meet"`) anchored directly along the top edge of your chat composer. Features an **18-second seamless 6-act desktop-pet patrol** across the input box with **12 custom chibi sprites** (8 catgirl poses + 4 star-spirit pet poses):
    1. **Rightward Patrol Run** — Catgirl jogs cheerfully from left to right across the composer while her floating star-spirit pet zooms behind her.
    2. **Cozy Laptop Coding** — Stops on the right to type on her glowing Gemini star laptop with playful winks.
    3. **Starry Celebration** — Joyful hop and proudly holding up a glowing four-pointed Gemini star.
    4. **Leftward Patrol Run** — Turns around (keeping canonical heterochromatic eyes!) and jogs back across the composer chasing her zooming pet.
    5. **Cozy Stretch & Nap** — Stops on the left for a cute `> ▽ <` stretch while her pet curls into a blissful sleepy mochi loaf (`u ω u`).
    6. **Joyful Finale** — Perks up with a happy hop and cheerful peace sign before patrolling again!
  - **Home (`wallpapers.home`)**: 60-frame animated `.webp` featuring watercolor starry nebula edges, twinkling four-pointed Gemini stars, and the patrolling chibi Gemini Catgirl + bouncing star-spirit pet.
  - **Chat Background (`wallpapers.chat`)**: Watercolor starry nebula framing the left/right edges with a clean, distraction-free center for maximum reading comfort.
- **Accessible & Readable**:
  - All body text, primary controls, links, status tokens, and code comments meet or exceed **WCAG AA** contrast ratios.
  - Respects `@media (prefers-reduced-motion: reduce)` in SVG animations.

---

## Installation / 安装方式

Copy the plugin directory into your global Antigravity plugins folder (`~/.gemini/config/plugins/`):

### Windows (PowerShell)

```powershell
$target = "$env:USERPROFILE\.gemini\config\plugins\antigravity-gemini-theme"
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Recurse -Force plugin.json, README.md, LICENSE, themes, assets -Destination $target
```

### macOS / Linux

```bash
mkdir -p ~/.gemini/config/plugins/antigravity-gemini-theme
cp -R plugin.json README.md LICENSE themes assets ~/.gemini/config/plugins/antigravity-gemini-theme/
```

> Avoid symlinking files outside the plugin directory — Antigravity drops wallpaper assets whose paths resolve outside the plugin root.

### Apply the Theme / 启用主题

1. Open Antigravity and go to **Plugins / Customizations** → **Gemini Starlight** → click **Apply** under **Themes** (or open **Settings → Appearance → Preset** and select **Gemini Starlight**).
2. Toggle between Dark and Light appearance to preview both paired modes.
3. Open **New chat** (Home) and any **Conversation** (Chat) to see all animated surfaces in action!

---

## Directory Structure / 目录结构

```text
antigravity-gemini-theme/
├── plugin.json                        # Plugin manifest
├── LICENSE                            # CC BY-NC-SA 4.0 & character attribution
├── themes/
│   ├── gemini-starlight-dark.json     # Paired Dark mode palette, syntax & wallpapers
│   └── gemini-starlight-light.json    # Paired Light mode palette, syntax & wallpapers
├── assets/
│   ├── logo.svg                       # Plugin icon
│   ├── home-dark.webp                 # Animated Home wallpaper (Dark)
│   ├── home-light.webp                # Animated Home wallpaper (Light)
│   ├── chat-dark.webp                 # Edge-framed Chat wallpaper (Dark)
│   ├── chat-light.webp                # Edge-framed Chat wallpaper (Light)
│   ├── chat-column-dark.svg           # Animated chibi & pet overlay (Dark)
│   └── chat-column-light.svg          # Animated chibi & pet overlay (Light)
└── previews/
    ├── gemini-starlight-dark.gif      # Animated GIF preview (Dark)
    ├── gemini-starlight-light.gif     # Animated GIF preview (Light)
    └── chibi-pet-showcase.gif         # Animated chibi & pet showcase GIF
```

---

## Credits & License / 鸣谢与开源协议

- **Character Design Origin / 角色形象来源**：本主题中 Q 版猫娘角色的原始形象（Gemini 拟人猫娘）由原作者 **ZipZipPipe**（Bilibili）创作。本项目仅为爱好者向非商用二次创作。
- **License / 开源协议**：本项目遵循 **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议发布，详情见 [LICENSE](LICENSE)。
- **非商用说明 / Non-Commercial Restriction**：
  - 必须保留署名（包括原作者 **ZipZipPipe** 及本仓库来源）。
  - **严格禁止任何形式的商业化使用**（包括但不限于商品销售、品牌联名、广告推广、付费内容、带货变现或其他直接或间接获利行为）。
  - 基于本项目的修改或再创作须采用相同的 **CC BY-NC-SA 4.0** 协议共享。
