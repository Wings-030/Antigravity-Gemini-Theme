<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="previews/readme/hero-dark.webp" />
    <source media="(prefers-color-scheme: light)" srcset="previews/readme/hero-light.webp" />
    <img src="previews/readme/hero-dark.webp" alt="Gemini Starlight — Paired Dark & Light Starry Theme & HD Companion for Google Antigravity" width="100%" />
  </picture>
</p>

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="#-hd-60fps-companion--control-center">HD Companion</a> ·
  <a href="#-six-scenes-in-216-seconds">Six-Scene Patrol</a> ·
  <a href="#home-skies">Home Skies</a> ·
  <a href="#features--security">Features</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#directory-structure">Directory Structure</a> ·
  <a href="#credits--license">Credits &amp; License</a>
</p>

<p align="center">
  <strong>Mrrrow! Starlight Patrol, sound off!</strong> 😼<br/>
  One! Gemini Catgirl, reporting for pair programming duty! Two! …Two? Who left a sleepy little mochi on your chat box? Wake up, star spirit, we're on! 🐾
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="previews/readme/patrol-divider-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="previews/readme/patrol-divider-light.svg" />
    <img src="previews/readme/patrol-divider-dark.svg" alt="Transparent animated Gemini Catgirl and star spirit patrolling right across the README" width="760" />
  </picture>
</p>

Paint **Google Antigravity** with paired **Dark & Light** watercolor skies — misty lavender by day (`#f6f5fa`) and deep indigo by night (`#0b0e1d`) — paired with WCAG AA-checked UI & syntax colors, a zero-injection **60fps HD Companion Overlay** synced to official AI Lifecycle Hooks, a built-in **Control Center** (zero system tray clutter), and a **Pure-Static Lite** animated SVG mode built right in! (๑•̀ㅂ•́)و✧

> **Character Attribution & Non-Commercial Notice:**
> The chibi Gemini Catgirl is a non-commercial fan adaptation of **ZipZipPipe's** (Bilibili) original Gemini Catgirl design. This repository is licensed under **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** — **strictly non-commercial**. See [Credits & License](#credits--license) for full terms.

---

## ✨ HD 60fps Companion & Control Center

Built exclusively on Google Antigravity's official plugin primitives (`themes`, `sidecars`, `hooks.json`) — **zero CDP injection, zero `app.asar` patching**:

| Capability | Description |
| :--- | :--- |
| 🎨 **Full-Frame HD Artwork** | Streams 7 full-frame WebP sprite sheets (`222×222 px @ q=92`, zero dropped frames, 3× Retina face expressions) through a local Tauri v2 protocol, paired with a **60fps infinite-resolution procedural vector Star Spirit** (`spirit-rig.js`). |
| 🧠 **Live AI Lifecycle Hooks** | Reacts to your coding session via official `hooks.json`: winks & flashes peace on `SessionStart`, sits down and types on her laptop during `PreInvocation` / `PreToolUse`, leaps with a glowing star & hearts on `Stop`, and patrols or naps when idle. |
| 🎛️ **In-App Control Center (No System Tray)** | Open **Overview → Plugins → Gemini Starlight** (or the **UI Plugins** tab) directly inside Antigravity. Includes an **English / 简体中文** toggle, manual pose lock, scale slider (`70%–140%`), X/Y position nudge, floor glow theme, and show/hide — with **zero Windows system tray icon**. |
| 🪶 **HD & Pure-Static Lite Modes** | Switch anytime inside the Control Center between **HD Companion** and **Pure-Static Lite**: Lite stops the overlay process (0 extra RAM) and automatically hot-swaps `Gemini Starlight` to the native 512 KiB animated SVG patrol with no manual preset switching. |
| 🪟 **Click-Through & Smart Occlusion** | 100% click-through & non-activating (`WS_EX_NOACTIVATE`), never steals focus, stays crisp 100% solid opacity, and **auto-hides instantly** whenever another window covers Antigravity above the pet zone (while staying visible in unobstructed split-screen). |

### Platform Support

| Platform | Experience Included |
| :--- | :--- |
| **Windows 10 / 11** | Full **60fps HD Companion Overlay** + Live AI Hooks + Built-in Control Center + Paired Dark/Light Themes (HD & Lite) |
| **macOS / Linux** | Paired Dark/Light WCAG AA Themes + **Pure-Static Lite** Animated SVG Patrol + Animated Home Skies + Built-in Control Center |

---

## 🐾 Six Scenes in 21.6 Seconds

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="Gemini Catgirl and her star spirit patrol the composer, sit to type, leap with a four-pointed star, race back without mirroring, stretch and yawn, and flash a wink peace sign" width="680" />
</p>

> **HD vs. Pure-Static Lite Quality:** In **HD Companion** mode (Windows), every scene below renders at full `222×222 px` (`q=92`, zero dropped frames) alongside the 60fps vector Star Spirit. In **Pure-Static Lite** mode (cross-platform static SVG), `assets/chat-column-*.svg` is compressed to fit Antigravity's **≤ 512 KiB** `.svg` limit (and `assets/home-*.webp` fits **≤ 4 MiB**), so live static-SVG sharpness appears softer than HD mode.

<table>
  <tr>
    <td align="center" width="33%">
      <img src="previews/readme/scene-1-walk.webp" alt="Scene 1: Tip-tap, off we go" width="136" /><br/>
      <strong>1 · Tip-tap, off we go!</strong><br/>
      <sub><code>0.00–3.96s</code></sub><br/>
      Tail up, paws to the right with 7 independent expressions while the star spirit zooms behind in stardust.
    </td>
    <td align="center" width="33%">
      <img src="previews/readme/scene-2-typing.webp" alt="Scene 2: Clickety-clack coding" width="136" /><br/>
      <strong>2 · Clickety-clack!</strong><br/>
      <sub><code>3.96–10.80s</code></sub><br/>
      Kneel, sit, flip open the starlight laptop, tap away with a sneaky wink, then close up and rise smoothly.
    </td>
    <td align="center" width="33%">
      <img src="previews/readme/scene-3-star.webp" alt="Scene 3: Four-pointed star celebration" width="136" /><br/>
      <strong>3 · It runs!</strong><br/>
      <sub><code>10.80–12.96s</code></sub><br/>
      Turn to face you and leap with a glowing four-pointed star! Pop, pop, pop — three tiny hearts from my buddy. 💜
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="previews/readme/scene-4-return.webp" alt="Scene 4: Non-mirrored left-facing return" width="136" /><br/>
      <strong>4 · Hey, we said on three!</strong><br/>
      <sub><code>12.96–16.92s</code></sub><br/>
      Chase left with dedicated <strong>non-mirrored artwork</strong> — berry-pink left eye, honey-gold right eye, and star clip stay true.
    </td>
    <td align="center" width="33%">
      <img src="previews/readme/scene-5-rest.webp" alt="Scene 5: Big stretch and yawn" width="136" /><br/>
      <strong>5 · Biiig stretch…</strong><br/>
      <sub><code>16.92–19.44s</code></sub><br/>
      Front-facing stretch, yawn, and sleepy eye rub — while our speed champion curls up into a napping mochi. 💤
    </td>
    <td align="center" width="33%">
      <img src="previews/readme/scene-6-peace.webp" alt="Scene 6: Wink and peace sign" width="136" /><br/>
      <strong>6 · Three, two, one, cheese!</strong><br/>
      <sub><code>19.44–21.60s</code></sub><br/>
      A hop, a wink, and a peace sign! That jolts someone awake just in time to wave. Another lap, meow? ✌️
    </td>
  </tr>
</table>

<p align="center">
  <img src="studies/walk-16/expressions.png" alt="Close-up of Gemini Catgirl's five key expressions: calm, curious, gentle smile, playful fang smile, and starry grin" width="680" />
</p>

---

## Home Skies

| 🌙 Deep Indigo (`Dark`) | ☀️ Misty Lavender (`Light`) |
| :---: | :---: |
| ![Dark Home with the six-scene patrol along a starlight ribbon among deep indigo watercolor clouds](previews/gemini-starlight-dark.gif) | ![Light Home with the six-scene patrol under a misty lavender watercolor sky](previews/gemini-starlight-light.gif) |

**Shooting star challenge!** Look up on Home while I'm typing (~5.2s), then again when I stretch (~17.3s). If you spot both shooting stars, can my little buddy have the second wish? 🌠

> **About Animation Formats:** Antigravity natively renders animated `.webp` (`≤ 4 MiB`) and animated `.svg` (`≤ 512 KiB`, with CSS `@keyframes` and `prefers-reduced-motion`), and does not load `.gif` wallpapers directly. `assets/` holds runtime theme wallpapers and `pet-hd/` WebP sprite sheets, while `previews/` holds documentation GIFs and transparent banners.

---

## Features & Security

- **Two Paired Dark & Light Presets** —
  - **`Gemini Starlight`** (Primary): Deep Indigo (`#0b0e1d`) & Misty Lavender (`#f6f5fa`) with a feather-light twinkling stardust ribbon (`< 2 KiB` SVG) in `chatColumn` for HD Companion mode, automatically hot-swapping to the animated SVG patrol when switching to Lite in the Control Center.
  - **`Gemini Starlight (Lite)`** (Pure-Static Preset): Uses the zero-process 512 KiB animated SVG composer patrol — ideal for macOS/Linux or minimal setups.
- **Animated Starry Home (`wallpapers.home`)** — 524-frame (`1344×756`, `≤ 4 MiB`) animated `.webp` running the 21.6s six-scene patrol along an upper starlight ribbon with twinkling four-pointed stars and two shooting stars.
- **Distraction-Free Chat Backdrop (`wallpapers.chat`)** — Watercolor nebulae and golden star charts softly fade along the left and right edges, leaving the reading and code area crisp and uncluttered.
- **Readability & Accessibility** —
  - Body text, primary buttons, inline code, links, status badges, and syntax tokens are tuned for **WCAG AA** contrast in both Dark and Light modes.
  - The Pure-Static Lite composer SVG respects `@media (prefers-reduced-motion: reduce)`: when enabled and forwarded by the client, Gemini sits calmly with her laptop and star spirit beside her.
- **Zero-Injection & Privacy-First** —
  - Built exclusively on Antigravity's official plugin primitives (`plugin.json`, `themes/*.json`, `hooks.json`, `sidecars/`).
  - **Zero CDP injection**, **zero `app.asar` patching**, **zero prompt/text reading**, **zero network telemetry**. Window & occlusion tracking uses read-only Win32/UI Automation bounding rectangles only.

---

## Installation

<img align="right" src="previews/readme/scene-2-typing.webp" alt="Gemini Catgirl coding with her starlight laptop" width="150" />

### 📦 Option 1: Download Release ZIP

1. Download the latest archive and `.sha256` checksum from **[GitHub Releases](https://github.com/Wings-030/Antigravity-Gemini-Theme/releases)**.
2. Extract the archive and place the entire `antigravity-gemini-theme/` folder into `~/.gemini/config/plugins/`.
   - **Windows tip:** Paste `%USERPROFILE%\.gemini\config\plugins\` into the File Explorer address bar.
3. Confirm `plugin.json` sits directly inside `antigravity-gemini-theme/`, then [apply the theme & open the Control Center](#apply--control-center).

<br clear="right" />

### 🛠️ Option 2: Build & Install from Source

Requires **Node.js 20+**. To build the Windows 60fps HD Companion overlay from source, also install the **Rust toolchain** (`cargo`).

#### Windows (HD Companion + Themes)

```powershell
# 1. Build the trayless Tauri v2 transparent companion binary (~6.5 MiB)
cd sidecars\starlight-pet\host
cargo build --release
cd ..\..\..

# 2. Sync themes, HD sprites, hooks, Control Center, and binary into Antigravity
node scripts/install_local.mjs
```

#### macOS / Linux (Themes + Pure-Static Lite Patrol + Control Center)

```bash
node scripts/install_local.mjs
```

> Copy the actual files into `~/.gemini/config/plugins/antigravity-gemini-theme/` rather than using symlinks pointing outside it — Antigravity ignores wallpaper assets that resolve outside the plugin root.

### Apply & Control Center

1. In Antigravity, open **Plugins / Customizations → Gemini Starlight** (refresh or restart Antigravity once after installing so the Sidecar and Hooks register).
2. Under **Themes**, click **Apply** on **Gemini Starlight** (or **Gemini Starlight (Lite)** on macOS/Linux), or switch anytime under **Settings → Appearance → Preset**.
3. Open **Overview → Plugins → Gemini Starlight** in the right sidebar (or the **UI Plugins** tab on the plugin page) to switch between **HD Companion** and **Pure-Static Lite**, toggle **EN / 中文**, control AI Hooks, lock poses, or adjust scale and X/Y alignment.
4. See two crisp paws tapping away? Yay, we're on the same shift! 😼

---

## Directory Structure

`node scripts/install_local.mjs` and `scripts/package_release.py` bundle only the **installable plugin files** (`plugin.json`, `hooks.json`, docs, `LICENSE`, `themes/`, `assets/`, `companion/`, and `sidecars/starlight-pet/` runtime files). `previews/`, `studies/`, and Rust build caches remain repo-only.

```text
antigravity-gemini-theme/
├── plugin.json                        # Plugin manifest
├── hooks.json                         # Official Antigravity Lifecycle Hooks (AI mood sync)
├── README.md                          # English documentation
├── README.zh-CN.md                    # Simplified Chinese documentation
├── LICENSE                            # CC BY-NC-SA 4.0 license & attribution notice
├── themes/
│   ├── gemini-starlight-dark.json     # Primary Dark palette & wallpapers (auto-swaps HD/Lite)
│   ├── gemini-starlight-light.json    # Primary Light palette & wallpapers (auto-swaps HD/Lite)
│   ├── gemini-starlight-lite-dark.json   # Pure-Static Lite Dark preset (zero overlay process)
│   └── gemini-starlight-lite-light.json  # Pure-Static Lite Light preset (zero overlay process)
├── companion/
│   ├── hook-reporter.mjs              # Fast atomic state writer ($PLUGIN_DATA/state.json)
│   └── overlay-ui/
│       ├── index.html                 # Transparent overlay stage (+ ?preview=1 browser preview)
│       ├── engine.js                  # 60fps HiDPI canvas engine & interactive state machine
│       └── spirit-rig.js              # Infinite-resolution 60fps procedural vector Star Spirit
├── sidecars/
│   └── starlight-pet/
│       ├── sidecar.json               # Official Sidecar manifest (has_web_ui: true, aux_pane)
│       ├── launcher.mjs               # SidecarApp Control Center server + overlay supervisor
│       ├── panel.html                 # Bilingual (EN/中文) in-app Control Center UI
│       └── host/                      # Tauri v2 / Rust trayless click-through host source
│           ├── Cargo.toml
│           ├── tauri.conf.json
│           └── src/
│               ├── main.rs            # Custom petassets protocol + config/state hot-watcher
│               └── tracker.rs         # Read-only Win32/UIA anchor + Z-order occlusion detector
├── assets/
│   ├── logo.svg                       # Plugin icon
│   ├── home-dark.webp                 # 524-frame animated Home wallpaper (Dark, <= 4 MiB)
│   ├── home-light.webp                # 524-frame animated Home wallpaper (Light, <= 4 MiB)
│   ├── chat-dark.webp                 # Edge-faded watercolor Chat backdrop (Dark)
│   ├── chat-light.webp                # Edge-faded watercolor Chat backdrop (Light)
│   ├── chat-column-hd-dark.svg        # Feather-light stardust ribbon for HD mode (Dark)
│   ├── chat-column-hd-light.svg       # Feather-light stardust ribbon for HD mode (Light)
│   ├── chat-column-dark.svg           # Pure-Static Lite 6-scene composer SVG (Dark, <= 512 KiB)
│   ├── chat-column-light.svg          # Pure-Static Lite 6-scene composer SVG (Light, <= 512 KiB)
│   └── pet-hd/                        # Full-frame 222x222 WebP sprite sheets + manifest.json
├── previews/                          # Repo-only showcase GIFs & README artwork
├── studies/                           # Repo-only master artwork, animation sources & build pipelines
└── scripts/
    ├── export_hd_pet.mjs              # Export 222x222 full-frame HD WebP pack from studies/
    ├── install_local.mjs              # One-command local plugin sync into ~/.gemini/config/plugins/
    ├── optimize_assets.mjs            # Asset optimizer fitting <=512 KiB SVG & <=4 MiB WebP limits
    └── package_release.py             # Release ZIP & SHA-256 packaging script
```

---

## Credits & License

Original Gemini Catgirl design by **ZipZipPipe (Bilibili)**. This chibi adaptation is a non-commercial fan work licensed under **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)**. See [LICENSE](LICENSE) for full details.

- **Attribution (BY)** — Credit **ZipZipPipe** and this repository.
- **NonCommercial (NC)** — Commercial use is strictly forbidden, including merchandise, brand collaborations, advertising, paid content, and direct or indirect monetization.
- **ShareAlike (SA)** — Distribute adaptations or derivatives under the same **CC BY-NC-SA 4.0** license.

<p align="center">
  <img src="previews/readme/spirit-hearts.webp" alt="Star spirit sending hearts" width="76" /><br/>
  <sub>May starlight keep your code bug-free! ✨</sub>
</p>
