# BubbleSharkPanel · 饥荒联机版专用服务器管理面板

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/PMAT77/bubble-shark-panel/actions/workflows/ci.yml/badge.svg)](https://github.com/PMAT77/bubble-shark-panel/actions/workflows/ci.yml)
![Stable](https://img.shields.io/badge/status-v1.3.0%20Stable-brightgreen)

在浏览器或 Windows 桌面客户端里管理《饥荒联机版》（DST）专用服务器，支持 Docker、单容器（NAS）、Native（裸机）systemd 三种 Linux 部署方式与 Windows 10/11 桌面端。

**开始使用：[官方社区](https://bubble-shark.online/) · [在线体验](#在线体验) · [快速安装](#快速安装) · [存档导入](#存档导入)**

![BubbleSharkPanel 面板预览](https://cdn.jsdelivr.net/gh/PMAT77/PMAT77CDN@main/imgs/game-server-hub/GameServer_B_1005.png)

## 在线体验

打开[在线预览](http://111.170.172.120:50155)即可直接查看面板中的实例、世界配置、Mod、玩家与备份，无需安装或注册。预览环境为只读模式，不执行写操作。

## 核心能力

- **开服与多实例**：单台 Linux 服务器或 Windows 电脑运行多个独立 DST 实例，通过 SteamCMD 自动安装与更新游戏本体，支持同机已有实例复用安装文件。
- **房间与多世界**：结构化编辑房间、世界规则与地图生成参数；支持单实例多地上 / 多洞穴世界管理、游戏内入口双向路线配对与取消配对，以及回档、重置前自动安全备份。
- **Mod 管理**：搜索、订阅、启停、排序与配置创意工坊 Mod；内置下载器直连 Steam CDN 分块下载并共享本机缓存，支持本地 ZIP 导入与代理回退。
- **玩家与控制台**：管理管理员、白名单与黑名单，查看跨世界在线玩家并执行踢出或封禁；提供实时 SSE 控制台日志、历史日志下载、命令下发与维护公告。
- **备份与快照**：支持手动、定时与操作前自动备份；面板自身 SQLite 数据库支持独立快照、下载与一键恢复。
- **多人协管与审计**：支持 53 项细粒度角色权限与实例级授权隔离，并记录写操作与被拒尝试的操作审计日志。
- **监控、地形图与自检**：查看主机与实例的 CPU、内存、磁盘与网络状态，导出世界地形图，提供 9 项运行环境与上游链路自检。
- **国内网络适配**：安装器支持国内软件源、GHCR 测速自动回退 Release 离线镜像包，Steam 与 Mod 市场支持代理与离线缓存。

## 存档导入

已有 DST 存档（含 `cluster.ini` 的集群目录）可直接打包上传导入，自动处理分片端口、玩家名单与 Mod 清单，也支持带 Mod 文件的离线迁移包。安全组与端口转发需手工放行 6 个 UDP 端口，详细步骤见[从其他面板或裸机迁入](docs/migrate-from-other-panel.md)。

## 快速安装

**推荐使用：[官方安装指南](https://bubble-shark.online/install)**

当前版本：`v1.3.0`

### Docker 模式

海外或网络正常的 Linux 服务器，安装器会自动安装 Docker 与 Compose 插件并启动面板：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.3.0/scripts/install.linux.sh" \
  | sudo bash -s -- --mode docker
```

国内服务器或网络受限环境，加上 `--network cn`（自动切国内源并默认使用 Release 离线镜像包）：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.3.0/scripts/install.linux.sh" \
  | sudo bash -s -- --mode docker --network cn
```

<details>
<summary>安装前先做只读环境体检（--check）</summary>

加 `--check` 只输出系统、内存、磁盘、Docker、GHCR 与 Steam CDN 可达性及端口占用报告，不改动系统；存在阻塞项时退出码为 1：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.3.0/scripts/install.linux.sh" \
  | sudo bash -s -- --check
```

</details>

### 裸机 systemd 模式

不使用 Docker 时，用 `--mode native` 直接由 systemd 管理面板与游戏进程：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.3.0/scripts/install.linux.sh" \
  | sudo bash -s -- --mode native
```

### NAS 单容器模式

群晖、飞牛、绿联、极空间、Unraid 等 NAS 可使用单容器模式（`BSP_RUNTIME_MODE=embedded`，无需挂载 Docker Socket），下载仓库根目录的 [`docker-compose.nas.yml`](docker-compose.nas.yml) 后在 NAS 本地存储池目录启动：

```bash
mkdir -p ./data
docker compose -f docker-compose.nas.yml up -d
```

安装完成后打开浏览器访问面板（默认端口 `9527`），首次登录修改初始密码即可在「实例管理」创建 DST 实例。

### Windows 桌面端

Windows 10 / 11（64 位）个人电脑直接从 [GitHub Releases](https://github.com/PMAT77/bubble-shark-panel/releases/latest) 下载安装版（`BubbleSharkPanel-Setup-1.3.0-x64.exe`）或便携版（`BubbleSharkPanel-Portable-1.3.0-x64.zip`）运行，内置 64 位 DST 专用服务器、SteamCMD 与多工作区远程切换，详见 [Windows 桌面端安装](docs/install-windows.md)。

详细文档：

- [Docker 模式安装](docs/install-docker.md)（含[国内服务器安装说明](docs/install-docker.md#安装国内服务器)）
- [NAS 单容器安装](docs/install-nas.md)
- [裸机 systemd 模式安装](docs/install-native.md)
- [Windows 桌面端安装](docs/install-windows.md)
- [参数速查](docs/reference.md) · [内存档位](docs/MEMORY.md) · [术语表](docs/GLOSSARY.md)

遇到运行或安装问题可执行 `sudo bsp doctor` 排查。

## 部署方式

| 部署方式 | 适合场景 | 运行方式 |
| --- | --- | --- |
| Docker | 游戏社区、习惯容器编排的服务器 | 面板与游戏运行在独立 Docker 容器中 |
| 单容器（NAS） | 群晖、飞牛、绿联、极空间、Unraid 等家庭 NAS | 单容器直接托管面板与游戏进程，无需挂载 Docker Socket |
| Native systemd | 个人服务器、不希望安装 Docker | 面板为系统级 systemd 服务，游戏为 `bsp` 用户级 systemd 服务 |
| Windows 桌面端 | 个人电脑开服、并同时管理远程面板 | 安装版或便携包独立运行，内置 64 位 DST 与系统代理适配 |

## 当前限制与安全

- **操作系统**：Linux 服务端支持 Debian 12、Ubuntu 22.04 / 24.04 等 apt 系 Linux；Windows 10 / 11（64 位）提供桌面端安装包与便携包。
- **支持游戏**：当前完整适配《饥荒联机版》（DST）。
- **规划中能力**：多节点管理、组织 / 租户隔离、SSO 与插件在线分发尚未开发。
- **权限边界**：Docker 模式需要挂载宿主机 Docker Socket 管理游戏容器，面板的有效登录等价于宿主机 root 权限，请仅在可信环境中部署；单容器（NAS）模式与 Native 模式不挂载宿主机 Docker Socket。
- **部署建议**：设置强密码，不将面板直接暴露在公网，通过反向代理、IP 白名单或 VPN 限制访问；面板内的角色与实例权限仅约束面板操作，不构成宿主机隔离。

完整安全说明见 [SECURITY.md](SECURITY.md)。

## 常见问题

### 升级或误操作会不会丢存档？

修改世界、导入存档、回档与重置前会自动创建备份，正常升级也会保留现有实例、存档与配置，并在升级前自动备份面板数据库。涉及跨版本回滚或重要迁移时，建议额外保留一份手动备份与数据库快照。

### 为什么现在只支持 DST？

当前优先把《饥荒联机版》的开服、多世界与日常运维体验做扎实，再逐步扩展其他 Steam 专用服务器。

## Roadmap

当前阶段重点：完善 DST 开服、多世界与日常运维体验，提升安装、升级与国内网络下的稳定性。

后续方向：更多 Steam 专用服务器适配、多节点管理、组织 / 租户隔离、SSO、插件在线分发。

## 参与贡献

欢迎提交 [Issue](https://github.com/PMAT77/bubble-shark-panel/issues) 与 [Pull Request](https://github.com/PMAT77/bubble-shark-panel/pulls)。

- 贡献流程：[CONTRIBUTING.md](CONTRIBUTING.md)
- 安全策略：[SECURITY.md](SECURITY.md)
- 版本变更：[CHANGELOG.md](CHANGELOG.md)

技术栈：前端 Vue 3、Vite、Naive UI；后端 Fastify、Drizzle ORM、SQLite；桌面端 Electron；包管理 pnpm。

## 交流与反馈

![QQ 群：1055694763](https://img.shields.io/badge/QQ%E7%BE%A4-1055694763-12B7F5?logo=tencentqq&logoColor=white)

- 部署、配置与使用问题 → QQ 群
- 可复现 Bug 与功能建议 → [提交 Issue](https://github.com/PMAT77/bubble-shark-panel/issues)

## 赞助与商业服务

**Community 核心功能永久免费开源。**

<table>
  <tr>
    <td align="center"><img src="https://cdn.jsdelivr.net/gh/PMAT77/PMAT77CDN@main/imgs/common/collection_wechat.jpg" alt="微信赞助" width="200" /><br />微信赞赏</td>
    <td align="center"><img src="https://cdn.jsdelivr.net/gh/PMAT77/PMAT77CDN@main/imgs/common/WeChat.jpg" alt="微信联系：PMAT77" width="195" /><br />微信联系</td>
  </tr>
</table>

可选付费人工服务：服务器代搭建、存档与面板迁移、私有化部署、其他 Steam 专用服务器适配、功能定制开发。商务联系：微信 `PMAT77`。

## 许可证

Community 源代码采用 [MIT License](LICENSE)。

```text
Copyright (c) 2026 BubbleSharkPanel
SPDX-License-Identifier: MIT
```
