---
slug: "native-errors"
title: "Native 服务或实例启动失败怎么办？"
category: "排错"
keywords: ["systemd","native","bus","Mod","重启"]
errorCodes: ["Failed to connect to bus","cross-mode migration is not supported"]
relatedDocs: ["docs/install-native.md"]
order: 8
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

| 现象或报错关键词 | 处理方式 |
| --- | --- |
| `Native Release ... missing` | Release 缺少对应版本的包或 `.sha256`；改用已发布版本或用 `BSP_NATIVE_RELEASE_ARCHIVE` 指定本地包 |
| GitHub Raw / Release 拉取失败 | 更换加速代理前缀，或按上方折叠块手动下载后安装 |
| `systemd user manager` / `Failed to connect to bus` | `bsp` 用户级 systemd 未就绪，执行下方修复命令；**不要用 tmux、screen 或 PM2 绕过** |
| `has a bad unit file setting` | 用 `bsp` 用户实例校验单元文件：`sudo -u bsp env XDG_RUNTIME_DIR=/run/user/$(id -u bsp) systemd-analyze --user verify <unit 路径>`（启动失败后单元文件会被清理，需尽快排查） |
| 实例启动后立即退出 | 常见为集群令牌失效、Mod 未就绪或内存不足；面板实例详情会直接给出退出原因 |
| `cross-mode migration is not supported` | Docker 与 Native 不支持自动互转；保留 `/var/lib/bubblesharkpanel` 后按目标模式重装再手工迁入数据 |
| 玩家搜不到房间 | 核对安全组 6 个 UDP 端口、未勾选离线模式且已填集群令牌 |
| Mod 市场列表加载失败 | 检查面板侧 Steam 代理配置，见[参数速查 · Steam 与 Mod 市场](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/reference.md#steam-与-mod-市场) |
| 从其他面板或裸机迁入 | 打包集群目录后通过「备份与恢复 → 导入外部存档」导入，见[从其他面板或裸机迁入](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/migrate-from-other-panel.md) |

修复 `systemd user manager` 未就绪：

```bash
sudo loginctl enable-linger bsp
BSP_UID="$(id -u bsp)"
sudo systemctl restart "user@${BSP_UID}.service"
sudo systemctl restart bubblesharkpanel.service
sudo loginctl show-user bsp -p Linger
```

内存档位与 OOM 排查见[内存档位](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/MEMORY.md)，全部变量见[参数速查](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/reference.md)。
