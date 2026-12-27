# 站点维护规范

本文约定博客的信息结构、视觉层级和交互行为。环境初始化与部署命令见 [README](../README.md)。

## 首页与导航

首页以笔记列表为核心，保留个人简介、主题筛选和最近文章。专题与外部站点入口放在右上角导航，不在正文列表前放置大型入口卡片。

导航分为三类：

| 类型 | 位置 | 内容 |
| --- | --- | --- |
| 站内浏览 | 顶部主导航 | 首页、时间轴、标签、分类、关于 |
| 图书专题 | 右上角“图书专题”下拉菜单 | DDIA 等图书的阅读笔记和交互手册入口 |
| 外部站点 | 右上角“站点”下拉菜单 | 算法手记等独立站点 |

专题文章正常参与首页、分类和搜索，不因有导航入口而重复建立另一套文章内容。外部站点由各自仓库维护，博客仅保留链接，不使用 iframe 或复制题解来同步内容。

## 新增导航入口

所有入口维护在 [`config.toml`](../config.toml) 的 `menu.main` 中。桌面与手机端读取同一配置，不在模板或脚本中另写专题列表。

| 字段 | 约定 |
| --- | --- |
| `identifier` | 全站唯一且稳定的标识，使用小写英文和连字符 |
| `parent` | 图书专题使用 `books`，外部站点使用 `sites` |
| `name` | 简短的显示名称 |
| `url` | 站内使用 `/路径/`；外站使用完整 HTTPS 地址 |
| `title` | 下拉项的一句话简介 |
| `weight` | 同级菜单的显示顺序，数字小的在前 |

先创建可访问的专题文章，再向 `menu.main` 追加菜单项。例如：

```toml
[[menu.main]]
identifier = "new-book"
parent = "books"
name = "图书名称"
url = "/new-book-review/"
title = "这份阅读笔记的内容简介"
weight = 2
```

新增外站使用相同结构，将 `parent` 设为 `sites`，并填写完整外站地址。保留 `books`、`sites` 两个父级标识，新增条目时不增加平级顶栏按钮。

站内入口在当前窗口打开；外站在新窗口打开，保留外链标记以及 `rel="noopener noreferrer"`。

## 图书专题与 HTML 手册

图书专题使用“博客文章入口 + 独立手册”的组织方式：文章提供标题、摘要、分类与搜索收录；独立 HTML 保留自身的阅读和交互布局。

DDIA 的文件对应关系为：

| 文件 | 职责 |
| --- | --- |
| [`content/posts/ddia-review.md`](../content/posts/ddia-review.md) | 博客文章入口，访问路径 `/ddia-review/` |
| [`static/notes/ddia/index.html`](../static/notes/ddia/index.html) | 公开交互手册，访问路径 `/notes/ddia/` |
| [`layouts/_shortcodes/note-entry.html`](../layouts/_shortcodes/note-entry.html) | 文章内的阅读与离线下载入口 |

其他手册沿用 `static/notes/<slug>/index.html` 的目录组织，并在文章中提供入口。复用短代码时检查标题、路径和下载文件名；当前 `note-entry` 的下载文件名为 `ddia-review-public.html`，不能直接当作任意手册的通用下载名。

只纳入公开版本及其必要资源，资源路径应能在发布目录下解析。离线下载应保留阅读交互，不携带读者的个人笔记和自评；这些数据在浏览器本地保存，通过独立备份文件迁移。

## 图片与附件

从思源、Typora 等工具导出时，逐张核对文章引用和公开范围。编辑器的本机服务只能在作者设备上访问，Hugo 不会自动复制这些 URL 对应的附件。调试地址、配置项和小程序口令用行内代码展示。

正文和封面原图统一放到 `assets/images/<主题>/`，文件名用小写字母、数字和连字符。Markdown 使用站点根路径，例如 `![二叉树的层数与节点](/images/algorithms/binary-tree.png)`。DoIt 会读取尺寸并发布被引用的图片。直接写在 HTML、独立手册或下载链接里的文件放在 `static/`，引用时省去 `static` 前缀。文件名大小写要完全一致。

外部图片确认可以转载后再转存，保留署名、水印和动画，清理照片中的定位信息。按实际图片格式选择扩展名。在[图片来源表](../assets/images/sources.json)按站内路径记录公开原址，同一张图片可记录多个出处。来源表仅供仓库查阅，构建无需请求原图床。文章中的参考链接仍指向原文。

多图游记可用 DoIt 的 `image` 短代码，设置 `optimise=true linked=false` 让 Hugo 从本地大图生成多种宽度的 WebP 预览，点击仍可查看原图。示例见[日本游记](../content/posts/日本之行（2024.4.26-5.2）.md)。列表封面由模板统一生成缩略图。

## 字体、字号与颜色

样式统一在 [`assets/css/_blog.scss`](../assets/css/_blog.scss) 中维护。页面标题、导航和正文继承 `--blog-font-family`，代码保留等宽字体。

新增样式优先使用现有语义变量，不为同类文字单独指定字号：

| 用途 | 变量 | 字号 |
| --- | --- | --- |
| 眉题等短标签 | `--blog-text-label` | 12px |
| 导航、日期、阅读时长、辅助说明 | `--blog-text-small` | 14px |
| 正文、文章摘要 | `--blog-text-body` | 16px |
| 列表标题、正文三级标题 | `--blog-text-title` | 20px |
| 正文二级标题 | `--blog-text-h2` | 24px |
| 文章与归档页主标题 | `--blog-text-h1` | 随视口在 24–30px 之间变化 |

站点标识和首页站名使用独立的品牌层级，不将其字号用于普通文章标题。常规字重使用 400，强调使用 600 或 700；通过字号层级、间距与颜色区分信息，不任意混用字体。

正文行高以 1.85–1.9 为基准。长标题、标签和中英文混排应自然换行，代码块保留横向滚动或换行控制。

颜色使用现有语义变量，如 `--global-font-color`、`--global-font-secondary-color`、`--blog-accent`、`--blog-soft`。新增组件同时适配浅色与深色主题，不在局部写死只适用于单一主题的文字或背景色。

## 交互与响应式

下拉菜单使用原生 `details` / `summary`。点击或 Enter、Space 均可展开，Tab 可进入链接，Escape 关闭并将焦点返回触发项；点击外部或切换菜单时关闭先前菜单。焦点样式必须可见，不能只依赖悬停操作。

桌面下拉列表限制高度并允许滚动。手机端子菜单在导航内部展开，主项与子项统一左对齐，导航整体可滚动，不遮住无法访问的条目。

站点采用两个不同的布局断点：

- 导航在视口宽度不超过 680px 时切换为手机菜单。
- 文章目录在视口宽度不超过 1000px 时使用文内折叠目录与抽屉。

桌面文章目录支持收起、正文加宽与恢复，偏好保存在当前浏览器。该偏好不应隐藏手机端目录，也不应影响正文锚点导航。

## 文件职责与主题覆盖

| 文件 | 职责 |
| --- | --- |
| [`config.toml`](../config.toml) | 菜单、搜索和站点公共配置 |
| [`layouts/home.html`](../layouts/home.html) | 首页与笔记列表布局 |
| [`layouts/summary.html`](../layouts/summary.html) | 列表摘要与文章元信息 |
| [`layouts/_partials/header.html`](../layouts/_partials/header.html) | 站点页头及搜索、主题切换工具 |
| [`layouts/_partials/navigation/menu.html`](../layouts/_partials/navigation/menu.html) | 统一渲染桌面与手机分组导航 |
| [`assets/js/navigation.js`](../assets/js/navigation.js) | 菜单关闭与焦点交互 |
| [`assets/js/reading.js`](../assets/js/reading.js) | 文章目录与阅读布局 |
| [`assets/js/sw.js`](../assets/js/sw.js) | 同源页面导航断网时的提示页，保留服务器返回的 HTTP 状态 |
| [`scripts/check-site.mjs`](../scripts/check-site.mjs) | 离线检查构建后的资源、站内链接与锚点 |
| [`assets/css/site.scss`](../assets/css/site.scss) | 加载主题和站点样式 |
| [`assets/css/_blog.scss`](../assets/css/_blog.scss) | 排版变量、颜色和布局样式 |

不直接修改 `themes/DoIt/`。定制通过根目录的 `assets/` 和 `layouts/` 覆盖；主题升级时，对照上游复核已有覆盖文件，尤其是页头中的搜索和主题切换工具。

`public/`、`resources/` 是构建产物；`.tools/` 是本机工具与临时验证文件，均不作为站点源码提交。仓库文档只记录现行规则、文件职责和维护方法，不保留执行日志、排障经过、临时路径、截图记录或一次性的测试结果。

## 搜索与依赖

开发和生产共用 DoIt 内置的 Fuse.js。Hugo 生成 `public/index.json`，索引随站点一起发布；浏览器读取本站索引并在本地检索，无需搜索密钥或外部索引上传。

搜索引擎脚本必须在主题初始化前加载。维护 `page.library.js.searchEngine` 时保留 `defer = true`，并使用 `fuse-script` 作为脚本 ID，避免主题再次动态加载同一依赖。

构建入口从锁定主题生成搜索覆盖文件，为结果链接加引号以保留尾斜杠，并让首次连续输入共用同一个 Fuse 索引加载任务。加载失败后可再次输入重试。主题升级时逐项复核这些修复。生产环境启用资源指纹，主题主脚本由 [script.html](../layouts/_partials/scratch/script.html) 按覆盖文件内容生成版本参数。

Hugo、主题和 npm 依赖按仓库锁定版本维护。升级时同步检查子模块引用、`package.json`、`package-lock.json` 与部署工作流，使用 `npm ci` 和 `scripts/hugo.mjs` 验证构建。

## 验收与发布

修改配置、布局或样式后，提交前至少运行：

```bash
make check
```

`make check` 和 `npm run check` 在 Hugo 构建后检查 HTML、CSS、站点图标、搜索脚本和索引链接。遇到外链图片、本机地址、HTTP 子资源、缺失的站内文件或锚点时返回失败。外部参考链接的可用性单独验证，不阻塞发布。修改检查规则后运行 `node --test scripts/check-site.test.mjs`。

移动文章或删除资源后，旧的 `public/` 可能掩盖断链。可用 `node scripts/hugo.mjs --panicOnWarning -d <新目录>` 生成一份干净的构建，再用 `node scripts/check-site.mjs <新目录>` 检查。项目内的临时构建目录放在 `.tools/` 下。

根据改动范围实际点击相关页面，验证以下行为：

- 首页、文章、归档、分类与分页能正常访问，首页仍以笔记为主。
- 桌面和手机导航链接一致，下拉菜单支持点击、键盘操作、关闭与长列表滚动。
- 320px、390px、680px、681px、1000px、1024px、1440px 和 1920px 等视口下无横向溢出、导航重叠或弹层裁切；浅色和深色主题均可阅读。
- 桌面和手机首次快速搜索能返回结果；修改脚本加载方式时，模拟依赖慢加载，检查控制台无错误。
- 修改阅读布局时，回归目录收起与恢复、偏好保存、锚点跳转，以及代码复制、换行和折叠。
- 修改专题入口时，验证文章、独立手册、离线下载和外站往返跳转，等待新窗口到达目标地址后再判断内容是否加载完整。

纯文档修改检查链接、路径、示例和事实与实现一致，不必重复运行未受影响的界面测试。

提交遵循 Conventional Commits；文档使用 `docs:`。推送到 `master` 会自动构建、部署并更新搜索索引。发布后确认工作流成功，并在正式站点复核本次受影响的交互。
