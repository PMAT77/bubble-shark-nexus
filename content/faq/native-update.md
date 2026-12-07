---
slug: "native-update"
title: "Native 如何升级、回滚和卸载？"
category: "更新"
keywords: ["native","systemd","升级","回滚","卸载","journalctl"]
errorCodes: []
relatedDocs: ["docs/install-native.md"]
order: 13
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

在面板「系统设置 → 面板与游戏版本」点击「下载更新」→「立即安装」即可升级：面板下载 Native 包后，由安装器布置的 root 后台更新组件校验官方 `.sha256`、切换版本并重启面板（中断约 1–3 分钟，不影响运行中的游戏实例）。

**安装完成后请强制刷新浏览器**（`Ctrl/Cmd+Shift+R`）。若提示缺少面板内更新组件，用目标版本重跑一次安装命令即可补齐；面板内更新仅支持升级（拒绝同版本重装与降级），失败自动回滚。

```bash
# 查看后台更新组件日志
sudo journalctl -u bubblesharkpanel-update.service -n 100 --no-pager
```

### 手动回滚

`current` 指向 `/opt/bubblesharkpanel/releases/<版本>`，切回旧版本目录即可回滚：

```bash
sudo systemctl stop bubblesharkpanel.service
sudo ln -sfn /opt/bubblesharkpanel/releases/<旧版本tag> /opt/bubblesharkpanel/current.rollback
sudo mv -Tf /opt/bubblesharkpanel/current.rollback /opt/bubblesharkpanel/current
sudo systemctl start bubblesharkpanel.service
```

> 回滚不触碰游戏存档，但旧版本可能不兼容新版本迁移过的数据库结构。跨版本回滚前请先在「备份与恢复」创建数据库快照。

### 卸载

先在面板导出并下载需要的备份，再执行：

```bash
# 停止面板与全部游戏世界服务（单元名格式为 bsp-<实例UUID>-<世界ID>.service）
sudo systemctl stop bubblesharkpanel.service
sudo systemctl disable bubblesharkpanel.service
BSP_UID="$(id -u bsp)"
sudo -u bsp XDG_RUNTIME_DIR="/run/user/${BSP_UID}" DBUS_SESSION_BUS_ADDRESS="unix:path=/run/user/${BSP_UID}/bus" \
  systemctl --user stop 'bsp-*.service'
sudo loginctl disable-linger bsp
sudo rm -f /etc/systemd/system/bubblesharkpanel.service && sudo systemctl daemon-reload

# 移除面板内更新组件（未安装过可跳过）
sudo systemctl disable --now bubblesharkpanel-update.path 2>/dev/null || true
sudo rm -f /etc/systemd/system/bubblesharkpanel-update.path \
  /etc/systemd/system/bubblesharkpanel-update.service \
  /usr/local/lib/bubblesharkpanel/bsp-native-update
sudo systemctl daemon-reload

# 确认已备份后再删除目录与专用用户
sudo ls /var/lib/bubblesharkpanel
sudo rm -rf /opt/bubblesharkpanel /var/lib/bubblesharkpanel /var/log/bubblesharkpanel
sudo userdel -r bsp
```
