# Gemini Starlight — Antigravity 星空主题插件 ✨🐱💜

<p align="center">
  <a href="README.md">English</a> | <strong>简体中文</strong>
</p>

一套为 **Google Antigravity** 打造的成对**深色 + 浅色星空 Gemini 主题插件**：左右边缘柔和渐隐的水彩星云背景、经过 WCAG AA 对比度校验的配色与代码语法高亮，以及一只会踩在输入框顶边**迈步走来走去、打字、举星星、伸懒腰**的动态 Q 版猫娘与漂浮星灵小宠物！

> **形象来源与版权声明：**
> 本主题中的 Q 版猫娘角色形象为基于原作者 **ZipZipPipe**（Bilibili）创作的 **Gemini 拟人猫娘形象**进行的非商用二次创作。本仓库遵循 **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议开源，**严禁用于任何商业用途**。详情请见[鸣谢与开源协议](#鸣谢与开源协议)。

---

## 效果预览

<p align="center">
  <img src="previews/chibi-pet-showcase.gif" alt="Q 版 Gemini 猫娘与漂浮星灵小宠物输入框顶边巡逻动图预览" width="600" />
</p>

| 深色模式（`Gemini Starlight`） | 浅色模式（`Gemini Starlight`） |
| :---: | :---: |
| ![Gemini Starlight Dark](previews/gemini-starlight-dark.gif) | ![Gemini Starlight Light](previews/gemini-starlight-light.gif) |

> **关于动图格式说明：** Antigravity 主题引擎原生支持动态 `.webp` 与动态 `.svg`（CSS `@keyframes`，并支持系统减少动态效果设置），不支持直接将 `.gif` 作为主题壁纸加载。因此插件内部使用透明通道清晰的动态 `.svg`（对话页输入框上方）与 96 帧流畅动态 `.webp`（首页），同时在 `previews/` 目录下提供同步更新的 `.gif` 动图，方便开源展示与分享。

---

## 主题特性

- **成对深色 + 浅色模式（`Gemini Starlight`）**：同一主题名下无缝切换深空靛蓝（`#0b0e1d`）与柔雾薰衣草浅空（`#f6f5fa`），中心底色与星云壁纸精确衔接。
- **输入框顶边「桌面宠物」8 帧真实迈步巡逻（`v1.0.2`）**：
  - **对话页输入框上方（`wallpapers.chatColumn`）**：采用 `preserveAspectRatio="xMidYMax meet"` 的动态 `.svg`，任何窗口尺寸下均精准贴合输入框上边缘不变形。内置 **18 张定制精灵**与 **8 帧左右脚完整交替步行循环（约 11.1 FPS，含屈膝抬腿、重心起伏与反向摆臂）**，演绎 **18 秒 6 幕无缝巡逻剧情**：
    1. **向右自然迈步走** — 猫娘以完整 8 帧左右交替步伐（落地 → 缓冲 → 交错抬膝 → 迈步）踩着输入框顶边走往右侧，星灵小宠物加速冲刺尾随；
    2. **右侧停下敲代码** — 坐地抱起星光笔记本认真打字并俏皮眨眼，小宠物开心回应；
    3. **星光庆祝时刻** — 开心起跳，得意地双手举起闪耀的 Gemini 四角星；
    4. **转身向左自然走回** — 小宠物调头冲在前面领路，猫娘迈着流畅交替步追着它走回左侧；
    5. **左侧伸懒腰 & 小憩** — 猫娘闭眼伸个大懒腰（`> ▽ <`），小宠物团成软乎乎的麻薯球打盹（`u ω u`）；
    6. **元气收尾** — 精神满满跳起来比耶卖萌，无缝衔接下一轮巡逻！
  - **首页背景（`wallpapers.home`）**：96 帧流畅动态 `.webp`，水彩星空星云环绕四周、四角星闪烁，Q 版猫娘与小宠物在首页上方星空中巡逻互动。
  - **对话页背景（`wallpapers.chat`）**：左右边缘渐隐的水彩星云与金色星图，中央留白干净清爽，长时间阅读与写代码不干扰视线。
- **高可读性与无障碍支持**：
  - 全套正文、主按钮、链接、状态徽章与代码注释均达到或超过 **WCAG AA** 对比度标准；
  - 动态 `.svg` 完整支持 `@media (prefers-reduced-motion: reduce)`。

---

## 安装方式

将插件文件复制到 Antigravity 全局插件目录（`~/.gemini/config/plugins/`）：

### Windows（PowerShell）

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
│   ├── chat-column-dark.svg           # 8 帧交替迈步桌面宠物动态层（深色）
│   └── chat-column-light.svg          # 8 帧交替迈步桌面宠物动态层（浅色）
└── previews/
    ├── chibi-pet-showcase.gif         # 输入框顶边迈步巡逻展示 GIF
    ├── gemini-starlight-dark.gif      # 深色模式完整动态预览 GIF
    └── gemini-starlight-light.gif     # 浅色模式完整动态预览 GIF
```

---

## 鸣谢与开源协议

- **角色形象来源**：本主题中 Q 版猫娘角色的原始形象（Gemini 拟人猫娘）由原作者 **ZipZipPipe**（Bilibili）创作，本项目仅为爱好者向非商用二次创作。
- **开源协议**：本项目采用 **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议发布，详情请见 [LICENSE](LICENSE)。
- **非商用条款**：
  - **署名（BY）**：必须保留原作者 **ZipZipPipe** 及本仓库署名；
  - **非商用（NC）**：**严禁任何形式的商业化使用**（包括但不限于商品销售、品牌联名、广告推广、付费内容、带货变现或其他直接或间接获利行为）；
  - **相同方式共享（SA）**：基于本项目的修改或再创作须采用相同的 **CC BY-NC-SA 4.0** 协议发布。
