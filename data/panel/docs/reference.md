# 参数速查

安装器参数与面板环境变量速查。安装时使用[安装器参数](#安装器参数)与[安装选项](#安装选项)；装完后修改 `/opt/bubblesharkpanel/panel.env` 调整面板行为（Native 执行 `sudo bsp restart` 生效，Docker 执行 `sudo bsp start` 使新环境变量生效）。

跳转：[安装器参数](#安装器参数) · [安装选项](#安装选项) · [访问与地址](#访问与地址) · [账号与安全](#账号与安全) · [镜像与更新](#镜像与更新) · [内存与资源](#内存与资源) · [存储与备份](#存储与备份) · [插件与 MCP](#插件与-mcp) · [网络与下载](#网络与下载) · [Steam 与 Mod 市场](#steam-与-mod-市场)

## 安装器参数

| 参数 | 取值 | 用途 |
| --- | --- | --- |
| `--mode` | `auto` / `docker` / `native` | 部署模式；管道安装时 `auto` 默认 Docker，建议显式指定；NAS 单容器镜像部署请设环境变量 `BSP_RUNTIME_MODE=embedded` |
| `--network` | `auto` / `cn` / `global` | 网络档位；`cn` 临时切国内 apt 源、提高 SteamCMD 重试次数并在 Docker 模式优先走离线镜像包 |
| `--no-swap` | — | 关闭首装自动创建 Swap 文件（等同 `BSP_SWAP_ON_INSTALL=0`） |
| `--open-panel-port` | — | 在本机防火墙放行面板端口（默认 `9527/tcp`） |
| `--open-dst-ports` | — | 在本机防火墙放行 6 个默认 DST UDP 端口 |
| `--check` | — | 仅打印环境体检报告，不改动系统；有阻塞项时退出码为 1 |
| `-h`, `--help` | — | 打印全部参数与支持的环境变量 |

安装器默认不改本机防火墙；加 `--open-*` 也只影响 `ufw` / `firewalld`，云厂商安全组与 NAT 转发仍需手动配置。

## 安装选项

在安装命令前用 `sudo env 变量=值` 传入（部署模式与网络档位也可改用 `--mode` / `--network`）：

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `BSP_INSTALL_MODE` | `auto` | 同 `--mode` |
| `BSP_NETWORK_PROFILE` | `auto` | 同 `--network` |
| `BSP_RELEASE_TAG` | `v1.4.2` | 指定安装或升级的目标版本 |
| `BSP_PANEL_ENV_PRESET` | `auto` | 内存预设档位：`auto` / `small` / `medium` / `large` / `none` |
| `INSTALL_STEAMCMD_IMAGE` | `1` | 设 `0` 跳过预拉 SteamCMD 镜像 |
| `USE_CN_DEBIAN_MIRROR` | `0` | 设 `1` 让 apt 优先使用国内镜像 |
| `HIDE_ADMIN_PASSWORD` | `0` | 设 `1` 不在安装摘要打印初始密码（输出重定向到日志时用） |
| `STRICT_INSTALLER_ASSET_CHECKSUM` | `1` | 安装资源校验和强校验，不建议关闭 |
| `PANEL_INSTALL_DIR` | `/opt/bubblesharkpanel` | 安装目录（存放 `panel.env` 与 Compose / Release 文件） |
| `PANEL_DATA_DIR` | `/var/lib/bubblesharkpanel` | 数据目录（数据库、实例与备份） |
| `PANEL_LOG_DIR` | `/var/log/bubblesharkpanel` | 日志与安装状态目录 |

<details>
<summary>首装自动配置 Swap 的规则</summary>

首次安装时，若主机总内存低于 8192 MiB 且当前没有启用中的 Swap，安装器会自动创建 Swap 文件并写入 `/etc/fstab`：低于 3800 MiB 创建 4 GiB、3800–5119 MiB 创建 3 GiB、5120–8191 MiB 创建 2 GiB。已有 Swap 保持不变，显式 `BSP_SWAP_SIZE` 优先；旧版本升级机器可手动执行 `sudo bsp setup-swap`。详见[内存档位](MEMORY.md)。

</details>

## 访问与地址

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `PANEL_PORT` | `9527` | 面板对外端口，修改前先在安全组放行新端口 |
| `PANEL_PUBLIC_URL` | 自动探测 | 显式指定对外访问地址（域名或公网 IP），设置后跳过自动探测 |
| `PANEL_HOST` | 自动探测 | 显式指定面板主机地址，同样跳过探测 |
| `BSP_PANEL_AUTO_PUBLIC_IP` | `1` | 设 `0` 关闭对外 IP 自动探测 |
| `BSP_PANEL_PUBLIC_IP_BUDGET_SECONDS` | `3` | 对外 IP 探测总耗时预算（秒） |

自动探测按「显式指定 → 网卡公网地址 → 云平台元数据 → 出站 IP 探测 → 本机地址」依次尝试，并在安装摘要括号里标明来源。

## 账号与安全

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `ADMIN_USERNAME` | `superadmin` | 初始管理员用户名，公网部署建议改名 |
| `ADMIN_PASSWORD` | 随机生成 | 初始管理员密码，留空由面板随机生成 |
| `FORCE_PASSWORD_CHANGE` | `1` | 首次登录强制修改密码 |
| `BSP_PASSWORD_RECOVERY_TOKEN` | 空 | 设为至少 16 位随机串后，登录页「忘记密码」可在线重置密码 |
| `BSP_SYNC_ADMIN_PASSWORD_FROM_ENV` | `0` | 设 `1` 启动时将 `ADMIN_PASSWORD` 写回数据库，用完改回 `0` |
| `BSP_GUEST_LOGIN_ENABLED` | `0` | 开启只读游客免密预览入口（仅 Native 或 `embedded` + `production` 模式生效） |
| `BSP_GUEST_LOGIN_ACCOUNT` | `guest` | 游客账号名，不可与 `ADMIN_USERNAME` 相同 |

> 开启游客预览须满足三条前提：仅 Native 或 `embedded`（不挂载 Docker Socket）模式生效、在反向代理层额外加访问控制、切勿在含敏感数据的生产面板开放（游客可读配置、玩家名单、备份列表与控制台日志）。详见 [SECURITY.md](../SECURITY.md)。

## 镜像与更新

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `PANEL_IMAGE` | `ghcr.io/pmat77/bubblesharkpanel:v1.4.2` | 统一镜像完整引用（tag 或 digest），自建仓库时设置 |
| `BSP_IMAGE_SOURCE` | `auto` | 安装阶段取镜像方式：`auto`（国内档或层不可达走离线包，否则直拉）/ `offline` / `native` |
| `BSP_FORCE_IMAGE_PULL` | `0` | 设 `1` 时本地已有同名镜像也强制重新拉取 |
| `DOCKER_PULL_STALL_SECONDS` | `90` | 直拉镜像连续无进度的超时放弃秒数 |
| `GHCR_LAYER_PROBE_MAX_SECONDS` | `20` | 体检探测 GHCR 镜像层可达性的超时秒数 |
| `BSP_IMAGE_MIRRORS` | 空 | 备选容器镜像仓库前缀，逗号分隔按序尝试 |
| `BSP_GITHUB_PROXY` | 内置代理池 | 固定单一 GitHub 加速代理（如 `https://gh-proxy.com/`），安装与更新共用 |
| `BSP_GITHUB_API_BASE` | `https://api.github.com` | 「检查更新」使用的 GitHub API 基址，直连超时可指向反代 |
| `BSP_PANEL_UPDATE_SOURCE` | `auto` | 面板内下载更新来源：`auto` / `offline`（仅离线包）/ `pull`（仅 GHCR） |
| `BSP_PANEL_UPDATER_IMAGE` | 空 | Docker 面板内更新使用的 updater 镜像，留空自动选择 |

面板「系统设置 → 面板与游戏版本」页面里的更新来源选择优先于这里的默认值。

## 内存与资源

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `BSP_STEAMCMD_CONTAINER_MEMORY_MB` | 不限制 | SteamCMD 子容器内存硬上限（MiB） |
| `BSP_STEAMCMD_CONTAINER_MEMORY_SWAP_MB` | 不限制 | SteamCMD 子容器 `memory + swap` 上限（MiB） |
| `BSP_DST_CONTAINER_MEMORY_MB` | 不限制 | 单个游戏分片内存硬上限（MiB） |
| `BSP_DST_CONTAINER_CPU_QUOTA` | 不限制 | 单个游戏分片 CPU 配额 |
| `BSP_HOST_STEAMCMD_PLANNING_MB` | `1280` | 安装前内存守卫预留值（MiB） |
| `BSP_HOST_DST_PLANNING_MB` | `512` | 启动守卫的单分片规划下界（MiB） |
| `BSP_HOST_MEMORY_HEADROOM_MB` | `512` | 启动与安装守卫额外预留余量（MiB） |
| `BSP_HOST_MIN_AVAILABLE_MB` | 不设置 | 设 `0` 关闭启动前内存守卫；`embedded` 模式下默认仅告警不拦截，设为正整数则恢复硬拦截 |
| `BSP_SWAP_ON_INSTALL` | `1` | 首装小内存机自动建 Swap，设 `0` 关闭 |
| `BSP_SWAP_SIZE` | 手动 `2G` / 首装按档位 | 显式 Swap 大小；首装默认按总内存分 `4G` / `3G` / `2G` |
| `BSP_SWAP_FILE` | `/swapfile-bsp` | `bsp setup-swap` 创建的 Swap 文件路径（禁止覆盖未启用文件） |
| `BSP_SHARD_READY_WAIT_SEC` | `300` | 单分片启动就绪等待上限（秒） |

内存守卫计算方式与推荐预设文件见[内存档位](MEMORY.md)。

## 存储与备份

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `BSP_STACK_DIR` | `/opt/bubblesharkpanel` | 面板栈目录，`bsp` CLI 与面板内更新据此定位 Compose 文件 |
| `BSP_COMPOSE_FILES` | `docker-compose.yml:docker-compose.bind.yml` | 面板栈 Compose 文件列表，冒号分隔 |
| `BSP_BACKUPS_ROOT` | `<数据目录>/backups` | 备份根目录（存档包与数据库快照） |
| `BSP_MOD_IMPORT_ROOT` | `<系统临时目录>/bsp-mod-import` | 本地 Mod ZIP 预览目录，有效期 1 小时 |
| `BSP_MOD_IMPORT_MAX_ARCHIVE_BYTES` | 1 GiB | 本地 Mod ZIP 上传大小上限，独立于普通文件上传限额 |
| `BSP_MOD_IMPORT_MAX_EXTRACTED_BYTES` | 4 GiB | Mod ZIP 解压总大小上限 |
| `BSP_MOD_IMPORT_MAX_FILES` | `50000` | Mod ZIP 最大条目数 |
| `BSP_MOD_IMPORT_MAX_DEPTH` | `32` | Mod ZIP 最大目录层数 |
| `BSP_INSTALL_SEED_ENABLED` | `1` | 同机新实例从已停止实例复制游戏本体文件，减少重复下载 |

本地 Mod 导入的四个限额从面板进程环境变量读取，修改后需完全重启面板；Windows 桌面版须从带有这些变量的环境重新启动主程序。只接受正整数，无效值回落默认值，不提供“无限制”模式。提高 ZIP 上限时，请同步评估解压总大小上限和可用磁盘空间。

## NAS 单容器环境变量（`embedded` 模式）

使用统一镜像运行单容器模式时在 Compose 环境变量中配置（详见 [`docker-compose.nas.yml`](../docker-compose.nas.yml) 与 [NAS 单容器安装](install-nas.md)）：

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `BSP_RUNTIME_MODE` | `docker` | 设为 `embedded` 启用单容器直管进程模式（无需 `docker.sock`） |
| `BSP_DATA_ROOT` | `/data`（`embedded`） | 统一持久化根目录，派生 `panel/`、`instances/`、`backups/`、`logs/` 与 `steamcmd/` |
| `BSP_STEAMCMD_ROOT` | `<BSP_DATA_ROOT>/steamcmd` | SteamCMD 登录缓存、配置与运行态持久化目录 |
| `BSP_NETWORK_PROFILE` | `auto` | 设为 `cn` 时 SteamCMD 默认最大安装重试次数自动提高至 `8` |
| `SERVER_HOST` | `::`（`embedded`） | `embedded` 模式下默认开启双栈监听，宿主不支持 IPv6 时自动回退 `0.0.0.0` |
| `PUID` / `PGID` | 留空（`root`） | 容器启动入口按此 UID/GID 对齐 `/data/panel`、`/data/logs`、`steamcmd` 权限并 `setpriv` 降权 |

## 插件与 MCP

插件体系与内置 MCP 服务共用面板数据目录与端口，无需额外中心商城或中转服务。开发与接入步骤见 [插件开发指南](plugin-development.md) 与 [MCP 接入指南](mcp-guide.md)。

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `BSP_PLUGINS_ROOT` | `<数据目录>/plugins` | 已安装插件代码目录 |
| `BSP_PLUGIN_DATA_ROOT` | `<数据目录>/plugin-data` | 插件独立数据目录（存放 `config.json`、`kv.json` 与运行产物，覆盖升级保留） |
| `BSP_PLUGIN_LOGS_ROOT` | `<数据目录>/plugin-logs` | 插件运行日志目录（单文件超 5 MiB 启动前轮转） |
| `BSP_PLUGIN_IMPORT_ROOT` | `<数据目录>/plugin-import` | 插件包导入预检暂存目录（与存档导入隔离，1 小时后自动清理） |
| `BSP_PLUGIN_IMPORT_MAX_BYTES` | `67108864`（64 MiB） | 单个插件压缩包上传与直链拉取大小上限 |
| `BSP_PLUGIN_PUBLIC_KEY` | 回落 `BSP_LICENSE_PUBLIC_KEY` | 商业插件 v2 签名验签 Ed25519 公钥（支持逗号或换行分隔多公钥轮换） |
| `BSP_LICENSE_PUBLIC_KEY` | 内置公钥 | 商业授权文件 Ed25519 公钥 |
| `BSP_LICENSE_FILE` | `<数据目录>/license.json` | 商业授权文件路径 |

## 网络与下载

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `BSP_NATIVE_RELEASE_MIRRORS` | 安装器生成 | Native Release 下载源，逗号分隔的目录前缀 |
| `BSP_NATIVE_RELEASE_ARCHIVE` | 空 | 使用本地 Native 压缩包安装（同目录须放 `.sha256`） |
| `BSP_NATIVE_RELEASE_SHA256` | 空 | 本地 Native 包缺少 `.sha256` 文件时手工传入摘要 |
| `BSP_NATIVE_STEAMCMD_URL` | `steamcdn-a.akamaihd.net` | Native 模式 SteamCMD 安装包地址 |
| `BSP_NATIVE_UPDATE_DIR` | `<数据目录>/panel-update` | Native 面板内更新的请求与状态目录 |
| `BSP_STEAMCMD_NETWORK_MODE` | 空 | 容器内 SteamCMD 持续超时时可设 `host` 切换网络模式 |

## Steam 与 Mod 市场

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

完整键名与逐项注释见 [`panel.env.example`](../panel.env.example)，本页与脚本默认值不一致时以 `sudo bash ./scripts/install.linux.sh --help` 输出为准。
