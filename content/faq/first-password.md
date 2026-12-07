---
slug: "first-password"
title: "初始账号和密码在哪里？"
category: "登录"
keywords: ["superadmin","密码","登录","ADMIN_PASSWORD","admin-credentials.txt"]
errorCodes: []
relatedDocs: ["docs/install-docker.md","docs/install-nas.md"]
order: 5
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

### Linux（Docker / Native）

管理员账号默认为 `superadmin`，初始随机密码会在安装摘要打印；首次登录强制改密（8–64 位，须含大小写字母、数字与特殊字符），改密完成后自动清理磁盘凭据文件。

从 `panel.env` 找回初始密码：

```bash
sudo sed -n 's/^ADMIN_PASSWORD=//p' /opt/bubblesharkpanel/panel.env
```

若手动运行容器漏传环境变量导致密码不匹配，读取容器内凭据文件：

```bash
docker exec bubblesharkpanel-panel cat /app/data/admin-credentials.txt
```

### NAS 单容器（embedded）

当 `ADMIN_PASSWORD` 留空且数据库尚无管理员记录时，面板在首次启动时生成随机强密码并写入：

```text
<挂载的数据目录>/panel/admin-credentials.txt
```

该文件权限为 `0600`，密码不会打印到容器标准输出日志（`docker logs`），避免在 NAS 日志界面明文留存。在 NAS 文件管理或 SSH 中查看该文件完成首次登录；登录并修改密码后，面板会自动删除该凭证文件。
