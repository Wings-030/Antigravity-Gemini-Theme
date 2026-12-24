# Gemini Starlight — Antigravity 星空主题插件 ✨🐱💜

<p align="center">
  <a href="README.md">English</a> | <strong>简体中文</strong>
</p>

给 **Google Antigravity** 铺上一片水彩星空，再把输入框顶边借给一只 **Q 版 Gemini 猫娘**当巡逻路线！她会带着星灵小宠物哒哒哒地走过来，眨眨眼，掏出小笔记本，陪你一起敲代码。🐾

**深色 + 浅色双主题**共用一个 `Gemini Starlight` 预设。白天是柔雾薰衣草，夜里是深空靛蓝。换个天色，巡逻小队照常上班！(๑•̀ㅂ•́)و✧

> **形象来源与版权声明：**
> 本主题中的 Q 版猫娘角色形象为基于原作者 **ZipZipPipe**（Bilibili）创作的 **Gemini 拟人猫娘形象**进行的非商用二次创作。本仓库遵循 **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议开源，**严禁用于任何商业用途**。详情请见[鸣谢与开源协议](#鸣谢与开源协议)。

---

## 效果预览

### 🐾 v1.0.4 · 哒哒哒……偷看我敲代码？💻

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="Gemini 猫娘和星灵小宠物沿输入框顶边巡逻，途中停下来敲代码、跳跃和伸懒腰" width="600" />
</p>

来看看她的 [110 帧入座、打字和起身动画](studies/actions/typing/typing.webp)！刚出发时还一本正经，走着走着就「咦？」地张开小嘴。再等一小会儿，粉金色的眼睛里会闪出两颗四角星，连小虎牙都藏不住啦！✨

<p align="center">
  <img src="studies/walk-16/expressions.png" alt="猫娘的五个表情特写，从日常、好奇、浅笑到露虎牙和眯眼笑" width="680" />
</p>

<p align="center">
  <a href="studies/walk-16/walk-calm.webp">放大看她走一圈</a> · <a href="studies/walk-16/walk-calm.png">逐帧看她怎么迈步</a>
</p>

### 🎬 排练花絮 · 这次，面朝你啦！

<p align="center">
  <img src="studies/actions/patrol.gif" alt="六幕连播样片，猫娘敲完代码后正面托星，回程后伸懒腰、揉眼睛，再眨眼比耶" width="600" />
</p>

代码跑通啦！她朝你[捧起一颗四角星](studies/actions/celebrate/rail.gif) ✨ 跑回来又忍不住[伸个懒腰、揉揉眼睛](studies/actions/rest/rail.gif)。困了吗？才没有！[眨眼比个耶](studies/actions/peace/rail.gif) ✌️

这段 **21.6 秒开发样片**里，她会收脚转身，再迈步往回走。看看[新旧返程对照](studies/actions/turn/compare.gif)，回头时金色眼睛和星星发夹还在同一边！[小星灵](studies/actions/spirit/spirit.webp)也学会了抢跑、冒爱心，打个盹又被她一跳惊醒！[看看星灵新旧对照](studies/actions/spirit/compare.gif)。这些新动作目前仅在开发样片中。🐾

[新版首页动画样片](studies/home/README.md) · [深色 WebP](studies/home/home-dark.webp) · [浅色 WebP](studies/home/home-light.webp)

### 🌌 首页星空

| 深色模式（`Gemini Starlight`） | 浅色模式（`Gemini Starlight`） |
| :---: | :---: |
| ![Gemini Starlight Dark](previews/gemini-starlight-dark.gif) | ![Gemini Starlight Light](previews/gemini-starlight-light.gif) |

> **动图小贴士** 💫 v1.0.4 预览展示了安装包里的 21.6 秒巡逻。插件在对话页使用动态 SVG，在首页使用 96 帧动态 WebP。安装时复制 `assets/` 里的原文件就好，`previews/` 里的 GIF 留给大家预览和分享！

---

## 主题特性

- **成对深色 + 浅色模式（`Gemini Starlight`）**：同一主题名下无缝切换深空靛蓝（`#0b0e1d`）与柔雾薰衣草浅空（`#f6f5fa`），中心底色与星云壁纸精确衔接。
- **输入框顶边的巡逻小队（`wallpapers.chatColumn`）** 🐱
  - **16 帧迈步，7 种表情**。每 45 毫秒换一帧，左右脚交替走完一轮只要 0.72 秒。抬膝、摆臂、尾巴轻轻一甩，鞋底正好踩在输入框上沿。表情有自己的节奏，平时自然眨眼，笑起来才有星星眼！
  - **21.6 秒，6 幕小剧场**。猜猜回程时谁跑在前面？(≧▽≦)
    1. **哒哒哒，出发！** 猫娘迈开小短腿向右走，星灵在身后一颠一颠地追。
    2. **到了，开工！** 她在右边坐下，抱起星光笔记本敲几行代码，还抽空朝你眨了下眼。
    3. **好耶！** 她高兴地举起双手蹦了一下，星灵也冒出了小爱心。💜
    4. **诶，等等我！** 星灵抢先掉头往左冲，这回轮到猫娘追它啦。
    5. **伸个懒腰～** 猫娘舒舒服服地一抻 `> ▽ <`，星灵已经团成了一颗打盹的麻薯 `u ω u`。
    6. **元气回满！** 再蹦一下，摆个俏皮姿势，下一轮巡逻开始啦！🐾
  - 动态 SVG 使用 `preserveAspectRatio="xMidYMax meet"`，随窗口等比缩放。开启系统「减少动态效果」后，猫娘就安静地抱着笔记本，星灵守在旁边。
- **首页背景（`wallpapers.home`）**：96 帧流畅动态 `.webp`，水彩星空星云环绕四周、四角星闪烁，Q 版猫娘与小宠物在首页上方星空中巡逻互动。
- **对话页背景（`wallpapers.chat`）**：左右边缘渐隐的水彩星云与金色星图，中央留白干净清爽，长时间阅读与写代码不干扰视线。
- **高可读性与无障碍支持**：
  - 全套正文、主按钮、链接、状态徽章与代码注释均达到或超过 **WCAG AA** 对比度标准。

---

## 安装方式

### 📦 下载即用

1. [下载 Gemini Starlight v1.0.4 安装包](https://github.com/Wings-030/Antigravity-Gemini-Theme/releases/download/v1.0.4/antigravity-gemini-theme-v1.0.4.zip)，解压后把整个 `antigravity-gemini-theme/` 文件夹放进 `~/.gemini/config/plugins/`。Windows 用户可以在资源管理器地址栏输入 `%USERPROFILE%\.gemini\config\plugins\`。
2. 确认 `plugin.json` 就在 `antigravity-gemini-theme/` 这一层，然后[启用主题](#启用主题)。让小猫娘上班去！🐾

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

> 请使用文件复制而非指向目录外部的符号链接，Antigravity 会丢弃解析到插件根目录之外的壁纸资源。

### 启用主题

1. 打开 Antigravity，进入 **Plugins / Customizations** → **Gemini Starlight** → 在 **Themes** 卡片下点击 **Apply**（或在 **Settings → Appearance → Preset** 中直接选择 **Gemini Starlight**）。
2. 切换深色 / 浅色外观即可体验成对双模式配色。
3. 打开 **New chat（首页）** 或任意 **对话页**，即可看到完整动态星空壁纸与输入框顶边巡逻的 Q 版猫娘和小宠物！

---

## 目录结构

```text
antigravity-gemini-theme/
├── plugin.json                        # 插件清单
├── README.md                          # 英文文档（默认）
├── README.zh-CN.md                    # 简体中文文档
├── LICENSE                            # CC BY-NC-SA 4.0 协议与角色归属声明
├── themes/
│   ├── gemini-starlight-dark.json     # 深色模式配色、语法高亮与壁纸配置
│   └── gemini-starlight-light.json    # 浅色模式配色、语法高亮与壁纸配置
├── assets/
│   ├── logo.svg                       # 插件图标
│   ├── home-dark.webp                 # 96 帧动态首页壁纸（深色）
│   ├── home-light.webp                # 96 帧动态首页壁纸（浅色）
│   ├── chat-dark.webp                 # 边缘渐隐对话背景（深色）
│   ├── chat-light.webp                # 边缘渐隐对话背景（浅色）
│   ├── chat-column-dark.svg           # 16 帧迈步与 7 种表情（深色）
│   └── chat-column-light.svg          # 16 帧迈步与 7 种表情（浅色）
├── studies/walk-16/                   # 行走与表情原稿、精灵表和制作脚本
├── studies/actions/                   # 动作原画、精灵表、构建脚本与六幕连播样片
└── previews/
    ├── chibi-pet-showcase.gif         # 输入框顶边迈步巡逻展示 GIF
    ├── gemini-starlight-dark.gif      # 深色模式首页动态预览 GIF
    └── gemini-starlight-light.gif     # 浅色模式首页动态预览 GIF
```

---

## 鸣谢与开源协议

- **角色形象来源**：本主题中 Q 版猫娘角色的原始形象（Gemini 拟人猫娘）由原作者 **ZipZipPipe**（Bilibili）创作，本项目仅为爱好者向非商用二次创作。
- **开源协议**：本项目采用 **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议发布，详情请见 [LICENSE](LICENSE)。
- **非商用条款**：
  - **署名（BY）**：必须保留原作者 **ZipZipPipe** 及本仓库署名；
  - **非商用（NC）**：**严禁任何形式的商业化使用**（包括但不限于商品销售、品牌联名、广告推广、付费内容、带货变现或其他直接或间接获利行为）；
  - **相同方式共享（SA）**：基于本项目的修改或再创作须采用相同的 **CC BY-NC-SA 4.0** 协议发布。
