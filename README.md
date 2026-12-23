# Gemini Starlight — Antigravity UI Theme Plugin ✨🐱💜

<p align="center">
  <strong>English</strong> | <a href="README.zh-CN.md">简体中文</a>
</p>

A paired **Dark & Light** starry Gemini UI theme plugin for **Google Antigravity**, featuring watercolor celestial nebula wallpapers, WCAG AA verified syntax highlighting, and an **animated chibi Gemini Catgirl** with her **floating star-spirit pet** patrolling right along the top of your composer.

> **Character Attribution & Non-Commercial Notice:**
> The chibi Gemini Catgirl featured in this theme is a **non-commercial fan derivative work** based on the original Gemini Catgirl character design by **ZipZipPipe** (Bilibili). This repository is released under **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** and is **strictly prohibited from any commercial use**. See [Credits & License](#credits--license) for full details.

---

## Preview

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="Animated Chibi Gemini Catgirl and Floating Star-Spirit Pet Patrolling Across the Composer" width="600" />
</p>

| Dark Mode (`Gemini Starlight`) | Light Mode (`Gemini Starlight`) |
| :---: | :---: |
| ![Gemini Starlight Dark](previews/gemini-starlight-dark.gif) | ![Gemini Starlight Light](previews/gemini-starlight-light.gif) |

> **About animation formats:** Antigravity's theme engine natively renders animated `.webp` and animated `.svg` (CSS `@keyframes` with `prefers-reduced-motion` support), while `.gif` is not supported as a wallpaper asset. The theme plugin uses crisp lossless-alpha animated `.svg` (Chat column) and 96-frame animated `.webp` (Home) internally, and provides matching `.gif` previews under `previews/` for documentation and sharing.

---

## Features

- **Paired Dark & Light Modes (`Gemini Starlight`)**: Seamlessly switches between deep midnight cosmos (`#0b0e1d`) and airy pastel lavender twilight (`#f6f5fa`) under a single unified preset name.
- **Desktop-Pet Patrol Animation (`v1.0.2`)**:
  - **Chat Column (`wallpapers.chatColumn`)**: Aspect-ratio-safe animated `.svg` (`preserveAspectRatio="xMidYMax meet"`) anchored directly along the top edge of the chat composer. Runs an **18-second seamless 6-act patrol** powered by a **true 8-frame alternating Left–Right walk cycle (`~11.1 FPS`)** with knee-bend stride physics, counter-swinging arms, and **18 custom chibi sprites**:
    1. **Rightward Alternating Walk** — Catgirl walks briskly across the composer with full 8-frame alternating footsteps (Contact → Down → Passing → Reach on both left and right legs) while her floating star-spirit pet zooms behind her.
    2. **Cozy Laptop Coding** — Stops on the right to type on her glowing Gemini star laptop with playful winks.
    3. **Starry Celebration** — Joyful hop and proudly holding up a glowing four-pointed Gemini star.
    4. **Leftward Alternating Walk** — Turns around and walks back across the composer chasing her zooming pet.
    5. **Cozy Stretch & Nap** — Stops on the left for a cute `> ▽ <` stretch while her pet curls into a blissful sleepy mochi loaf (`u ω u`).
    6. **Joyful Finale** — Perks up with a happy hop and cheerful peace sign before patrolling again.
  - **Home (`wallpapers.home`)**: 96-frame animated `.webp` featuring watercolor starry nebula edges, twinkling four-pointed Gemini stars, and the patrolling chibi Gemini Catgirl + bouncing star-spirit pet.
  - **Chat Background (`wallpapers.chat`)**: Watercolor starry nebula framing the left and right edges with a clean, uncluttered center for effortless readability.
- **Accessible & Readable**:
  - Body text, primary controls, links, status badges, and syntax comments meet or exceed **WCAG AA** contrast thresholds.
  - Respects `@media (prefers-reduced-motion: reduce)` inside SVG animations.

---

## Installation

Copy the plugin files into your global Antigravity plugins directory (`~/.gemini/config/plugins/`):

### Windows (PowerShell)

```powershell
$target = "$env:USERPROFILE\.gemini\config\plugins\antigravity-gemini-theme"
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Recurse -Force plugin.json, README.md, README.zh-CN.md, LICENSE, themes, assets -Destination $target
```

### macOS / Linux

```bash
mkdir -p ~/.gemini/config/plugins/antigravity-gemini-theme
cp -R plugin.json README.md README.zh-CN.md LICENSE themes assets ~/.gemini/config/plugins/antigravity-gemini-theme/
```

> Do not symlink files outside the plugin root — Antigravity rejects wallpaper paths that resolve outside the plugin directory.

### Apply the Theme

1. Open Antigravity and go to **Plugins / Customizations** → **Gemini Starlight** → click **Apply** under **Themes** (or select **Gemini Starlight** under **Settings → Appearance → Preset**).
2. Switch between **Dark** and **Light** appearance to preview both paired modes.
3. Open **New chat** (Home) and any **Conversation** (Chat) to see the animated wallpapers and composer desktop pet in action.

---

## Directory Structure

```text
antigravity-gemini-theme/
├── plugin.json                        # Plugin manifest
├── README.md                          # English documentation (default)
├── README.zh-CN.md                    # Simplified Chinese documentation
├── LICENSE                            # CC BY-NC-SA 4.0 & character attribution
├── themes/
│   ├── gemini-starlight-dark.json     # Paired Dark mode palette, syntax & wallpapers
│   └── gemini-starlight-light.json    # Paired Light mode palette, syntax & wallpapers
├── assets/
│   ├── logo.svg                       # Plugin icon
│   ├── home-dark.webp                 # 96-frame animated Home wallpaper (Dark)
│   ├── home-light.webp                # 96-frame animated Home wallpaper (Light)
│   ├── chat-dark.webp                 # Edge-framed Chat wallpaper (Dark)
│   ├── chat-light.webp                # Edge-framed Chat wallpaper (Light)
│   ├── chat-column-dark.svg           # 8-frame alternating walk desktop-pet overlay (Dark)
│   └── chat-column-light.svg          # 8-frame alternating walk desktop-pet overlay (Light)
└── previews/
    ├── chibi-pet-showcase.gif         # Composer-top stepping patrol GIF preview
    ├── gemini-starlight-dark.gif      # Dark mode animated GIF preview
    └── gemini-starlight-light.gif     # Light mode animated GIF preview
```

---

## Credits & License

- **Original Character Design**: The Gemini Catgirl character design featured in this theme originates from **ZipZipPipe** (Bilibili). This repository is a non-commercial fan derivative project.
- **License**: Released under the **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)** license. See [LICENSE](LICENSE) for details.
- **Non-Commercial Terms**:
  - **Attribution (BY)**: Credit the original character author (**ZipZipPipe**) and this repository.
  - **NonCommercial (NC)**: Strictly forbidden for any commercial use (merchandise, brand collaborations, paid content, advertisements, or any direct/indirect monetization).
  - **ShareAlike (SA)**: Derivative works must be distributed under the same **CC BY-NC-SA 4.0** license.
