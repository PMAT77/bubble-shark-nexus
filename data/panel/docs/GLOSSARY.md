# 术语表

文档与面板中常见专有名词速查。

## 运行与部署

| 术语 | 含义 |
| --- | --- |
| **面板（Panel）** | 本项目提供的 Web 管理界面与后端服务，默认通过 `http://<服务器IP>:9527` 访问 |
| **实例（Instance）** | 一套独立的 DST 服务器（对应一个集群），包含配置、存档与运行中的游戏进程；一台机器可创建多个实例 |
| **分片 / 世界（Shard / World）** | 实例内部的独立世界进程，每个世界各占一组 UDP 端口与一份内存；支持传统地上（Master）+ 洞穴（Caves）及同实例多地上 / 多洞穴 |
| **集群（Cluster）** | DST 对「同一套服务器全部世界」的称呼，对应面板里的一个实例；集群配置存放在 `cluster.ini` |
| **Docker 模式** | 面板与游戏均运行在 Docker 容器中，由 Docker Compose 编排 |
| **Native systemd 模式** | 不安装 Docker：面板为系统级 systemd 服务，游戏世界为 `bsp` 用户的 systemd 用户服务 |
| **单容器（NAS / embedded）模式** | 面板、SteamCMD 与游戏进程运行在同一个容器内，不挂载 Docker Socket，适合群晖、飞牛、绿联、极空间、Unraid 等 NAS |
| **Windows 桌面端（desktop）模式** | 基于 Electron 的 Windows 10 / 11 单机客户端，托管本地面板与 64 位 DST 专用服务器，并支持在顶部标题栏切换远程 Linux / NAS 面板 |
| **`bsp` CLI** | 安装在宿主机的命令行工具，只管理面板栈（`status` / `logs` / `restart` / `update` / `doctor` / `setup-swap` / `setup-memory-budget`），不管理游戏实例 |
| **`panel.env`** | 面板环境变量配置文件，生产路径为 `/opt/bubblesharkpanel/panel.env`；完整模板见仓库根目录 `panel.env.example` |
| **linger** | systemd 特性：`loginctl enable-linger bsp` 让 `bsp` 的用户服务在无人登录 SSH 时继续运行 |
| **运行时（Runtime）/ 适配器（Adapter）** | 代码分层概念：运行时为管理游戏进程的抽象接口，适配器为其具体实现（Docker、systemd） |

## 镜像与分发

| 术语 | 含义 |
| --- | --- |
| **统一镜像** | 将面板、DST 运行库与 SteamCMD 合并的单个容器镜像 `ghcr.io/pmat77/bubblesharkpanel` |
| **tag 与 digest** | tag（如 `v1.3.2`）为版本标签，digest 为镜像内容的不可变校验指纹；排查版本差异以 digest 为准 |
| **离线镜像包** | Release 附带的 `bubblesharkpanel-<tag>-docker-image.tar.gz`（含同名 `.sha256`），可用 `docker load -i` 导入，供 GHCR 不可达时使用 |
| **安装器** | `scripts/install.linux.sh`，负责环境体检、安装依赖、配置 Swap、写入 `panel.env`、获取镜像或 Native 包并启动面板 |
| **网络档位** | 安装器 `--network auto\|cn\|global` 参数；`cn` 会临时切换国内软件源、增加 SteamCMD 重试次数并在 Docker 模式优先走离线镜像包 |

## 游戏与运维

| 术语 | 含义 |
| --- | --- |
| **SteamCMD** | Valve 官方命令行工具，面板用它下载与更新 DST 游戏本体 |
| **Klei 集群令牌** | `pds-` 开头的字符串，公网联机必需，可在 <https://accounts.klei.com/> 生成 |
| **世界生成 vs 世界规则** | 世界生成为建图参数（建图后多数不可再改），世界规则为玩法开关（修改后重进世界生效），均写入 `worldgenoverride.lua` |
| **世界种子** | 决定地图形态的随机数；同一种子、同一套世界生成参数与 Mod 组合会生成同一张地图，每个世界各有独立种子 |
| **Mod 订阅 vs 启用** | 订阅由面板内置下载器从 Steam CDN 下载 Mod 文件到服务器；启用是在具体世界配置里勾选生效 |
| **控制台（游戏控制台）** | 面板中向运行中世界发送 DST 控制台命令的入口，如 `c_save()`、`c_rollback(n)`、`c_reset()` |
| **监控台** | 面板首页的资源总览页，展示主机与实例的 CPU、内存、磁盘与网络状态 |
| **直连地址档位** | 控制台生成的直连命令按来源分三档：**本机**（`127.0.0.1`）、**局域网**（内网网卡）、**公网**（出站 IP 探测）；本机或容器环境下的「公网」档通常不可直连 |
| **存档备份** | 实例存档打包文件，保存在服务器并显示在「备份与恢复」列表用于回档；包括手动、定时及更新 / 删除 / 恢复 / 导入 / 回档 / 重置前的自动安全备份 |
| **迁移包** | 实例详情页「导出迁移包」产出的文件，附带迁移报告，用于迁移到另一台机器；不进入备份列表，24 小时后自动清理 |
| **面板数据库快照** | 面板自身 SQLite 数据库的一致性备份（账号、实例记录与面板设置），不含游戏存档；恢复后会替换面板数据并触发面板重启 |
| **计划任务** | 面板定时器，支持定时备份、定时重启、定时更新与面板数据库快照 |
| **`HOST_MEMORY_PRESSURE`** | 宿主机可用内存不足时安装或启动接口返回的错误码，可在 `panel.env` 调整内存守卫参数，见 [MEMORY.md](MEMORY.md) |

## 网络

| 术语 | 含义 |
| --- | --- |
| **安全组** | 云厂商在云服务器之外的入站防火墙规则，必须手动放行面板 TCP 与游戏 UDP 端口 |
| **本机防火墙** | 服务器内部的 `ufw` / `firewalld`；安装器 `--open-panel-port` / `--open-dst-ports` 仅修改本机防火墙 |
| **NAT 转发** | 服务器没有独立公网 IP 时，需在云平台端口映射或路由器上按「外部端口 = 内部端口」逐条转发，见 [Docker 模式安装](install-docker.md#必须开放的端口) |
| **CGNAT** | 运营商级 NAT：路由器 WAN 口为 `10.` / `100.64.` / `172.16-31.` 网段时，家庭宽带端口映射不会生效 |

## 项目治理

| 术语 | 含义 |
| --- | --- |
| **Open-Core** | 核心功能永久以 MIT 开源，扩展商业能力以独立外进程插件形式提供 |
| **Community / Pro** | Community 为当前免费开源核心；Pro 为规划中的商业插件（如多节点管理），尚未发布 |
| **Release 资产** | 每个版本 tag 附带的 `release-images.json`（镜像 digest）、离线镜像包、Native 包及对应 `.sha256`、provenance 与 SBOM |
