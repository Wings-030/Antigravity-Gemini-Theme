# Gemini Starlight ✨ A Starry Theme for Antigravity

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

**Mrrrow! Starlight Patrol, sound off!** 😼

One! Gemini Catgirl, reporting for pair programming duty! Two! …Two? Who left a sleepy little mochi on your chat box? Wake up, star spirit, we're on! 🐾

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="Gemini Catgirl and her star spirit patrol the composer, sit to type, leap with a four-pointed star, race back without mirroring, stretch and yawn, and flash a wink peace sign" width="680" />
</p>

Paint **Google Antigravity** with paired **Dark & Light** watercolor skies. Pick **Gemini Starlight** once for misty lavender by day (`#f6f5fa`) and deep indigo by night (`#0b0e1d`), paired with WCAG AA-checked UI & syntax colors and a full 524-frame animated chibi patrol right above your composer! (๑•̀ㅂ•́)و✧

[Six-Scene Patrol](#-v110--six-scenes-in-216-seconds) · [Home Skies](#home-skies) · [Features](#features) · [Installation](#installation) · [Directory Structure](#directory-structure) · [Credits & License](#credits--license)

> **Character Attribution & Non-Commercial Notice:**
> The chibi Gemini Catgirl is a non-commercial fan adaptation of **ZipZipPipe's** (Bilibili) original Gemini Catgirl design. This repository is licensed under **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** — **strictly non-commercial**. See [Credits & License](#credits--license) for full terms.

---

## 🐾 v1.1.0 · Six Scenes in 21.6 Seconds

Both the **composer patrol** and the **Home sky** now share the exact same **524-frame, 21.6-second** six-scene animation loop:

1. **0.00–3.96s · Tip-tap, off we go!** Tail up, paws to the right with a 16-frame walk cycle and 7 independent expressions! The star spirit dashes after me in a trail of stardust and nearly bumps into my heels.
2. **3.96–10.80s · Clickety-clack!** Kneel, sit down, flip open the starlight laptop, left paw, right paw, then rise smoothly — **110 dedicated frames** with a sneaky wink hidden inside. Did you catch it?
3. **10.80–12.96s · It runs!** I turn to face you and leap with a glowing four-pointed star just for you. Little paws shoot up beside me too — pop, pop, pop! Three tiny hearts. 💜
4. **12.96–16.92s · Hey, we said on three!** I barely reach “one” before my buddy darts left. Watch me turn and give chase with **non-mirrored left-facing artwork** — my berry-pink left eye, honey-gold right eye, and right-side star clip stay true!
5. **16.92–19.44s · Biiig stretch…** Facing forward for a big stretch, a yawn, and a sleepy eye rub — while our speed champion has already curled up into a napping mochi. 💤
6. **19.44–21.60s · Three, two, one, cheese!** A front-facing hop, a wink, and a peace sign! That jolts someone awake just in time to wave. Another lap, meow? ✌️

<p align="center">
  <img src="studies/walk-16/expressions.png" alt="Close-up of Gemini Catgirl's five key expressions: calm, curious, gentle smile, playful fang smile, and starry grin" width="680" />
</p>

---

## Home Skies

| 🌙 Deep Indigo (`Dark`) | ☀️ Misty Lavender (`Light`) |
| :---: | :---: |
| ![Dark Home with the six-scene patrol along a starlight ribbon among deep indigo watercolor clouds](previews/gemini-starlight-dark.gif) | ![Light Home with the six-scene patrol under a misty lavender watercolor sky](previews/gemini-starlight-light.gif) |

**Shooting star challenge!** Look up on Home while I'm typing (~5.2s), then again when I stretch (~17.3s). If you spot both shooting stars, can my little buddy have the second wish? 🌠

> **About Animation Formats:** Antigravity natively renders animated `.webp` and animated `.svg` (CSS `@keyframes` + `prefers-reduced-motion`) for theme wallpapers, and does not load `.gif` directly. The plugin ships crisp animated `.svg` (composer) and 524-frame `1344×756` animated `.webp` (Home) inside `assets/`, while `previews/` stores synced `.gif` demos for documentation and sharing.

---

## Features

- **Paired Dark & Light Modes (`Gemini Starlight`)** — Switch seamlessly between Deep Indigo (`#0b0e1d`) and Misty Lavender (`#f6f5fa`) under a single preset name, with canvas base colors matched cleanly to the watercolor nebula edges.
- **Composer Patrol (`wallpapers.chatColumn`)** — Responsive animated `.svg` using `preserveAspectRatio="xMidYMax meet"` so her shoes stay planted on the top edge of the composer at any window width. Includes the full 524-frame / 21.6s six-scene loop, 16-frame walk with 7 expressions, 110-frame coding sequence, front-facing emotes, non-mirrored turns, and redesigned star spirit interactions.
- **Animated Starry Home (`wallpapers.home`)** — 524-frame (`1344×756`) animated `.webp` running the same 21.6s six-scene patrol along an upper starlight ribbon with twinkling four-pointed stars and two shooting stars, keeping the center clear for new chats.
- **Distraction-Free Chat Backdrop (`wallpapers.chat`)** — Watercolor nebulae and golden star charts softly fade along the left and right edges, leaving the reading and code area crisp and uncluttered.
- **Readability & Accessibility** —
  - Body text, primary buttons, inline code, links, status badges, and syntax highlighting tokens are tuned for **WCAG AA** contrast in both Dark and Light modes.
  - The composer SVG respects `@media (prefers-reduced-motion: reduce)`: when enabled and passed through by the client, Gemini sits calmly with her laptop and star spirit beside her. *(The animated Home `.webp` continues playing.)*

---

## Installation

### 📦 Option 1: Download Release ZIP

1. Download **[antigravity-gemini-theme-v1.1.0.zip](https://github.com/Wings-030/antigravity-gemini-theme/releases/download/v1.1.0/antigravity-gemini-theme-v1.1.0.zip)** (or browse all versions and `.sha256` checksums on [GitHub Releases](https://github.com/Wings-030/antigravity-gemini-theme/releases)).
2. Extract the archive and place the entire `antigravity-gemini-theme/` folder into `~/.gemini/config/plugins/`.
   - **Windows tip:** Paste `%USERPROFILE%\.gemini\config\plugins\` into the File Explorer address bar.
3. Confirm `plugin.json` sits directly inside `antigravity-gemini-theme/`, then [apply the theme](#apply-the-theme).

### 🛠️ Option 2: Install or Upgrade from Source

Clone the repository and run the command for your platform from the repository root to copy the plugin files into Antigravity's global plugins directory (`~/.gemini/config/plugins/`). Running the same command overwrites older versions cleanly.

#### Windows (PowerShell)

```powershell
$target = "$env:USERPROFILE\.gemini\config\plugins\antigravity-gemini-theme"
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Recurse -Force plugin.json, README.md, README.zh-CN.md, LICENSE, themes, assets -Destination $target
```

#### macOS / Linux

```bash
mkdir -p ~/.gemini/config/plugins/antigravity-gemini-theme
cp -R plugin.json README.md README.zh-CN.md LICENSE themes assets ~/.gemini/config/plugins/antigravity-gemini-theme/
```

> Copy the actual files into the plugin directory rather than using symlinks pointing outside it — Antigravity ignores wallpaper assets that resolve outside the plugin root.

### Apply the Theme

1. In Antigravity, open **Plugins / Customizations → Gemini Starlight → Themes** and click **Apply**, or select **Gemini Starlight** under **Settings → Appearance → Preset**.
2. Toggle Dark or Light appearance, open **New chat** to spot the two shooting stars, then open any conversation and look right above the composer.
3. See two little paws tapping away? Yay, we're on the same shift! 😼

---

## Directory Structure

Only the **installable plugin files** (`plugin.json`, docs, `LICENSE`, `themes/`, `assets/`) are needed in `~/.gemini/config/plugins/antigravity-gemini-theme/` and bundled in release ZIPs. The repository also includes `previews/`, `studies/`, and `scripts/` for demos, animation production notes, and reproducible builds.

```text
antigravity-gemini-theme/
├── plugin.json                        # Plugin manifest (v1.1.0)
├── README.md                          # English documentation
├── README.zh-CN.md                    # Simplified Chinese documentation
├── LICENSE                            # CC BY-NC-SA 4.0 license & attribution notice
├── themes/
│   ├── gemini-starlight-dark.json     # Dark palette, syntax tokens & wallpapers
│   └── gemini-starlight-light.json    # Light palette, syntax tokens & wallpapers
├── assets/
│   ├── logo.svg                       # Plugin icon
│   ├── home-dark.webp                 # 524-frame animated Home wallpaper (Dark, 1344×756)
│   ├── home-light.webp                # 524-frame animated Home wallpaper (Light, 1344×756)
│   ├── chat-dark.webp                 # Edge-faded watercolor Chat backdrop (Dark)
│   ├── chat-light.webp                # Edge-faded watercolor Chat backdrop (Light)
│   ├── chat-column-dark.svg           # 524-frame 6-scene animated composer patrol (Dark)
│   └── chat-column-light.svg          # 524-frame 6-scene animated composer patrol (Light)
├── previews/                          # Repo-only showcase GIFs (synced 524-frame previews)
│   ├── chibi-pet-showcase.gif
│   ├── gemini-starlight-dark.gif
│   └── gemini-starlight-light.gif
├── studies/                           # Repo-only artwork, animation studies & build pipelines
│   ├── walk-16/                       # 16-frame walk cycle, expressions & release assembler
│   ├── actions/                       # Typing, celebrate, turn, rest, peace & star spirit studies
│   └── home/                          # Animated Home wallpaper scene & verification scripts
└── scripts/
    └── package_release.py             # Release ZIP & SHA-256 packaging script
```

Curious how the animation was crafted? Check out the [Action Production Log](https://github.com/Wings-030/antigravity-gemini-theme/blob/main/studies/actions/README.md), [Walk & Expressions Study](https://github.com/Wings-030/antigravity-gemini-theme/blob/main/studies/walk-16/README.md), and [Home Sky Build Notes](https://github.com/Wings-030/antigravity-gemini-theme/blob/main/studies/home/README.md).

---

## Credits & License

Original Gemini Catgirl design by **ZipZipPipe (Bilibili)**. This chibi adaptation is a non-commercial fan work licensed under **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)**. See [LICENSE](LICENSE) for full details.

- **Attribution (BY)** — Credit **ZipZipPipe** and this repository.
- **NonCommercial (NC)** — Commercial use is strictly forbidden, including merchandise, brand collaborations, advertising, paid content, and direct or indirect monetization.
- **ShareAlike (SA)** — Distribute adaptations or derivatives under the same **CC BY-NC-SA 4.0** license.
