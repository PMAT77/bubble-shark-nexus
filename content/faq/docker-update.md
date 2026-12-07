---
slug: "docker-update"
title: "Docker 如何更新和回滚？"
category: "更新"
keywords: ["升级","更新","回滚","数据库","备份"]
errorCodes: []
relatedDocs: ["docs/install-docker.md"]
order: 12
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

在面板「系统设置 → 面板与游戏版本」依次点击「下载更新」与「立即安装」即可升级。下载阶段默认优先使用 Release 离线镜像包（校验 `.sha256`，支持断点续传），失败后回退 GHCR。

**安装完成后请强制刷新浏览器**（`Ctrl/Cmd+Shift+R`）加载新版本前端资源。

也可重跑目标版本安装脚本，或修改 `panel.env` 中的 `PANEL_IMAGE` 后执行 `sudo bsp update` 原地升级；升级保留数据库、实例、存档与自定义配置，并自动备份数据库。

> 回滚不触碰游戏存档，但旧版本可能不兼容新版本迁移过的数据库结构。跨版本回滚前请先在「备份与恢复」创建数据库快照。
