# Raja's Blog

个人博客站点，用于记录技术笔记、旅行与生活内容。

站点地址：[https://blog.humraja.top/](https://blog.humraja.top/)

站点基于 [Hugo](https://gohugo.io/) 构建，主题使用
[DoIt](https://github.com/HEIGE-PCloud/DoIt) 子模块。

## 技术栈

- Hugo Extended `0.168.0`
- Node.js `>=22.13.0`（部署使用 24）
- DoIt theme `v1.0.2`
- Dart Sass `1.106.1`（随 npm 依赖安装）
- GitHub Actions 自动构建部署
- DoIt 内置 Fuse.js 站内搜索

本机 Hugo 建议固定版本，避免主题或 Hugo 上游更新导致构建结果不一致。

## 目录说明

- `content/`：博客正文与页面内容
- `static/`：静态资源，原样发布
- `assets/`：站点级样式与交互脚本
- `assets/images/`：由 Hugo 按文章引用发布的原图
- `layouts/`：站点级模板覆盖
- `docs/`：站点设计与维护规范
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
安装依赖与构建时请使用同一架构的 Node.js，避免在 Apple Silicon 上混用 x64 和 arm64 导致找不到 Dart Sass。
脚本优先使用 `HUGO` 环境变量指定的程序，其次查找 `.tools/hugo-0.168.0/hugo`（Windows 下为 `hugo.exe`），最后从 PATH 查找。

开发和生产环境共用 Fuse.js 站内搜索，无需搜索密钥。首次搜索按需加载本站生成的 `index.json`。
验证生产配置时使用 `npm run preview`。

站点通过 `assets/css/site.scss` 加载上游主题与 `assets/css/_blog.scss` 自定义样式，Dart Sass 仅忽略上游依赖的
弃用提示；本项目的构建警告仍由 `npm run check` / `make check` 阻止发布。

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

[站点维护规范](docs/maintenance.md) 说明首页定位、导航分组、专题接入、排版变量、交互行为和发布验收要求。
新增图书专题、外部站点或修改页面样式时，先阅读该文档。

- 不直接修改 `themes/DoIt/` 内的上游主题文件，站点定制放在 `assets/` 或 `layouts/`
- `public/`、`resources/` 为构建产物，默认不提交
- 配置集中维护在 `config.toml`，导航、搜索、主题参数调整建议一次性提交
- 图片和附件文件名建议使用小写加连字符，并确保 Markdown 引用路径大小写一致
- 正文配图和封面随仓库发布。从思源或外部图床转存时遵循[图片与附件约定](docs/maintenance.md#图片与附件)，保留[原图出处](assets/images/sources.json)。运行 `make check` 检查发布目录中的资源和站内链接
- 涉及布局、样式、配置的改动，提交前至少执行 `make check`
- API Key、部署凭据等敏感信息只通过环境变量或 GitHub Secrets 注入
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

推送到 `master` 后触发 GitHub Actions：

1. 拉取仓库和子模块
2. 安装 Hugo Extended `0.168.0`
3. 安装固定版本的 Netlify CLI
4. 执行 `make check`，通过后生成 `public/`
5. 部署 `public/` 到 Netlify

搜索索引 `public/index.json` 随站点一起发布，不需要单独上传。

部署相关密钥通过 GitHub Secrets 注入：

- `NETLIFY_SITE_ID`
- `NETLIFY_AUTH_TOKEN`
