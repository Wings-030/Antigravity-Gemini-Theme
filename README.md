# Gemini Starlight — Antigravity UI Theme Plugin ✨🐱💜

<p align="center">
  <strong>English</strong> | <a href="README.zh-CN.md">简体中文</a>
</p>

Give **Google Antigravity** a watercolor night sky and a **chibi Gemini Catgirl** a little stretch of your composer to patrol! She comes trotting along the top edge with a floating star spirit in tow, gives you a wink, and opens her tiny laptop for a little pair programming. 🐾

One **Gemini Starlight** preset pairs **Light & Dark** modes. Misty lavender by day, deep indigo by night. The patrol takes both shifts! (๑•̀ㅂ•́)و✧

> **Character Attribution & Non-Commercial Notice:**
> The chibi Gemini Catgirl featured in this theme is a **non-commercial fan derivative work** based on the original Gemini Catgirl character design by **ZipZipPipe** (Bilibili). This repository is released under **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** and is **strictly prohibited from any commercial use**. See [Credits & License](#credits--license) for full details.

---

## Preview

### 🐾 v1.0.4 · Tap tap tap… caught you looking! 💻

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="Gemini Catgirl and her star spirit patrol the composer, stopping to type, hop, and stretch" width="600" />
</p>

Watch her [settle in, type and hop back up](studies/actions/typing/typing.webp) in 110 frames. She starts out looking very serious about her rounds. Then comes a tiny “Ooh!” Watch those pink and gold eyes for a pair of four-pointed stars. If you catch her grinning, you’ll spot a little fang, too! ✨

<p align="center">
  <img src="studies/walk-16/expressions.png" alt="Five close-ups of Gemini looking calm, curious, smiling, showing a tiny fang, and beaming with her eyes closed" width="680" />
</p>

<p align="center">
  <a href="studies/walk-16/walk-calm.webp">Watch her walk up close</a> · <a href="studies/walk-16/walk-calm.png">See all 16 frames</a>
</p>

### 🎬 In rehearsal · A little wink just for you!

<p align="center">
  <img src="studies/actions/patrol.gif" alt="Six-scene rehearsal with the new front-facing star jump, sleepy stretch, eye rub and winking peace sign" width="600" />
</p>

The code runs! She faces you and [holds up a four-pointed star](studies/actions/celebrate/rail.gif) ✨ Back from her lap, she [stretches and rubs her eyes](studies/actions/rest/rail.gif). Sleepy? Who, her? [One wink and a peace sign](studies/actions/peace/rail.gif) ✌️

This **21.6-second work in progress** now includes the turns. Watch the [return trip before and after](studies/actions/turn/compare.gif) to see her star clip stay above her golden eye. The [little star spirit](studies/actions/spirit/spirit.webp) races ahead, sends up hearts, then nods off until the next jump! [Compare the two versions](studies/actions/spirit/compare.gif). The new moves are in the preview only. 🐾

[Preview the new Home animation](studies/home/README.md) · [Dark WebP](studies/home/home-dark.webp) · [Light WebP](studies/home/home-light.webp)

### 🌌 Home skies

| Dark Mode (`Gemini Starlight`) | Light Mode (`Gemini Starlight`) |
| :---: | :---: |
| ![Gemini Starlight Dark](previews/gemini-starlight-dark.gif) | ![Gemini Starlight Light](previews/gemini-starlight-light.gif) |

> **A little animation tip** 💫 The v1.0.4 preview shows the full 21.6-second patrol from the download. The plugin uses animated SVG in chat and a 96-frame animated WebP on Home. Install the originals from `assets/` and save the GIFs in `previews/` for sharing!

---

## Features

- **Paired Dark & Light Modes (`Gemini Starlight`)**: Seamlessly switches between deep midnight cosmos (`#0b0e1d`) and airy pastel lavender twilight (`#f6f5fa`) under a single unified preset name.
- **Meet the composer patrol (`wallpapers.chatColumn`)** 🐱
  - **16 walking frames and 7 expressions.** Each frame lasts 45 ms, so a full left–right stride takes 0.72 seconds. Knees lift, arms swing, and her tail swishes as her shoes land on the edge of your composer. Her expressions follow their own rhythm, from a quiet blink to a starry-eyed grin.
  - **Six little scenes in 21.6 seconds.** Guess who leads the way home? (≧▽≦)
    1. **Off we go!** She trots to the right, with her little star spirit bobbing along behind.
    2. **Time to code!** She settles down on the right, opens her starry laptop, and sneaks you a wink between keystrokes.
    3. **Yippee!** Both hands go up as she hops for joy. Little hearts pop up over her buddy. 💜
    4. **Hey, wait for me!** The star spirit doubles back to the left. Now she’s the one playing catch-up!
    5. **Biiig stretch!** She stretches with a happy `> ▽ <` while her buddy curls up into a sleepy mochi ball `u ω u`.
    6. **All charged up!** One last hop, a cheeky pose, and they’re off on another lap! 🐾
  - The animated SVG uses `preserveAspectRatio="xMidYMax meet"` to keep her proportions as the window resizes. Turn on reduced motion and she’ll sit quietly with her laptop and her buddy by her side.
- **Home (`wallpapers.home`)**: 96-frame animated `.webp` featuring watercolor starry nebula edges, twinkling four-pointed Gemini stars, and the patrolling chibi Gemini Catgirl + bouncing star-spirit pet.
- **Chat Background (`wallpapers.chat`)**: Watercolor starry nebula framing the left and right edges with a clean, uncluttered center for effortless readability.
- **Accessible & Readable**:
  - Body text, primary controls, links, status badges, and syntax comments meet or exceed **WCAG AA** contrast thresholds.

---

## Installation

### 📦 Grab the ZIP

1. [Download Gemini Starlight v1.0.4](https://github.com/Wings-030/Antigravity-Gemini-Theme/releases/download/v1.0.4/antigravity-gemini-theme-v1.0.4.zip), unzip it, and put the entire `antigravity-gemini-theme/` folder in `~/.gemini/config/plugins/`. On Windows, paste `%USERPROFILE%\.gemini\config\plugins\` into the File Explorer address bar.
2. Check that `plugin.json` sits directly inside `antigravity-gemini-theme/`, then [apply the theme](#apply-the-theme). Time for her first shift! 🐾

### 🛠️ Install from source

Run the command for your platform from the repository root to copy the files into Antigravity’s global plugins directory (`~/.gemini/config/plugins/`). The same command works for upgrades.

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
│   ├── chat-column-dark.svg           # 16-frame walk and 7 expressions (Dark)
│   └── chat-column-light.svg          # 16-frame walk and 7 expressions (Light)
├── studies/walk-16/                   # Walk and expression artwork, sprite sheets and build scripts
├── studies/actions/                   # Action artwork, sprite sheets, build scripts and six-scene rehearsal
└── previews/
    ├── chibi-pet-showcase.gif         # Composer-top stepping patrol GIF preview
    ├── gemini-starlight-dark.gif      # Dark mode Home GIF preview
    └── gemini-starlight-light.gif     # Light mode Home GIF preview
```

---

## Credits & License

- **Original Character Design**: The Gemini Catgirl character design featured in this theme originates from **ZipZipPipe** (Bilibili). This repository is a non-commercial fan derivative project.
- **License**: Released under the **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)** license. See [LICENSE](LICENSE) for details.
- **Non-Commercial Terms**:
  - **Attribution (BY)**: Credit the original character author (**ZipZipPipe**) and this repository.
  - **NonCommercial (NC)**: Strictly forbidden for any commercial use (merchandise, brand collaborations, paid content, advertisements, or any direct/indirect monetization).
  - **ShareAlike (SA)**: Derivative works must be distributed under the same **CC BY-NC-SA 4.0** license.
