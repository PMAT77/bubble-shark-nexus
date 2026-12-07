---
slug: "migration-and-local-mod"
title: "离线迁移包、本地 ZIP 导入 Mod 与迁移常见问题"
category: "存档与迁移"
keywords: ["迁移包","zip","本地导入","mod","modinfo.lua","离线"]
errorCodes: []
relatedDocs: ["docs/migrate-from-other-panel.md"]
order: 11
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

### 其他导出与离线迁移方式

### 从裸机游戏目录命令行导出

源机器只有 SteamCMD 装出的游戏目录时，可用仓库脚本只读导出标准迁移包（不改动源文件、不打印令牌和密码）：

```bash
# 仅导出存档与 Mod 配置
tsx scripts/export-cluster-archive.ts --source <源目录> --out <输出目录> [--name <包名前缀>]

# 离线打包 Mod 文件（需先停服；Mod 目录直接包含 <工坊ID>/ 或 workshop-<工坊ID>/）
tsx scripts/export-cluster-archive.ts --source <源目录> --out <输出目录> --include-mods --mods-source <Mod目录>
```

命令会生成 `<集群名>.tar.gz`、`<集群名>.report.txt`（端口、Mod 与风险项报告）和 `<集群名>.sha256`；启用中的 Mod 缺文件时会拒绝完整打包，复制途中源目录变动也会报错中止。

### 从另一台 BubbleSharkPanel 迁出

在源面板的实例详情页「迁移到其他机器」卡片先点击「检查迁移报告」核对风险，再点击「导出迁移包」（需 `instance.migration:export` 权限，产物保留 24 小时且不进入备份列表）。勾选「包含 Mod 文件」做离线迁移时须先停止实例。

### 从本地 ZIP 导入 Mod

若迁移后缺少部分 Mod 文件且不便联网下载，可在「模组管理」点击「从本地导入」上传包含单个或多个 Mod 的 ZIP：
- 每个 Mod 目录须含 `modinfo.lua`，目录名为 `<工坊ID>` 或 `workshop-<工坊ID>` 时自动识别 ID；
- 上传预览可在线进行（预览有效期 1 小时），确认安装必须停服；
- 新增 Mod 默认禁用，覆盖已有 Mod 保留启用状态、顺序与配置；单项失败不影响已成功项，可在 1 小时内重试。

### 常见问题

**提示「这不是有效的存档目录（缺少房间配置文件）」？**  
压缩包内缺少 `cluster.ini`，请确认打包的是集群目录本身而非无关目录。

**提示「实例运行中，必须先停止实例再导入存档」？**  
先在「实例管理」停止目标实例再重试。

**导入后玩家搜不到或进不去？**  
核对安全组 6 个 UDP 端口是否全部放行，以及 NAT 映射内外端口是否一致。

**导入后需要重新订阅 Mod 吗？**  
Mod 清单会随包带入。含 Mod 文件的完整迁移包会离线恢复并校验摘要（恢复期间不会自动联网启动下载队列）；仅含配置的包缺失的文件可手动下载或本地 ZIP 导入。本地导入的 Mod 更新时间显示为未知，后续显式重新下载一次即可恢复 Steam 版本信息。

**旧面板的账号、角色和计划任务能迁过来吗？**  
不能。面板数据库快照仅支持同面板间恢复，其他面板的账号与计划任务需手工重建。

**能在 Docker 与 Native 模式之间自动迁移吗？**  
不能。保留 `/var/lib/bubblesharkpanel` 数据目录后按目标模式重装，再手工迁入数据。

**迁移导出会影响源服务器存档吗？**  
不会。面板导出与命令行导出脚本均为只读操作。
