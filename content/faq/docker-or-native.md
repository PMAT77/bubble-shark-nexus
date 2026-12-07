---
slug: "docker-or-native"
title: "Docker、NAS 单容器与 Native 怎么选？"
category: "开始之前"
keywords: ["docker","nas","embedded","native","systemd","系统","内存"]
errorCodes: []
relatedDocs: ["docs/install-docker.md","docs/install-nas.md","docs/install-native.md"]
order: 1
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

### Docker

面板与游戏分片运行在 Docker 容器中，由 Docker Compose 编排，适合游戏社区与习惯容器部署的服务器。

**环境要求**：Debian 12 或 Ubuntu 22.04 / 24.04（仅支持 apt 系 Linux），`root` 或 `sudo`，至少 4 GiB 内存，根分区至少 4 GiB 空闲（离线镜像包约 242 MB，导入后本地镜像约 614 MB，另需为游戏本体与存档备份预留空间）。Windows 仅用于本机开发调试，不是部署目标。

**自动 Swap 与内存保护**：首次安装时，若主机总内存低于 8192 MiB 且当前没有启用中的 Swap，安装器会自动创建 Swap 文件并写入 `/etc/fstab`（低于 3800 MiB 创建 4 GiB、3800–5119 MiB 创建 3 GiB、5120–8191 MiB 创建 2 GiB）；加 `--no-swap` 可关闭，显式 `BSP_SWAP_SIZE` 优先，已有 Swap 保持不变。旧部署可执行 `sudo bsp setup-swap` 补配 Swap，执行 `sudo bsp setup-memory-budget` 配置共享内存保护，详见[内存档位](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/MEMORY.md)。

### NAS 单容器（embedded）

单容器（`embedded`）模式在一个容器内同时托管面板、SteamCMD 与《饥荒联机版》（DST）服务器进程，不挂载宿主机 Docker Socket，适合飞牛 fnOS、群晖 DSM 7.x、绿联 UGOS Pro、极空间 ZOS 与 Unraid 等家庭 NAS 环境。

### Native systemd

面板以系统级 systemd 服务运行，游戏世界以 `bsp` 用户的 systemd 用户服务运行；不安装 Docker，不使用 tmux、screen 或 PM2，适合个人服主。

**环境要求**：Debian 12 或 Ubuntu 22.04 / 24.04（仅支持 apt 系 Linux），`root` 或 `sudo`，`x86_64`，至少 4 GiB 内存，根分区至少 4 GiB 空闲（需为游戏本体与存档备份预留空间）。安装器会自动安装 DST 与 SteamCMD 所需的 32 位运行库（如 `libcurl4:i386`）。Windows 仅用于本机开发调试，不是部署目标。

**自动 Swap 与内存保护**：首次安装时，若主机总内存低于 8192 MiB 且当前没有启用中的 Swap，安装器会自动创建 Swap 文件并写入 `/etc/fstab`（低于 3800 MiB 创建 4 GiB、3800–5119 MiB 创建 3 GiB、5120–8191 MiB 创建 2 GiB）；加 `--no-swap` 可关闭，显式 `BSP_SWAP_SIZE` 优先，已有 Swap 保持不变。旧部署可执行 `sudo bsp setup-swap` 与 `sudo bsp setup-memory-budget` 补配，详见[内存档位](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/MEMORY.md)。
