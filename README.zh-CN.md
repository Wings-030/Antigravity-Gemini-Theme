<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="previews/readme/hero-dark.webp" />
    <source media="(prefers-color-scheme: light)" srcset="previews/readme/hero-light.webp" />
    <img src="previews/readme/hero-dark.webp" alt="Gemini Starlight — Antigravity 成对深浅星空主题与 60fps 高清桌宠" width="100%" />
  </picture>
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <a href="#-60fps-高清桌宠与内置控制中心">高清桌宠</a> ·
  <a href="#-216-秒的六幕小剧场">六幕小剧场</a> ·
  <a href="#首页星空">首页星空</a> ·
  <a href="#特性与安全合规">特性与安全</a> ·
  <a href="#安装方式">安装方式</a> ·
  <a href="#目录结构">目录结构</a> ·
  <a href="#鸣谢与开源协议">鸣谢与开源协议</a>
</p>

<p align="center">
  <strong>喵呜——星光巡逻队，报数！</strong> 😼<br/>
  一！我是 Gemini 猫娘，负责陪你敲代码！二！……二呢？咦，怎么有颗小麻薯趴在你的输入框上睡着啦？快醒醒，轮到咱们出场了呀！🐾
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="previews/readme/patrol-divider-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="previews/readme/patrol-divider-light.svg" />
    <img src="previews/readme/patrol-divider-dark.svg" alt="透明背景动态猫娘与星灵直接在 README 分割线上巡逻" width="760" />
  </picture>
</p>

给 **Google Antigravity** 换上成对**深色 + 浅色**水彩星空——白天是柔雾薰衣草（`#f6f5fa`），夜里是深空靛蓝（`#0b0e1d`）——搭配经 WCAG AA 对比度校验的界面与语法配色、零注入 **60fps 高清桌宠悬浮层**、随 AI 对话实时联动的官方 **Lifecycle Hooks**、零系统托盘的 **Antigravity 内置控制中心**，并内置**纯静态 Lite 动态 SVG 模式**随时一键切换！(๑•̀ㅂ•́)و✧

> **形象来源与版权声明：**
> 本主题中的 Q 版 Gemini 猫娘是基于原作者 **ZipZipPipe（Bilibili）** 创作的 Gemini 拟人猫娘形象进行的非商用二次创作。本仓库采用 **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议开源，**严禁用于任何商业用途**。详情请见[鸣谢与开源协议](#鸣谢与开源协议)。

---

## ✨ 60fps 高清桌宠与内置控制中心

完全基于 Google Antigravity 官方插件原语（`themes`、`sidecars`、`hooks.json`）构建 —— **零 CDP 注入、零 `app.asar` 客户端改包**：

| 核心能力 | 说明 |
| :--- | :--- |
| 🎨 **全帧高清原画** | 通过 Tauri v2 本地自定义协议加载 7 张全帧高清 WebP 精灵图（`222×222 px @ q=92`、零抽帧、3× 视网膜级独立表情贴图），搭配 **60fps 无限分辨率纯矢量星星精灵**（`spirit-rig.js`）。 |
| 🧠 **官方 AI Hooks 实时状态联动** | 通过 `hooks.json` 跟随真实编程节奏：`SessionStart` 眨眼比耶打招呼、`PreInvocation` / `PreToolUse` 坐下翻开星光笔记本敲代码、`Stop` 完成任务时举起四角星欢呼并狂冒三颗爱心，空闲时自动巡逻打盹。 |
| 🎛️ **零系统托盘 · 插件内置控制中心** | 直接在 Antigravity 右侧栏 **Overview → Plugins → Gemini Starlight**（或插件详情页 **UI Plugins**）打开控制面板；内置 **English / 简体中文** 一键切换、动作锁定、缩放滑条（`70%–140%`）、上下左右位置微调、光晕配色与显示开关，**不占用 Windows 系统托盘**。 |
| 🪶 **HD 高清 & 纯静态 Lite 双模式** | 在控制中心随时切换 **高清悬浮桌宠** 与 **纯静态 Lite 模式**：切到 Lite 会自动关停悬浮进程（0 额外内存），并自动把 `Gemini Starlight` 主题热切为原生 512 KiB 动态 SVG 巡逻猫猫，无需手动去设置里切换预设。 |
| 🪟 **鼠标穿透 & Z-order 遮挡自动隐藏** | 100% 鼠标穿透、永不抢焦点（`WS_EX_NOACTIVATE`）、始终保持 100% 实心清晰显示；通过 Win32 Z-order 实时遮挡检测，其他窗口盖住 Antigravity 时**毫秒级自动隐藏**，切回或左右分屏未遮挡时自动现身。 |

### 平台支持一览

| 平台 | 支持能力 |
| :--- | :--- |
| **Windows 10 / 11** | 完整 **60fps 高清桌宠悬浮层** + AI Hooks 联动 + 内置控制中心 + 深浅双主题（HD 与 Lite 模式） |
| **macOS / Linux** | 成对深浅 WCAG AA 主题 + **纯静态 Lite** 动态 SVG 巡逻猫猫 + 动态星空首页 + 内置控制中心 |

---

## 🐾 21.6 秒的六幕小剧场

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="Gemini 猫娘和星灵在输入框上巡逻，坐下敲代码、正面跳起托星、非镜像转身回程、伸懒腰揉眼睛并眨眼比耶" width="680" />
</p>

> **高清版与纯静态 Lite 画质说明：** 在 **高清悬浮桌宠**模式（Windows）下，下方六幕动画均以完整 `222×222 px`（`q=92`、零丢帧）叠加 60fps 纯矢量星灵实时渲染；在 **纯静态 Lite** 模式（跨平台静态壁纸）下，`assets/chat-column-*.svg` 需适配客户端 **≤ 512 KiB** 上限（`assets/home-*.webp` 需 **≤ 4 MiB**），因此纯静态 SVG 清晰度会略逊于 HD 桌宠模式。

<table>
  <tr>
    <td align="center" width="33%">
      <img src="previews/readme/scene-1-walk.webp" alt="第一幕：向右迈步出发" width="136" /><br/>
      <strong>1 · 哒哒哒，出发！</strong><br/>
      <sub><code>0.00–3.96 秒</code></sub><br/>
      尾巴翘好朝右迈步，自带 7 种独立表情变化，星灵拖着一串小星屑紧追在后。
    </td>
    <td align="center" width="33%">
      <img src="previews/readme/scene-2-typing.webp" alt="第二幕：坐下敲代码" width="136" /><br/>
      <strong>2 · 啪嗒，开工！</strong><br/>
      <sub><code>3.96–10.80 秒</code></sub><br/>
      屈膝坐稳、掀开星光笔记本左右爪轮流敲，中途偷偷朝你眨个眼，再合盖起身。
    </td>
    <td align="center" width="33%">
      <img src="previews/readme/scene-3-star.webp" alt="第三幕：正面跳起托星" width="136" /><br/>
      <strong>3 · 跑通啦！</strong><br/>
      <sub><code>10.80–12.96 秒</code></sub><br/>
      转身面向你蹦起来捧出闪耀四角星，星灵也举起小爪子啵啵啵送你三颗爱心。💜
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="previews/readme/scene-4-return.webp" alt="第四幕：非镜像左向返程" width="136" /><br/>
      <strong>4 · 喂，说好数到三的！</strong><br/>
      <sub><code>12.96–16.92 秒</code></sub><br/>
      用<strong>独立非镜像左向画稿</strong>转身追星灵——左眼莓粉、右眼蜂蜜金与右侧发夹绝不反转。
    </td>
    <td align="center" width="33%">
      <img src="previews/readme/scene-5-rest.webp" alt="第五幕：正面伸懒腰揉眼" width="136" /><br/>
      <strong>5 · 哈啊～</strong><br/>
      <sub><code>16.92–19.44 秒</code></sub><br/>
      正面伸个大懒腰、打哈欠再揉揉眼，刚才抢跑的小麻薯已经趴下打盹啦。💤
    </td>
    <td align="center" width="33%">
      <img src="previews/readme/scene-6-peace.webp" alt="第六幕：正面眨眼比耶" width="136" /><br/>
      <strong>6 · 三、二、一，耶！</strong><br/>
      <sub><code>19.44–21.60 秒</code></sub><br/>
      小跳眨眼比个剪刀手！把打盹的星灵惊醒挥爪，元气满满开启下一圈巡逻。✌️
    </td>
  </tr>
</table>

<p align="center">
  <img src="studies/walk-16/expressions.png" alt="Gemini 猫娘的五组核心表情特写：日常、好奇、浅笑、露小虎牙与星星眼开心笑" width="680" />
</p>

---

## 首页星空

| 🌙 深空靛蓝（`深色`） | ☀️ 柔雾薰衣草（`浅色`） |
| :---: | :---: |
| ![深色首页，猫娘和星灵沿深空靛蓝水彩星云间的光带巡逻](previews/gemini-starlight-dark.gif) | ![浅色首页，猫娘和星灵在柔雾薰衣草水彩星空下巡逻](previews/gemini-starlight-light.gif) |

**找流星挑战！** 在首页看我敲键盘时抬头一次（约 5.2 秒），等我伸懒腰时再抬头一次（约 17.3 秒）。两颗流星都找到的话，第二个愿望分给星灵好不好呀？🌠

> **关于动图格式说明：** Antigravity 主题引擎原生支持动态 `.webp`（`≤ 4 MiB`）与动态 `.svg`（`≤ 512 KiB`，支持 CSS `@keyframes` 与系统减少动态效果设置），不支持直接加载 `.gif` 壁纸。`assets/` 下存放原生壁纸与高清精灵图包 `pet-hd/`，`previews/` 仅用于文档展示与分享。

---

## 特性与安全合规

- **两套成对深浅预设，兼顾画质与轻量** —
  - **`Gemini Starlight`**（主预设）：深空靛蓝（`#0b0e1d`）与柔雾薰衣草（`#f6f5fa`）；HD 模式下聊天栏使用极轻星尘丝带（`< 2 KiB` SVG）避免重影，在控制中心切换为 Lite 时自动热切为动态 SVG 猫猫。
  - **`Gemini Starlight (Lite)`**（纯静态预设）：始终使用零后台进程的 512 KiB 动态 SVG 巡逻壁纸，适合 macOS / Linux 或极简模式。
- **动态星空首页（`wallpapers.home`）** — 524 帧（`1344×756`，`≤ 4 MiB`）动态 `.webp`，与输入框共享 21.6 秒六幕时间线，巡逻小队沿上方星光丝带穿行，伴随闪烁四角星与两次流星。
- **清爽对话背景（`wallpapers.chat`）** — 水彩星云与金色星图沿左右两侧柔和渐隐，正文阅读与代码区域干净通透、不干扰视线。
- **高可读性与无障碍支持** —
  - 正文、主按钮、行内代码、链接、状态徽章与代码语法高亮均在深浅双模式下针对 **WCAG AA** 对比度进行调校。
  - 纯静态 Lite 输入框动态 `.svg` 原生响应 `@media (prefers-reduced-motion: reduce)`：开启「减少动态效果」时猫娘会抱着笔记本安静坐好。
- **零注入与隐私安全** —
  - 严格使用 Antigravity 官方插件能力（`plugin.json`、`themes/*.json`、`hooks.json`、`sidecars/`）。
  - **零 CDP 注入**、**零 `app.asar` 改包**、**零对话内容读取**、**零联网遥测**；窗口定位与遮挡检测仅调用只读 Win32 / UI Automation 边界矩形接口。

---

## 安装方式

<img align="right" src="previews/readme/scene-2-typing.webp" alt="坐着敲笔记本电脑的 Gemini 猫娘" width="150" />

### 📦 方式一：下载 Release 安装包

1. 前往 **[GitHub Releases](https://github.com/Wings-030/Antigravity-Gemini-Theme/releases)** 下载最新版本安装包与 `.sha256` 校验文件。
2. 解压后，将整个 `antigravity-gemini-theme/` 文件夹放入 `~/.gemini/config/plugins/`。
   - **Windows 快捷方式：** 在资源管理器地址栏粘贴 `%USERPROFILE%\.gemini\config\plugins\` 即可直达。
3. 确认 `plugin.json` 直接位于 `antigravity-gemini-theme/` 目录内，然后按下方步骤[启用主题与控制中心](#启用主题与控制中心)。

<br clear="right" />

### 🛠️ 方式二：从源码编译与安装

需要 **Node.js 20+**；在 Windows 上编译 60fps 高清悬浮桌宠还需安装 **Rust 工具链**（`cargo`）。

#### Windows（高清桌宠 + 主题）

```powershell
# 1. 编译无托盘 Tauri v2 透明悬浮宿主（约 6.5 MiB）
cd sidecars\starlight-pet\host
cargo build --release
cd ..\..\..

# 2. 一键同步主题、高清精灵图、Hooks、控制中心与可执行文件到 Antigravity
node scripts/install_local.mjs
```

#### macOS / Linux（主题 + 纯静态 Lite 巡逻 + 控制中心）

```bash
node scripts/install_local.mjs
```

> 请直接复制文件，不要使用指向插件目录外部的符号链接——Antigravity 会忽略解析到插件根目录之外的壁纸资源。

### 启用主题与控制中心

1. 打开 Antigravity，进入 **Plugins / Customizations → Gemini Starlight**（首次安装或更新后请重启/刷新一次 Antigravity 以注册 Sidecar 与 Hooks）。
2. 在 **Themes** 中点击 **Apply** 启用 **Gemini Starlight**（macOS/Linux 可选 **Gemini Starlight (Lite)**），也可随时在 **Settings → Appearance → Preset** 切换。
3. 打开右侧栏 **Overview → Plugins → Gemini Starlight**（或插件详情页的 **UI Plugins** 标签），即可实时切换 **HD 高清桌宠 ↔ 纯静态 Lite**、**EN / 中文**、AI Hooks 联动、手动动作、缩放比例与 X/Y 位置微调。
4. 看到清晰锐利的两只小爪子在哒哒敲键盘了吗？好耶，今天也一起开工喵！😼

---

## 目录结构

执行 `node scripts/install_local.mjs` 与 `scripts/package_release.py` 时仅会同步/打包**插件运行必需文件**（`plugin.json`、`hooks.json`、双语文档、`LICENSE`、`themes/`、`assets/`、`companion/` 与 `sidecars/starlight-pet/` 运行文件）。`previews/`、`studies/` 与 Rust 编译缓存仅保留在源码仓库中。

```text
antigravity-gemini-theme/
├── plugin.json                        # 插件清单
├── hooks.json                         # 官方生命周期 Hooks（AI 状态实时联动）
├── README.md                          # 英文文档（默认）
├── README.zh-CN.md                    # 简体中文文档
├── LICENSE                            # CC BY-NC-SA 4.0 协议与角色署名声明
├── themes/
│   ├── gemini-starlight-dark.json     # 主预设·深色（随控制中心自动切换 HD/Lite 壁纸）
│   ├── gemini-starlight-light.json    # 主预设·浅色（随控制中心自动切换 HD/Lite 壁纸）
│   ├── gemini-starlight-lite-dark.json   # 纯静态 Lite 深色预设（零悬浮进程）
│   └── gemini-starlight-lite-light.json  # 纯静态 Lite 浅色预设（零悬浮进程）
├── companion/
│   ├── hook-reporter.mjs              # 极速原子状态写入器（$PLUGIN_DATA/state.json）
│   └── overlay-ui/
│       ├── index.html                 # 透明桌宠渲染舞台（支持 ?preview=1 浏览器调试）
│       ├── engine.js                  # 60fps HiDPI Canvas 引擎与 AI 状态机
│       └── spirit-rig.js              # 无限分辨率 60fps 纯矢量星星精灵骨骼
├── sidecars/
│   └── starlight-pet/
│       ├── sidecar.json               # 官方 Sidecar 清单（has_web_ui: true，右侧栏面板）
│       ├── launcher.mjs               # SidecarApp 控制中心服务 + 悬浮层进程管家
│       ├── panel.html                 # 中英双语（EN/中文）插件内置控制中心界面
│       └── host/                      # Tauri v2 / Rust 无托盘穿透悬浮宿主源码
│           ├── Cargo.toml
│           ├── tauri.conf.json
│           └── src/
│               ├── main.rs            # 自定义 petassets 协议 + 配置/状态热监听
│               └── tracker.rs         # 只读 Win32/UIA 窗口锚定 + Z-order 遮挡检测
├── assets/
│   ├── logo.svg                       # 插件图标
│   ├── home-dark.webp                 # 524 帧动态首页壁纸（深色，<= 4 MiB）
│   ├── home-light.webp                # 524 帧动态首页壁纸（浅色，<= 4 MiB）
│   ├── chat-dark.webp                 # 边缘渐隐水彩对话背景（深色）
│   ├── chat-light.webp                # 边缘渐隐水彩对话背景（浅色）
│   ├── chat-column-hd-dark.svg        # HD 模式极轻星尘丝带（深色）
│   ├── chat-column-hd-light.svg       # HD 模式极轻星尘丝带（浅色）
│   ├── chat-column-dark.svg           # 纯静态 Lite 六幕巡逻 SVG（深色，<= 512 KiB）
│   ├── chat-column-light.svg          # 纯静态 Lite 六幕巡逻 SVG（浅色，<= 512 KiB）
│   └── pet-hd/                        # 全帧 222×222 高清 WebP 精灵图包 + manifest.json
├── previews/                          # 仅仓库保留：展示 GIF 与 README 装饰图
├── studies/                           # 仅仓库保留：原画、动作素材与构建脚本
└── scripts/
    ├── export_hd_pet.mjs              # 从 studies/ 母带导出 222×222 全帧高清精灵图包
    ├── install_local.mjs              # 一键同步安装插件到 ~/.gemini/config/plugins/
    ├── optimize_assets.mjs            # 壁纸压缩优化脚本（适配 <=512 KiB SVG 与 <=4 MiB WebP 限制）
    └── package_release.py             # Release ZIP 与 SHA-256 打包脚本
```

---

## 鸣谢与开源协议

Gemini 拟人猫娘原设来自 **ZipZipPipe（Bilibili）**。本主题是基于该形象的非商用 Q 版二次创作，采用 **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议开源，详见 [LICENSE](LICENSE)。

- **署名（BY）** — 请保留原作者 **ZipZipPipe** 与本仓库的署名。
- **非商用（NC）** — 严禁任何商业用途，包括商品销售、品牌联名、广告推广、付费内容及直接或间接变现。
- **相同方式共享（SA）** — 分享修改或再创作的作品时，请沿用相同的 **CC BY-NC-SA 4.0** 协议。

<p align="center">
  <img src="previews/readme/spirit-hearts.webp" alt="比心的小星灵" width="76" /><br/>
  <sub>愿星光常伴，代码零 Bug！✨</sub>
</p>
