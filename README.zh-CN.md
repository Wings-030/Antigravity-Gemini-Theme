# Gemini Starlight ✨ Antigravity 星空主题

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

**喵呜——星光巡逻队，报数！** 😼

一！我是 Gemini 猫娘，负责陪你敲代码！二！……二呢？咦，怎么有颗小麻薯趴在你的输入框上睡着啦？快醒醒，轮到咱们出场了呀！🐾

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="猫娘和星灵在输入框上巡逻，坐下打字、跳起托星，回程后打哈欠、眨眼比耶" width="680" />
</p>

给 **Google Antigravity** 换上水彩星空。选一次 **Gemini Starlight**，白天是柔雾薰衣草，夜里是深空靛蓝。你负责写下第一行，我负责在输入框顶边给你加油！(๑•̀ㅂ•́)و✧

[带小队回家](#安装方式) · [看两片星空](#首页星空) · [角色署名与非商用许可](#鸣谢与开源协议)

## 🐾 v1.1.0 · 21.6 秒的六幕小剧场

1. **哒哒哒，出发！** 尾巴翘好，朝右走！星灵拖着一串小星屑追上来，差点撞到我的鞋跟。
2. **啪嗒，开工！** 坐稳，掀开笔记本，左右爪轮流敲。整整 110 帧里，我偷偷朝你眨了一下眼，抓到了嘛？
3. **跑通啦！** 我转过身，蹦起来，把这颗四角星捧给你！星灵也举起小爪子，啵、啵、啵，送你三颗爱心。💜
4. **喂，说好数到三的！** 才喊了个「一」，星灵就往左飞啦！看我转身追它，金眼睛和星星发夹还在画面右边哦。
5. **哈啊～** 伸个懒腰，揉揉眼睛……刚才跑得最快的那颗小麻薯，已经趴下睡着了。💤
6. **三、二、一，耶！** 眨眼，比个剪刀手！诶嘿，星灵吓醒了，还记得挥爪。再来一圈喵！✌️

## 首页星空

| 🌙 深空靛蓝 | ☀️ 柔雾薰衣草 |
| :---: | :---: |
| ![深色首页，猫娘和星灵沿靛蓝星云间的光带巡逻](previews/gemini-starlight-dark.gif) | ![浅色首页，猫娘和星灵在薰衣草色星空下巡逻](previews/gemini-starlight-light.gif) |

**找流星挑战！** 在首页看我敲键盘时抬头一次，等我伸懒腰时再抬头一次。两颗都找到的话，第二个愿望分给星灵好不好呀？🌠

- **首页** 的动态 WebP 把六幕巡逻放在上方光带上，中央留给新对话。
- **对话页** 的水彩星云和金色星图沿两侧淡出，正文和代码留在中间。
- **输入框** 顶边的 SVG 会随窗口等比缩放。系统开启「减少动态效果」且客户端传递该设置时，我会抱着笔记本安静坐好，星灵守在旁边。首页 WebP 仍会播放。

## 安装方式

### 📦 下载即用

1. 到 [GitHub Releases](https://github.com/Wings-030/Antigravity-Gemini-Theme/releases) 找到 `antigravity-gemini-theme-v1.1.0.zip`。如果还没看到这个版本，可以按下方步骤从包含新版的源码安装。
2. 解压后，把整个 `antigravity-gemini-theme/` 文件夹放进 `~/.gemini/config/plugins/`。在 Windows 资源管理器地址栏输入 `%USERPROFILE%\.gemini\config\plugins\` 即可打开对应目录。
3. 确认 `plugin.json` 就在 `antigravity-gemini-theme/` 这一层，然后[启用主题](#启用主题)。

### 🛠️ 从源码安装

在仓库根目录运行对应命令，把插件复制到 Antigravity 全局插件目录（`~/.gemini/config/plugins/`）。从旧版升级也可以用同一条命令。

#### Windows（PowerShell）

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

> 请把文件复制到插件目录内。Antigravity 会忽略指向插件目录外部的壁纸链接。

### 启用主题

1. 打开 Antigravity，在 **Plugins / Customizations → Gemini Starlight → Themes** 点击 **Apply**，或在 **Settings → Appearance → Preset** 选择 **Gemini Starlight**。
2. 切换深色或浅色外观，打开 **New chat** 找流星，再进任意对话看看输入框上方。
3. 看到两只小爪子在敲键盘了吗？好耶，今天也一起开工喵！😼

## 目录结构

安装时只需要下面这些文件。仓库里的 `previews/` 存放三份展示动图，`studies/` 保存原画、动作样片和制作脚本。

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

## 鸣谢与开源协议

Gemini 拟人猫娘原设来自 **ZipZipPipe（Bilibili）**。本主题是基于该形象的非商用 Q 版二次创作，采用 **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议，详见 [LICENSE](LICENSE)。

- **署名（BY）** 请保留原作者 ZipZipPipe 和本仓库的署名。
- **非商用（NC）** 严禁任何商业用途，包括商品销售、品牌联名、广告推广、付费内容及直接或间接变现。
- **相同方式共享（SA）** 分享修改或再创作的作品时，请沿用 CC BY-NC-SA 4.0 协议。
