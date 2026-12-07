---
slug: "install-errors"
title: "安装卡住或下载失败怎么办？"
category: "安装"
keywords: ["compose","TLS","waiting","GHCR","Mod","doctor"]
errorCodes: ["TLS handshake timeout","checksum mismatch","Image pull failed"]
relatedDocs: ["docs/install-docker.md"]
order: 7
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

| 现象或报错关键词 | 处理方式 |
| --- | --- |
| `net/http: TLS handshake timeout` / 长时间 `Waiting` / `Cannot reach GHCR` | 国内直拉 GHCR 镜像层受阻；使用 `--network cn` 或 `BSP_IMAGE_SOURCE=offline` 改走离线镜像包 |
| `Docker Compose v2 plugin is required but unavailable` | 按上方折叠块手动安装 Compose v2 二进制后重跑安装器 |
| `download.docker.com` 不可达 | 安装器会自动回退发行版自带的 `docker.io`；apt 较慢时加 `--network cn`，否则排查系统时间与 HTTPS 出站 |
| `checksum mismatch` | 校验和不匹配；清理代理缓存，确认 `BSP_RELEASE_TAG` 与脚本版本一致 |
| 面板容器不断重启 | 执行 `docker logs --tail 100 bubblesharkpanel-panel` 查看原因（常见为端口占用、`panel.env` 缺项或目录权限），修正后执行 `docker compose up -d panel` |
| 玩家搜不到房间 | 核对安全组 6 个 UDP 端口是否放行、房间未勾选离线模式且已填集群令牌 |
| Mod 市场列表加载失败 | 检查面板侧 Steam 代理配置，见[参数速查 · Steam 与 Mod 市场](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/reference.md#steam-与-mod-市场) |
| 从其他面板或裸机迁入 | 打包集群目录后在面板「备份与恢复 → 导入外部存档」导入，见[从其他面板或裸机迁入](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/migrate-from-other-panel.md) |

日常排查可执行 `sudo bsp doctor` 体检，或 `sudo bsp logs` 查看日志；完整变量说明见[参数速查](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/reference.md)。
