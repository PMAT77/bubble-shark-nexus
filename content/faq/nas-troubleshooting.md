---
slug: "nas-troubleshooting"
title: "NAS 单容器升级与常见故障怎么排查？"
category: "NAS 部署"
keywords: ["nas","升级","eacces","nfs","smb","bridge","psi"]
errorCodes: ["EACCES","/proc/pressure/memory"]
relatedDocs: ["docs/install-nas.md"]
order: 4
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

### 升级与数据持久化

1. 在 NAS Docker 管理界面重新拉取目标镜像版本（或执行 `docker compose -f docker-compose.nas.yml pull`）。
2. 使用完全相同的 `/data` 卷挂载重建容器（`docker compose -f docker-compose.nas.yml up -d`）。
3. 面板重启时会自动对异常中断的旧实例状态执行静默对账，随后按错峰队列自动拉起开启了「随面板自启」（实例详情 → 实例控制）的游戏实例。

持久化在 `/data` 中的内容包括：

- `/data/panel/bubblesharkpanel.sqlite`：面板数据库与配置；
- `/data/panel/runtime/` 与 `<dbDir>/cache/`：插件运行时与共享工坊 Mod 块缓存；
- `/data/instances/<实例ID>/`：各实例游戏文件与集群存档；
- `/data/backups/`：实例存档备份与数据库快照；
- `/data/steamcmd/`：SteamCMD 登录状态与同步运行态（重建容器后免重复下载自更新）。

### 常见故障排查

| 现象 | 排查方式 |
| --- | --- |
| 容器启动报 `EACCES` 权限不足 | 检查 `PUID` / `PGID` 是否对宿主机挂载目录拥有读写权限；启动时若未传入 `PUID`（或设为 `0`）会以 root 运行 |
| 自检提示数据库位于网络文件系统 | 当前 `/data` 挂载在了 NFS / SMB（CIFS）上，需迁移至 NAS 本地存储池目录 |
| 创建或更新实例时 SteamCMD 超时 | 确认 `BSP_NETWORK_PROFILE=cn` 已开启；如有局域网代理可设置 `BSP_STEAMCMD_HTTPS_PROXY` 与 `BSP_STEAM_HTTPS_PROXY` |
| bridge 模式下大厅搜不到或连不上房间 | 确认所有分片 UDP 端口已在容器 `ports` 与路由器 NAT 转发中一一对应映射（内外端口号一致） |
| `/proc/pressure/memory` 缺失或内存告警 | 部分 NAS 内核未启用 PSI 属于正常现象，面板自动使用容器 cgroup 内存限额与 `/proc/meminfo` 计算余量 |
