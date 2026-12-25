---
slug: "nas-troubleshooting"
title: "NAS 单容器升级与常见故障怎么排查？"
category: "NAS 部署"
keywords: ["nas","升级","eacces","nfs","smb","bridge","psi"]
errorCodes: ["EACCES","/proc/pressure/memory"]
relatedDocs: ["docs/install-nas.md"]
order: 5
sourceRef: "83d5a666efe970b2011114d82ca5c4318ae0d746"
---

### 升级与数据持久化

### 可选：EasyTier 外网联机与 TUN 增强

面板随包附带「异地组网（EasyTier）」插件（默认停用）。NAS 单容器默认以无 TUN 模式运行，不要求额外容器特权；如需启用标准 TUN 虚拟网卡模式，可在 `docker-compose.nas.yml` 的 `bubbleshark` 服务下追加以下配置后重建容器：

```yaml
    cap_add:
      - NET_ADMIN
    devices:
      - /dev/net/tun:/dev/net/tun
```

容器启动脚本检测到 `CAP_NET_ADMIN` 时会通过 `setpriv` 将该能力保留给 `PUID` 非 root 进程；未配置时维持零特权降权运行。

### 常见故障排查

| 现象 | 排查方式 |
| --- | --- |
| 容器启动报 `EACCES` 权限不足 | 检查 `PUID` / `PGID` 是否对宿主机挂载目录拥有读写权限；启动时若未传入 `PUID`（或设为 `0`）会以 root 运行 |
| 自检提示数据库位于网络文件系统 | 当前 `/data` 挂载在了 NFS / SMB（CIFS）上，需迁移至 NAS 本地存储池目录 |
| 创建或更新实例时 SteamCMD 超时 | 确认 `BSP_NETWORK_PROFILE=cn` 已开启；如有局域网代理可设置 `BSP_STEAMCMD_HTTPS_PROXY` 与 `BSP_STEAM_HTTPS_PROXY` |
| bridge 模式下大厅搜不到或连不上房间 | 确认所有分片 UDP 端口已在容器 `ports` 与路由器 NAT 转发中一一对应映射（内外端口号一致） |
| `/proc/pressure/memory` 缺失或内存告警 | 部分 NAS 内核未启用 PSI 属于正常现象，面板自动使用容器 cgroup 内存限额与 `/proc/meminfo` 计算余量 |
