# Raja's Blog

个人博客站点，用于记录技术笔记、旅行与生活内容。

站点地址：[https://blog.humraja.top/](https://blog.humraja.top/)

站点基于 [Hugo](https://gohugo.io/) 构建，主题使用
[DoIt](https://github.com/HEIGE-PCloud/DoIt) 子模块。

## 技术栈

- Hugo Extended `0.168.0`
- DoIt theme `v1.0.2`
- Dart Sass `1.106.1`（随 npm 依赖安装）
- GitHub Actions 自动构建部署
- Algolia DocSearch 索引上传

本机 Hugo 建议固定版本，避免主题或 Hugo 上游更新导致构建结果不一致。

## 目录说明

- `content/`：博客正文与页面内容
- `static/`：静态资源，原样发布
- `assets/`：站点级样式覆盖
- `layouts/`：站点级模板覆盖
- `themes/DoIt/`：DoIt 主题子模块，不直接修改
- `config.toml`：站点、主题、搜索、导航等配置
- `.github/workflows/deploy.yml`：生产部署流程

## 初始化

```bash
git submodule update --init --recursive
npm ci
hugo version
```

期望 Hugo 版本：

```text
hugo v0.168.0+extended
```

如果使用 Homebrew，可固定本机版本：

```bash
brew pin hugo
```

## 本地开发

```bash
npm run dev
```

访问：

```text
http://localhost:13131/
```

生产环境模拟：

```bash
npm run preview
```

构建验证：

```bash
npm run build
npm run check
```

也可以使用 `make server`、`make serve-prod`、`make build` 和 `make check`。
这些命令统一调用 `scripts/hugo.mjs`，自动使用当前平台的 Dart Sass。
Windows 本地可将 Hugo 放在 `.tools/hugo-0.168.0/hugo.exe`，其他环境从 PATH 查找，
也可以通过 `HUGO` 环境变量指定程序路径。

开发环境自动使用 Fuse 站内搜索，无需配置密钥；生产环境保留 Algolia。
本地预览不会启用评论和 PWA，完整验证时使用 `npm run preview` 并注入公开查询配置。

站点通过 `assets/css/site.scss` 加载上游主题与 `assets/css/_blog.scss` 自定义样式，Dart Sass 仅忽略上游依赖的
弃用提示；本项目的构建警告仍由 `npm run check` / `make check` 阻止发布。

文章页支持收起右侧目录，收起后正文自动加宽；可通过文首按钮或浮动按钮恢复。
目录偏好保存在当前浏览器，不影响手机端的折叠目录和目录抽屉。

## 内容约定

新增文章建议使用：

```bash
node scripts/hugo.mjs new content posts/<slug>.md
```

文章 front matter 建议补齐：

- `title`
- `description`
- `date`
- `lastmod`
- `tags`
- `categories`
- `featuredImagePreview`

首页摘要优先使用 `description`。如果没有 `description`，会兜底使用正文摘要并截断。

## 维护约定

- 不直接修改 `themes/DoIt/` 内的上游主题文件，站点定制放在 `assets/` 或 `layouts/`
- `public/`、`resources/` 为构建产物，默认不提交
- 配置集中维护在 `config.toml`，导航、搜索、主题参数调整建议一次性提交
- 图片和附件文件名建议使用小写加连字符，并确保 Markdown 引用路径大小写一致
- 涉及布局、样式、配置的改动，提交前至少执行 `make check`
- API Key、Algolia 凭据等敏感信息只通过环境变量或 GitHub Secrets 注入
- Commit 信息遵循 Conventional Commits，例如 `feat:`、`fix:`、`chore:`

## 友情链接

友情链接页面可使用 `friend` shortcode：

```html
<div class="flink" id="article-container">
  <div class="friend-list-div">
    {{< friend name="{友链名}" url="{友链地址}" logo="{友链图标链接}" word="{友链描述}" >}}
  </div>
</div>
```

## 部署

右上角“图书专题”收纳 DDIA 等图书笔记，“站点”链接到独立的 [LeetCode 题解导航](https://0raja.github.io/leetcode/)。
入口统一维护在 `config.toml` 的 `menu.main`：新增图书专题时设置 `parent = "books"`，新增站点时设置 `parent = "sites"`。
菜单按 `weight` 排序，`title` 用于下拉项简介；外站在新窗口打开。首页正文保留笔记列表。
题解内容和复习功能在 [LeetCode 仓库](https://github.com/0RAJA/leetcode) 维护。

DDIA 公开版保存在 `static/notes/ddia/index.html`，以独立静态页提供完整交互。
`content/posts/ddia-review.md` 是博客文章入口，负责首页、分类和搜索收录。
更新手册时只替换公开版 HTML；个人笔记和自评由读者在浏览器中通过 JSON 单独备份。

推送到 `master` 后触发 GitHub Actions：

1. 拉取仓库和子模块
2. 安装 Hugo Extended `0.168.0`
3. 安装固定版本的 Netlify CLI
4. 执行 `make check`，通过后生成 `public/`
5. 部署 `public/` 到 Netlify
6. 上传 `public/index.json` 到 Algolia 索引 `raja-blog`

部署相关密钥通过 GitHub Secrets 注入：

- `ALGOLIA_APPLICATION_ID`
- `ALGOLIA_SEARCH_API_KEY`
- `ALGOLIA_ADMIN_API_KEY`
- `NETLIFY_SITE_ID`
- `NETLIFY_AUTH_TOKEN`

本地如需验证 Algolia 搜索配置，可在运行 Hugo 前注入公开查询配置：

```bash
export HUGO_PARAMS_SEARCH_ALGOLIA_APPID="your-application-id"
export HUGO_PARAMS_SEARCH_ALGOLIA_SEARCHKEY="your-search-api-key"
make server
```
