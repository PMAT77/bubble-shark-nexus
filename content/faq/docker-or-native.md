---
slug: "docker-or-native"
title: "Windows 桌面端、NAS 单容器、Docker 与 Native 怎么选？"
category: "开始之前"
keywords: ["windows","桌面端","docker","nas","embedded","native","systemd","系统","内存"]
errorCodes: []
relatedDocs: ["docs/install-windows.md","docs/install-docker.md","docs/install-nas.md","docs/install-native.md"]
order: 1
sourceRef: "2710119b3ed7a5c1564ba3b01538584d5d18a010"
---

### Windows 桌面端

Windows 桌面端将管理面板、SteamCMD 与 64 位 DST 专用服务器打包为单机桌面客户端，并支持切换管理远程 Linux 或 NAS 上的面板实例。

**系统要求**：Windows 10 / Windows 11（64 位 `x64`），至少 4 GiB 内存，至少 6 GiB 可用磁盘空间（需为 DST 游戏文件与存档备份预留空间）。桌面端不依赖 Docker Desktop、Node.js 或 Python。

### Docker

面板与游戏分片运行在 Docker 容器中，由 Docker Compose 编排，适合游戏社区与习惯容器部署的服务器。

**环境要求**：Debian 12 或 Ubuntu 22.04 / 24.04（仅支持 apt 系 Linux），`root` 或 `sudo`，至少 4 GiB 内存，根分区至少 4 GiB 空闲（离线镜像包约 242 MB，导入后本地镜像约 614 MB，另需为游戏本体与存档备份预留空间）。Docker 模式仅支持 Linux 部署；Windows 10 / 11 个人电脑请使用 [Windows 桌面端](https://github.com/PMAT77/bubble-shark-panel/blob/2710119b3ed7a5c1564ba3b01538584d5d18a010/docs/install-windows.md)。

**自动 Swap 与内存保护**：首次安装时，若主机总内存低于 8192 MiB 且当前没有启用中的 Swap，安装器会自动创建 Swap 文件并写入 `/etc/fstab`（低于 3800 MiB 创建 4 GiB、3800–5119 MiB 创建 3 GiB、5120–8191 MiB 创建 2 GiB）；加 `--no-swap` 可关闭，显式 `BSP_SWAP_SIZE` 优先，已有 Swap 保持不变。旧部署可执行 `sudo bsp setup-swap` 补配 Swap，执行 `sudo bsp setup-memory-budget` 配置共享内存保护，详见[内存档位](https://github.com/PMAT77/bubble-shark-panel/blob/2710119b3ed7a5c1564ba3b01538584d5d18a010/docs/MEMORY.md)。

### NAS 单容器（embedded）

单容器（`embedded`）模式在一个容器内同时托管面板、SteamCMD 与《饥荒联机版》（DST）服务器进程，不挂载宿主机 Docker Socket，适合飞牛 fnOS、群晖 DSM 7.x、绿联 UGOS Pro、极空间 ZOS 与 Unraid 等家庭 NAS 环境。

### Native systemd

面板以系统级 systemd 服务运行，游戏世界以 `bsp` 用户的 systemd 用户服务运行；不安装 Docker，不使用 tmux、screen 或 PM2，适合个人服主。

**环境要求**：Debian 12 或 Ubuntu 22.04 / 24.04（仅支持 apt 系 Linux），`root` 或 `sudo`，`x86_64`，至少 4 GiB 内存，根分区至少 4 GiB 空闲（需为游戏本体与存档备份预留空间）。安装器会自动安装 DST 与 SteamCMD 所需的 32 位运行库（如 `libcurl4:i386`）。Native 模式仅支持 Linux 部署；Windows 10 / 11 个人电脑请使用 [Windows 桌面端](https://github.com/PMAT77/bubble-shark-panel/blob/2710119b3ed7a5c1564ba3b01538584d5d18a010/docs/install-windows.md)。

**自动 Swap 与内存保护**：首次安装时，若主机总内存低于 8192 MiB 且当前没有启用中的 Swap，安装器会自动创建 Swap 文件并写入 `/etc/fstab`（低于 3800 MiB 创建 4 GiB、3800–5119 MiB 创建 3 GiB、5120–8191 MiB 创建 2 GiB）；加 `--no-swap` 可关闭，显式 `BSP_SWAP_SIZE` 优先，已有 Swap 保持不变。旧部署可执行 `sudo bsp setup-swap` 与 `sudo bsp setup-memory-budget` 补配，详见[内存档位](https://github.com/PMAT77/bubble-shark-panel/blob/2710119b3ed7a5c1564ba3b01538584d5d18a010/docs/MEMORY.md)。
