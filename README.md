# BubbleShark Nexus

BubbleSharkPanel 的官方产品入口、安装中心、版本动态与常见问题站点。面向《饥荒联机版》（DST）自托管服务器与家庭 NAS 服主，使用 Nuxt 4、Nuxt Content 3、Tailwind CSS 4、Vue 3 与 TypeScript 构建。

当前已对齐 **BubbleSharkPanel `v1.1.0`（Stable）** 基线，支持 **深海海雾浅色 / 深渊声呐暗色** 双主题切换，覆盖 Docker、NAS 单容器（`embedded`）与 Native systemd 三大部署模式，并提供 15 条来源可追溯的 FAQ 与版本更新日志。

## 本地运行

需要 Node.js 22.12+（推荐 24）与 pnpm 10.33.0。Nuxt Content 使用 Node 内置 SQLite。

```sh
pnpm install
pnpm dev
```

开发地址：`http://127.0.0.1:3000`。

```sh
pnpm check:baseline
pnpm test
pnpm typecheck
pnpm generate
pnpm preview
```

静态产物位于 `.output/public`。部署到全新 Debian 12 服务器见 [静态网站部署步骤](docs/debian-deployment.md)，配套 Nginx 配置位于 `deploy/nginx-nexus.conf`。

## 页面

| 路由 | 内容 |
| --- | --- |
| `/` | 产品介绍、深海声呐视窗、面板能力实景与交互视图、四步开服、三模式部署对比与社区/开源服务入口 |
| `/install` | Docker / NAS 单容器（6 平台预设生成 `docker-compose.nas.yml`） / Native systemd 配置器、首次登录凭据（含 NAS `admin-credentials.txt`）、端口表与环境自检 |
| `/faq` | 15 条跨主题 FAQ，支持分类筛选、高频标签、关键词/错误码搜索、问题锚点复制与上游原文出处 |
| `/changelog` | 解析同步自上游的 `CHANGELOG.md`，展示 1.x 兼容承诺与从早期 Beta 到稳定版的完整版本演进 |

## Panel 内容基线

Panel 官方仓库为 [PMAT77/bubble-shark-panel](https://github.com/PMAT77/bubble-shark-panel)。

```sh
# 从 GitHub 最新非预发布 Release 同步
pnpm sync:panel

# 同步指定正式版本，可核对完整 commit SHA
pnpm sync:panel --tag v1.1.0 --expected-sha f1f03f494618f83ed2d1da7a0cba81b8f492d049

# 从本地仓库读取该 Release 的精确 git blob
pnpm sync:panel --local ../bubble-shark-panel
```

同步查询 GitHub Release 元数据并将 tag 解析为 commit；本地方式还会校验 tag 与远端 commit 相同。同步不会读取 Panel 工作区中的未发布修改。草稿、预发布、非法版本及 SHA 不一致会中止同步；低于已提交基线的版本会跳过。

同步输出：

- `data/release.json`：版本、安装器 URL 与 SHA-256、NAS Compose 资产与校验、端口、环境要求、预览图、赞助信息与来源摘要。
- `data/panel/`：对应 commit 的 15 份上游文档、安装脚本、NAS Compose 模板、术语表、变更记录与品牌素材原文。
- `content/faq/`：依据原文章节生成的 15 条 FAQ 内容；同步时覆盖，请在 `scripts/panel-baseline.mjs` 中维护生成规则。
- `public/logo/shark.png`、`public/favicon.png`：Panel 品牌素材。

`pnpm check:baseline` 检查来源哈希、提取事实与生成 FAQ 的一致性。常规开发和构建使用已提交的快照，无需访问 GitHub。

## 发布与 GitHub Pages

将 `.env.example` 复制为 `.env`，可为本地静态构建配置站点地址：

```dotenv
NUXT_PUBLIC_SITE_URL=https://your-domain.example
```

配置后重新生成静态站点，生成正式 canonical、OpenGraph URL、sitemap 与 robots。未配置域名时，robots 默认禁止索引且不会生成虚构的 canonical。

推送到 `main` 后，`.github/workflows/deploy-pages.yml` 会执行同一组检查、生成 `.output/public` 并发布到 GitHub Pages。首次发布默认使用 `https://pmat77.github.io/bubble-shark-nexus/`；自定义域名 `https://bubble-shark.online` 通过仓库变量配置 `NEXUS_APP_BASE_URL=/` 与 `NEXUS_SITE_URL=https://bubble-shark.online`。

`.github/workflows/ci.yml` 执行常规验证并上传构建 artifact。`.github/workflows/sync-panel.yml` 接收 `panel-release` dispatch 或手动触发，检查通过后自动提交生成文件并推送 `main`，触发 CI 与 GitHub Pages 部署。

## 文档与许可

- [执行计划原文](docs/execution-plan.md)
- [计划审查与后续任务](docs/plan-review.md)
- [初始化与验证记录](docs/initialization.md)

原创代码使用 [MIT](LICENSE)。Panel 原文与品牌素材保留 [Panel MIT 许可](data/panel/LICENSE)。Vue Bits SpotlightCard 使用独立的 [MIT + Commons Clause](licenses/vue-bits.txt)，出处见 [NOTICE](NOTICE)。
