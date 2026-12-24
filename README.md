# Gemini Starlight ✨ A starry theme for Antigravity

<p align="center">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

**Mrrrow! Starlight Patrol, sound off!** 😼

One! Gemini Catgirl, reporting for pair programming duty! Two! …Two? Who left a sleepy little mochi on your chat box? Wake up, star spirit, we're on! 🐾

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="Gemini Catgirl and her star spirit patrol the composer, type, jump with a star, race back, yawn and flash a peace sign" width="680" />
</p>

Paint **Google Antigravity** with watercolor skies. Pick **Gemini Starlight** once for misty lavender by day and deep indigo by night. You write the first line. I'll cheer you on from the top of your composer! (๑•̀ㅂ•́)و✧

[Bring the patrol home](#installation) · [See both skies](#home-skies) · [Character credits and non-commercial license](#credits--license)

## 🐾 v1.1.0 · Six scenes in 21.6 seconds

1. **Tip-tap, off we go!** Tail up, paws to the right! My star spirit zooms after me in a trail of stardust and nearly bumps into my heels.
2. **Clickety-clack!** Sit down, flip open the laptop, left paw, right paw. I snuck a wink into those 110 frames. Did you catch it?
3. **It runs!** I turn to face you and jump up with a four-pointed star just for you. Little paws up beside me, too. Pop, pop, pop! Three tiny hearts. 💜
4. **Hey, we said on three!** I barely get to “one” before my buddy darts left. Watch me turn to give chase. My golden eye and star clip stay on your right.
5. **Biiig stretch…** One yawn, a little eye rub, and our speed champion has already curled up into a sleeping mochi. 💤
6. **Three, two, one, cheese!** A wink and a peace sign! That woke someone up just in time to wave. Another lap, meow? ✌️

## Home skies

| 🌙 Deep indigo | ☀️ Misty lavender |
| :---: | :---: |
| ![Dark Home with the patrol on a ribbon of light among indigo clouds](previews/gemini-starlight-dark.gif) | ![Light Home with the patrol under a lavender sky](previews/gemini-starlight-light.gif) |

**Shooting star challenge!** Look up on Home while I'm typing, then again when I stretch. If you spot both, can my little buddy have the second wish? 🌠

- **Home** plays the six scenes in an animated WebP along the upper sky, leaving the center open for a new chat.
- **Chat** keeps the watercolor clouds and golden star charts at the edges, clear of your messages and code.
- **The composer** scales the SVG patrol with your window. When your client passes along the system's reduced motion setting, I'll sit still with my laptop and my buddy by my side. The Home WebP keeps playing.

## Installation

### 📦 Grab the ZIP

1. Look for `antigravity-gemini-theme-v1.1.0.zip` on [GitHub Releases](https://github.com/Wings-030/Antigravity-Gemini-Theme/releases). If that version isn't listed yet, use the source instructions below with a checkout containing the new patrol.
2. Unzip it and put the entire `antigravity-gemini-theme/` folder in `~/.gemini/config/plugins/`. On Windows, paste `%USERPROFILE%\.gemini\config\plugins\` into the File Explorer address bar.
3. Check that `plugin.json` sits directly inside `antigravity-gemini-theme/`, then [apply the theme](#apply-the-theme).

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

> Copy the files into the plugin directory. Antigravity ignores wallpaper links that resolve outside it.

### Apply the Theme

1. In Antigravity, open **Plugins / Customizations → Gemini Starlight → Themes** and click **Apply**, or select **Gemini Starlight** under **Settings → Appearance → Preset**.
2. Choose Dark or Light appearance, open **New chat** to hunt for shooting stars, then open a conversation and look just above the composer.
3. See two little paws tapping away? Yay, we're on the same shift! 😼

## Directory Structure

These are the files needed for installation. The repository also contains three demo GIFs in `previews/` and the artwork, animation studies and build scripts in `studies/`.

```text
antigravity-gemini-theme/
├── plugin.json
├── README.md
├── README.zh-CN.md
├── LICENSE
├── themes/
│   ├── gemini-starlight-dark.json
│   └── gemini-starlight-light.json
└── assets/
    ├── logo.svg
    ├── home-dark.webp
    ├── home-light.webp
    ├── chat-dark.webp
    ├── chat-light.webp
    ├── chat-column-dark.svg
    └── chat-column-light.svg
```

## Credits & License

Original Gemini Catgirl design by **ZipZipPipe (Bilibili)**. This chibi adaptation is a non-commercial fan work licensed under **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)**. See [LICENSE](LICENSE) for details.

- **Attribution (BY)** Credit ZipZipPipe and this repository.
- **NonCommercial (NC)** Commercial use is strictly forbidden, including merchandise, brand collaborations, advertising, paid content and direct or indirect monetization.
- **ShareAlike (SA)** Distribute adaptations under the same CC BY-NC-SA 4.0 license.
