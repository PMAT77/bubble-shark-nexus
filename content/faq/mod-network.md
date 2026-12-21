---
slug: "mod-network"
title: "Mod 市场加载失败，代理在哪里配置？"
category: "Mod"
keywords: ["mod","steam","代理","网络","市场"]
errorCodes: []
relatedDocs: ["docs/reference.md"]
order: 15
sourceRef: "72040f09a0e8a8fba5c83dc98f04767fe4214185"
---

Mod 文件由面板内置下载器直接从 Steam 官方 CDN 分块下载并共享本机缓存；游戏本体由 SteamCMD 安装与更新。

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `BSP_STEAM_HTTPS_PROXY` | 空 | Mod 市场与 Mod CDN 的面板侧代理（Docker 访问宿主机代理写 `http://host.docker.internal:端口`） |
| `BSP_STEAM_WEBAPI_BASE_URL` | 官方 | `api.steampowered.com` 反代地址，带路径前缀时结尾须加 `/` |
| `BSP_STEAM_COMMUNITY_BASE_URL` | 官方 | `steamcommunity.com` 反代地址 |
| `BSP_STEAM_WEBAPI_KEY` | 空 | 配置 Steam 官方 Web API Key 后工坊列表改走 Steam Web API，不受创意工坊页面改版影响 |
| `BSP_STEAM_RELAY_URL` | 空 | Mod 市场列表中继地址（仅代理列表，不代理文件下载） |
| `BSP_MOD_CACHE_MAX_BYTES` | `5368709120`（5 GiB） | 本机共享 Mod 缓存容量上限；设 `0` 在任务完成后清理 |
| `BSP_STEAMCMD_WORKSHOP_DOWNLOAD_TIMEOUT_MS` | `3600000` | 单项 Mod CDN 下载超时（毫秒，不含排队时间） |
| `BSP_STEAMCMD_INSTALL_MAX_ATTEMPTS` | `5` | 游戏本体安装重试次数（上限 20，国内建议 `8`） |
| `BSP_STEAMCMD_APP_UPDATE_TIMEOUT_MS` | `3600000` | 单次 `app_update` 超时（毫秒），慢网络可调至 2 小时 |
| `BSP_STEAMCMD_HTTPS_PROXY` | 空 | SteamCMD 侧代理地址（Docker 访问宿主机写 `host.docker.internal`，`127.0.0.1` 指容器自身） |
| `BSP_STEAMCMD_INSTALL_RETRY_DELAYS_MS` | `4000,8000,8000,8000` | 每次重试前的等待毫秒数，逗号分隔 |

Steam 不可达时，Mod 市场会回退到最近 7 天内的离线缓存并标注更新时间；可在面板「系统设置 → 环境自检」查看当前生效链路与代理状态。

*(已废弃兼容项：`BSP_INSTALL_DEFER_DST_IMAGE_PULL`、`BSP_STEAMCMD_DOWNLOAD_REGION` 与历史 `GSH_*` 前缀仍兼容读取，无需在新部署中配置。)*

---

完整键名与逐项注释见 [`panel.env.example`](https://github.com/PMAT77/bubble-shark-panel/blob/72040f09a0e8a8fba5c83dc98f04767fe4214185/panel.env.example)，本页与脚本默认值不一致时以 `sudo bash ./scripts/install.linux.sh --help` 输出为准。
