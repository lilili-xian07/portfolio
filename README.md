# L1X1an · 个人主页 + 作品集（v0）

一个纯静态的个人主页 / 作品集：无框架、无数据库、无外部请求，双击 `index.html` 就能看。

- 首页：`index.html`
- 样式：`style.css`
- 交互：`main.js`（滚动出现、导航高亮、作品分类筛选、卡片光斑、复制邮箱、回到顶部；尊重系统“减少动态效果”设置）
- 小程序项目页：`projects/miniprogram.html`

## 作品集里目前放了八件，按五类整理

| 分类 | 作品 | 入口 | 说明 |
|---|---|---|---|
| 生活小工具 | 吃什么 · 晚餐转盘 | `projects/dinner-wheel/index.html` | 火锅、烤肉等 10 个晚餐候选的转盘，复制自 `E:\deep\dinner-wheel` |
| 小游戏 | 仙途幸存者 · 万妖劫 | `projects/xianxia-survivors.html` | 修仙题材幸存者小游戏，复制自 `E:\deep\xianxia-survivors.html` |
| 小游戏 | 英语任务小镇 · 场景闯关背单词 | `projects/english-quest/index.html` | 人教版 PEP 词表的背单词小游戏，复制自 `F:\英语游戏\index.html` |
| 小游戏 | 别打招呼！· 早高峰楼梯大逃亡 | `projects/bie-dazhaohu/index.html` | 45 秒按住下楼、松手就停的像素风小游戏；复制自 OpenMotion 游戏目录 `E:\deep\openmotion-data\games\f82dfa38-0bde-4322-ab2e-9ca32e8d7934` |
| 学习课件 | 高等数学（上）· 保命课 | `projects/gaoshu/index.html` | 13 讲 + 模拟卷 + 公式速查，复制自 `E:\deep\gaoshu` |
| 学习课件 | 基础会计 · 保命课 | `projects/kuaiji/index.html` | 10 讲 + 模拟卷 + 分录速查 + 进度清单，复制自 `E:\deep\kuaiji` |
| 微信小程序 | 颐养苑 · 养老院家属端小程序 | `projects/miniprogram.html` | 项目详情页，源码在 `E:\小程序\养老院家属端小程序-v2`（未复制进站点） |
| 互动艺术 | 纸上河山 · 会生长的水墨画 | `projects/heshan/index.html` | 一张从空宣纸开始的 Canvas 互动水墨：点山成岭、拖日换天光、起风落雪、题字存图；来源 `E:\1\纸上河山\index.html` |

首页的作品区有分类筛选：全部（8）/ 学习课件（2）/ 小游戏（3）/ 微信小程序（1）/ 生活小工具（1）/ 互动艺术（1）。筛选按钮在 `index.html` 的 `#projectFilters`，每张作品卡片的 `<article>` 用 `data-category` 标记分类（`course` / `game` / `miniapp` / `tool` / `art`），筛选逻辑在 `main.js`；以后增删作品时记得同步按钮上的数字。

小程序详情页里的 6 张手机截图来自微信开发者工具里的真实运行画面（本地演示模式），放在 `assets/mp-*.webp`（WebP 压缩版，原 PNG 已删除）。

## 目录结构

```
portfolio/
├─ index.html                个人主页 + 作品集
├─ 404.html                  404 页面（GitHub Pages 自动使用）
├─ style.css
├─ main.js
├─ README.md
├─ assets/
│  ├─ favicon.svg
│  ├─ og-cover.png           分享卡片图 1200×630
│  ├─ wheel-cover.webp       「吃什么」转盘作品封面 800×400
│  ├─ english-quest-cover.webp  「英语任务小镇」作品封面 800×400
│  ├─ bie-dazhaohu-cover.webp  「别打招呼！」作品封面 800×400
│  ├─ heshan-cover.webp      「纸上河山」作品封面 800×400
│  ├─ mp-logo.webp           小程序 logo（64×64）
│  ├─ mp-family-home.webp    家属端 · 首页
│  ├─ mp-family-visits.webp  家属端 · 探视预约
│  ├─ mp-family-daily.webp   家属端 · 护理日报
│  ├─ mp-family-bills.webp   家属端 · 费用账单
│  ├─ mp-admin-home.webp     院长端 · 工作台
│  ├─ mp-admin-bills.webp    院长端 · 费用管理
│  └─ mp-login.webp          登录 / 选择身份页
└─ projects/
   ├─ dinner-wheel/          「吃什么」晚餐转盘（index.html / style.css / app.js / preview.webp）
   ├─ bie-dazhaohu/          「别打招呼！」早高峰楼梯大逃亡（OpenMotion 游戏副本）
   ├─ english-quest/         「英语任务小镇」背单词小游戏（index.html）
   ├─ gaoshu/                高等数学课件副本
   ├─ heshan/                「纸上河山」互动水墨（index.html）
   ├─ kuaiji/                会计课件副本
   ├─ miniprogram.html       小程序项目详情页
   └─ xianxia-survivors.html 修仙幸存者小游戏
```

## 分享与 SEO

- 首页、小程序详情页、游戏页都带 `canonical`、`og:*`、`twitter:*` 元信息，分享卡片图是 `assets/og-cover.png`（改图后注意保持 1200×630）；纸上河山页和「别打招呼！」页也带自己的分享信息，分享图分别是 `assets/heshan-cover.webp` 和 `assets/bie-dazhaohu-cover.webp`（均为 800×400）。
- 两个课件页和游戏页有 `description`、favicon 和「← 作品集」返回链接（由作品集副本自带，原目录 `E:\deep\gaoshu`、`E:\deep\kuaiji` 没有）；晚餐转盘页左上角有「← 作品集」返回入口；英语任务小镇页左下角有「← 作品集」悬浮入口；别打招呼！页左上角有圆角「← 作品集」返回入口；纸上河山页顶部有一个纸色「← 作品集」小胶囊（桌面居中，窄屏靠右）。
- `sitemap.xml` 收录首页、小程序页、三个游戏页、晚餐转盘、纸上河山和两个课件的全部页面。

## 已填入的个人信息

- **名字**：L1X1an（`index.html` 的标题、导航品牌、Hero、代码卡片、关于区、页脚；`projects/miniprogram.html` 的标题、导航品牌、页脚）
- **邮箱**：3412180782@qq.com（`index.html` 中 `mailto:` 链接和 `<span id="emailText">` 两处）
- **头像字母**：`index.html` 的 `.avatar` 里的「仙」；以后可以换成自己的图片（把 `<div class="avatar">仙</div>` 换成 `<img>` 即可）
- **简介 / 技能标签 / 关于我文案**：`index.html` 的 Hero 与 `#about` 区域，按当前作品情况撰写；随时可以继续改
- 小程序详情页的文案在 `projects/miniprogram.html`，如果小程序后续有新功能或新截图，同步更新即可。

## 同步课件副本

`projects/gaoshu` 和 `projects/kuaiji` 是复制品。如果改了原目录 `E:\deep\gaoshu`、`E:\deep\kuaiji`，重新同步：

```powershell
Copy-Item 'E:\deep\gaoshu\*' 'E:\deep\portfolio\projects\gaoshu' -Recurse -Force
Copy-Item 'E:\deep\kuaiji\*' 'E:\deep\portfolio\projects\kuaiji' -Recurse -Force
```

> 注意：作品集里的课件副本额外加了 `description`、favicon 和「← 作品集」链接，直接重新复制会把这些覆盖掉；同步后需要重新补上（或者以作品集副本为准，反向拷回原目录）。

## 同步「吃什么」转盘副本

`projects/dinner-wheel` 复制自 `E:\deep\dinner-wheel`。如果改了原目录，重新同步核心文件：

```powershell
Copy-Item 'E:\deep\dinner-wheel\index.html','E:\deep\dinner-wheel\style.css','E:\deep\dinner-wheel\app.js' 'E:\deep\portfolio\projects\dinner-wheel' -Force
```

> 注意：作品集副本的 `index.html` 顶部把品牌换成了「← 作品集」返回入口，`style.css` 多了 `.brand-back` 和移动端隐藏转盘 logo 的样式，`README.md` 的预览图改成了 `preview.webp`；直接全量覆盖会丢失这些改动。首页作品卡片用的封面图在 `assets/wheel-cover.webp`（800×400）。

## 同步「英语任务小镇」副本

`projects/english-quest` 复制自 `F:\英语游戏\index.html`。如果改了原文件，重新同步：

```powershell
Copy-Item 'F:\英语游戏\index.html' 'E:\deep\portfolio\projects\english-quest\index.html' -Force
```

> 注意：作品集副本在 `<body>` 开头加了一个左下角固定的「← 作品集」返回链接（内联样式，`href="../../index.html"`）；直接全量覆盖会丢失这个入口，同步后需要重新补上。首页作品卡片用的封面图在 `assets/english-quest-cover.webp`（800×400）。

## 同步《别打招呼！》副本

`projects/bie-dazhaohu` 复制自 `E:\deep\openmotion-data\games\f82dfa38-0bde-4322-ab2e-9ca32e8d7934` 的网页文件（index.html / style.css / client.js / logic.js / art.js / audio.js / assets/cover.png / assets/icon.svg；未复制 design 文档和 game.json）。

> 注意：作品集副本在 `index.html` 的 `<head>` 多了 `canonical` / `og:*` / `twitter:*` 分享信息和左上角的「← 作品集」返回入口；重新同步时会覆盖这些内容，需要补回。首页卡片用的 `assets/bie-dazhaohu-cover.webp` 是游戏封面裁成 2:1 后的 800×400 WebP。

## 同步「纸上河山」副本

源文件在 `E:\1\纸上河山\index.html`（单文件，零依赖），作品集副本在 `projects/heshan/index.html`。如果改了源文件，重新同步：

```powershell
Copy-Item 'E:\1\纸上河山\index.html' 'E:\deep\portfolio\projects\heshan\index.html' -Force
```

> 注意：作品集副本在 `<head>` 里多了 `canonical` / Open Graph / Twitter 元信息和 `.back` 返回胶囊的样式，`<body>` 里多了 `<a class="back">← 作品集</a>`；直接覆盖会丢掉这些入口，同步后需要重新补上。首页作品卡片用的封面图在 `assets/heshan-cover.webp`（800×400）。

## 更新小程序详情页

- 源码在 `E:\小程序\养老院家属端小程序-v2`，没有复制进站点。
- 截图更新：在微信开发者工具中打开项目（或复制一份把 `services/config.js` 的 `CLOUD_ENABLED` 改为 `false` 以使用本地演示数据），在模拟器里截取画面后替换 `assets/mp-*.webp`。原截图裁切自模拟器手机画面。
- 本次用到的真实数据：项目 22 个页面、3 种演示身份、5 个核心功能；`README.md` 记录的数据层 / 云端 / 端到端测试共 158 项（59 + 55 + 44），已实际运行全部通过。

## 本地预览

直接双击 `index.html` 即可。也可以起一个本地静态服务器（可选）：

```powershell
cd E:\deep\portfolio
python -m http.server 8000
# 然后打开 http://127.0.0.1:8000/
```

## 在线地址

- 主页：https://lilili-xian07.github.io/portfolio/
- 仓库：https://github.com/lilili-xian07/portfolio
- 托管：GitHub Pages（`main` 分支根目录），每次 `git push` 后自动重新发布，通常 1 分钟左右生效。
- 已放置 `robots.txt` 和 `sitemap.xml`；想让搜索引擎收录，还需到百度搜索资源平台 / Bing Webmaster 提交站点和 sitemap。

更新发布：

```powershell
cd E:\deep\portfolio
git add -A
git commit -m "更新说明"
git push
```

## 上线 / 部署建议（备用平台）

- **不需要构建**：把 `portfolio` 整个文件夹上传即可。
- 其他免费静态托管：Cloudflare Pages、Netlify 等；如果以后绑定自己的域名，国内外访问都会更稳定。
- 国内访问为主的话，可考虑国内静态托管 / 对象存储 + 已备案域名（大陆服务器需要 ICP 备案）。
- 所有路径都是相对路径，放在根目录或子目录都能用；不要用 `file://` 绝对路径。
- 页面没有外部字体、CDN、统计脚本；后续想加访问统计，可自行接入 Cloudflare Web Analytics 或百度统计。

## 维护备注

- 修改样式主要改 `style.css` 顶部的颜色变量（`--a` / `--b` / `--c` / `--d`）和 `--bg`。
- `main.js` 不依赖任何库，所有功能都有降级：没有 IntersectionObserver 时内容直接显示；`file://` 下复制邮箱自动走 `execCommand` 兜底。
- 想要博客 / 长文笔记时，再考虑迁移到 Astro 等静态站点框架；当前阶段保持纯静态最省心。
