---
slug: "nas-deploy"
title: "飞牛、群晖、绿联、极空间、Unraid 怎么用 NAS 单容器部署？"
category: "NAS 部署"
keywords: ["nas","飞牛","群晖","绿联","极空间","unraid","embedded","puid","pgid","docker-compose"]
errorCodes: []
relatedDocs: ["docs/install-nas.md"]
order: 3
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

### 前提与限制

- **系统架构**：仅支持 x86_64（`amd64`）Linux NAS，不支持 ARM64 架构或 Windows Docker Desktop 生产部署。
- **存储位置**：持久化目录（`/data`）必须挂载在 NAS 本地存储池（如 ext4 / btrfs / ZFS），禁止将数据库或 `/data` 直接挂载在 NFS / SMB（CIFS）网络共享上，以免 SQLite 锁库或损坏。
- **内存规划**：面板 + 地上/洞穴双分片建议分配至少 4 GiB 内存，容量档位参考[内存档位](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/MEMORY.md)。当容器配置了 `--memory` / Compose `mem_limit` 时，面板会按容器 cgroup 内存上限监控与汇报可用内存；`embedded` 模式下默认仅做内存余量告警而不硬拦截启动，如需硬拦截可显式设置正整数 `BSP_HOST_MIN_AVAILABLE_MB`。
- **更新方式**：单容器模式不在面板内提供自更新或面板内端口同步，版本升级通过 NAS Docker 管理界面或 `docker compose pull && docker compose up -d` 重建容器完成，`/data` 中的数据库、实例存档、备份与 SteamCMD 缓存均保留。
- **优雅停服**：必须保留 `stop_grace_period: 30s`（或更长），容器停止时会先向运行中的 DST 分片发送 `c_shutdown(true)` 存盘后再退出，防止回档或坏档。

### 主流 NAS 配置要点

### 飞牛 fnOS / 绿联 UGOS Pro / Unraid

- **网络**：支持 `network_mode: host`，推荐直接使用 `host` 模式，无需手动逐条映射 DST UDP 端口；确保 NAS 防火墙放行 `9527/tcp` 与实例实际占用的 UDP 端口（默认从 `10999` 起）。
- **权限**：飞牛 fnOS 首个管理员通常为 `PUID=1000`、`PGID=1001`（`Users` 组，建议 SSH 执行 `id` 确认），绿联通常 `PUID=1000`、`PGID=1000`，Unraid 通常 `PUID=99`、`PGID=100`（`nobody:users`）。飞牛 `/vol1` 开启 `trimacl` 时直接以对应 `PUID`/`PGID` 挂载本地存储池目录即可读写。
- **路径**：将宿主机本地卷（如飞牛 `/vol1/1000/docker/bubbleshark` 或 Unraid `/mnt/user/appdata/bubbleshark`）挂载到容器 `/data`。

### 群晖 DSM 7.x（Container Manager）

- **用户与权限**：通过 SSH 执行 `id <你的用户名>` 查询实际 `uid`（常见 `1026`）与 `gid`（常见 `100`），填入 `PUID` 与 `PGID`；在 DSM File Station 中确认挂载目录已对目标用户授予读写权限。
- **网络**：Container Manager「项目（Compose）」支持 `network_mode: host`；若选用 `bridge` 网络，需在端口设置同时转发面板 TCP 端口与各实例地上/洞穴的 UDP 游戏端口及分片通信端口（可在实例「世界概览」查看每个世界的游戏端口）。
- **容器优雅停止超时**：通过 Container Manager 创建后，如需确保停机存盘完整，保留 `stop_grace_period: 30s`；在 Compose 项目页操作停止/重启会遵守该超时。

### 极空间 ZOS

- **网络**：若图形界面仅提供 `bridge` 端口映射，请注释 `network_mode: host` 并取消注释 `ports` 段；提前映射足够的连续 UDP 端口段（例如 `10999-11004:10999-11004/udp`），容器内外端口保持一致（`10999 -> 10999/udp`），否则游戏大厅无法直连。
- **路径**：选择本地 SSD/HDD 存储池文件夹挂载至 `/data`，避免使用远程挂载盘。
