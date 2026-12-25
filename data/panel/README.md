<div align="center">

<p>
  <img src="desktop/build/logo.png" alt="BubbleSharkPanel Logo" width="84" />
</p>

<h1>BubbleSharkPanel</h1>

<p><strong>面向《饥荒联机版》（DST）的开源自托管专用服务器管理面板</strong></p>

<p>简体中文 | <a href="README_EN.md">English</a></p>

<p>
  <a href="https://github.com/PMAT77/bubble-shark-panel/stargazers"><img src="https://img.shields.io/github/stars/PMAT77/bubble-shark-panel?style=flat-square&color=E8923A" alt="GitHub Stars" height="20" /></a>
  <a href="https://github.com/PMAT77/bubble-shark-panel/releases/latest"><img src="https://img.shields.io/badge/release-v1.4.2-brightgreen?style=flat-square" alt="Release v1.4.2" height="20" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="License: MIT" height="20" /></a>
  <a href="https://github.com/PMAT77/bubble-shark-panel/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/PMAT77/bubble-shark-panel/ci.yml?branch=main&style=flat-square&label=CI" alt="CI" height="20" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20NAS-2b251f?style=flat-square" alt="Platform" height="20" />
  <a href="#交流与反馈"><img src="https://img.shields.io/badge/QQ%E7%BE%A4-1055694763-12B7F5?style=flat-square&logo=tencentqq&logoColor=white" alt="QQ 群 1055694763" height="20" /></a>
</p>

<p>
  <a href="https://bubble-shark.online/">官方社区</a> ·
  <a href="http://111.170.172.120:50155">在线预览</a> ·
  <a href="#界面与特性预览">界面预览</a> ·
  <a href="#快速安装">快速安装</a> ·
  <a href="#存档导入">存档导入</a>
</p>

<p>
  <img src="docs/assets/hero-desktop-workbench.png" alt="BubbleSharkPanel Windows 桌面端运行界面" width="100%" />
</p>

</div>

---

## 选择适合你的部署方式

支持 Windows 10/11 个人电脑与 Linux 服务器 / 家庭 NAS 四种运行形态，所有核心功能全部包含在 MIT 开源版中，无广告与云厂商导流。

| 部署形态 | 适用人群与设备 | 运行与隔离方式 | 入口 |
| --- | --- | --- | --- |
| **Windows 桌面端** | 个人电脑开服、并同时切换管理远程 NAS / Linux 面板 | Electron 单机安装版 / 便携版，内置 64 位 DST 服务端与 SteamCMD，支持托盘停服与系统代理 | [安装桌面端](#windows-桌面端) |
| **NAS 单容器（embedded）** | 飞牛 fnOS、群晖 DSM、绿联、极空间、Unraid（x86_64） | 单容器托管面板与游戏进程，不挂载宿主机 Docker Socket，支持停机发送 `c_shutdown(true)` 存盘 | [安装 NAS 单容器](#nas-单容器模式) |
| **Linux Docker** | 习惯容器编排的云服务器与社区服 | 面板与游戏分片分别运行在独立 Docker 容器中，自动适配国内软件源与离线镜像包 | [安装 Docker 版](#docker-模式) |
| **Linux Native systemd** | 个人 VPS、不希望安装 Docker 的裸机环境 | 面板以系统级 systemd 服务运行，游戏分片受非特权 `bsp` 用户级 systemd 与 cgroup 管控 | [安装 Native 版](#裸机-systemd-模式) |

## 在线体验

打开[在线预览](http://111.170.172.120:50155)即可直接查看面板中的实例、世界配置、地形图、Mod、玩家与备份，无需安装或注册。预览环境为只读模式，不执行写操作。

## 界面与特性预览

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/feature-terrain-map.webp" alt="手绘质感交互地形图与 19 类地标图例" width="100%" />
      <br />
      <strong>原生手绘质感交互地形图</strong>
      <br />
      <sub>支持缩放平移、坐标读数、虫洞互通高亮与 19 类矢量地标筛选</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/feature-portal-pairing.webp" alt="多世界双地图并排可视化入口配对" width="100%" />
      <br />
      <strong>多世界双地图入口配对</strong>
      <br />
      <sub>单实例支持多地上 / 多洞穴世界，并排点选配对与连线拓扑视图</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center" valign="top">
      <img src="docs/assets/feature-ai-diagnose.gif" alt="AI 日志诊断对话、只读工具取证与模组排查演示" width="100%" />
      <br />
      <strong>AI 日志诊断（离线规则引擎 + 多协议自定义模型）</strong>
      <br />
      <sub>自动查证实例运行态、日志与 Mod 安装状态，区分日常对话与实例诊断，仅只读取证并支持一键跳转排查</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/feature-web-overview.webp" alt="Linux 与 NAS 主机监控与 Web 实例驾驶舱" width="100%" />
      <br />
      <strong>主机监控与 Web 运维驾驶舱</strong>
      <br />
      <sub>可用内存与缓存区余量预警、实例运行态总览与容器自启</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/assets/feature-mods-rbac.webp" alt="工坊 Mod 管理黑名单与 54 项细粒度权限矩阵" width="100%" />
      <br />
      <strong>Mod 黑名单与 54 项细粒度权限</strong>
      <br />
      <sub>工坊分块直连下载、全局禁用黑名单、角色权限点与操作审计</sub>
    </td>
  </tr>
</table>

## 核心能力

- **开服与多实例**：单台 Linux 服务器、NAS 或 Windows 电脑运行多个独立 DST 实例，通过 SteamCMD 自动安装与更新游戏本体，支持同机已有实例复用安装文件。
- **AI 日志诊断**：内置零配置本地离线规则引擎与原生三协议自定义模型（OpenAI 兼容 / Claude / Gemini），通过只读 Tool Calling 自动查证实例运行态、崩溃日志与 Mod 状态并给出跳转排查入口，支持可选联网查证与发送前凭据脱敏，不代执行写操作。
- **房间与多世界**：结构化编辑房间语言（默认中文 `zh`）、游戏规则与地图生成参数；支持单实例多地上 / 多洞穴世界管理、游戏内入口双向路线配对与取消配对，以及回档、重置前自动安全备份。
- **地形图与地标**：从运行中世界导出地形网格并自绘手绘质感底图，标注 19 类游戏核心地标与世界入口编号，支持虫洞互通连线高亮。
- **Mod 管理与全局黑名单**：搜索、订阅、启停、拖动排序与配置创意工坊 Mod；内置下载器直连 Steam CDN 分块下载并共享本机缓存，支持本地 ZIP 多 Mod 导入与全局禁用黑名单跨实例拦截。
- **玩家与控制台**：管理管理员、白名单与黑名单，查看跨世界在线玩家并执行即时踢出或封禁；提供实时 SSE 控制台日志、历史落盘日志下载、命令下发、饥荒官方 Emoji 插入与维护公告。
- **备份与数据库快照**：支持手动、定时与操作前自动热备份；面板自身 SQLite 数据库支持独立快照（`VACUUM INTO`）、导出与一键恢复。
- **多人协管与审计**：支持 54 项细粒度角色权限与实例级授权隔离，记录全部写操作与被拒尝试的操作审计日志。
- **监控、内存守卫与自检**：监控 CPU、可用缓冲（可用内存 + Swap 余量）、磁盘与网卡实时吞吐；在资源不足时提前拦截或提示，并提供 9 项运行环境与上游链路自检。
- **国内网络适配**：安装器支持国内软件源、GHCR 测速自动回退 Release 离线镜像包并校验 SHA-256，Steam 与 Mod 市场支持代理配置与离线缓存。

## 工程设计特点

| 维度 | 实现方式 |
| --- | --- |
| **进程托管** | Native 模式以非特权 `bsp` 用户与 systemd 单元托管分片；NAS 单容器通过 `tini` + `PUID`/`PGID` 降权并发送 `c_shutdown(true)` 存盘 |
| **分发校验** | 每个 Release 附带离线镜像包、`.sha256` 校验文件与不可变镜像 digest，升级前自动备份数据库并支持异常回滚 |
| **内存防崩** | 启动与安装前按分片数及已启用 Mod 数量估算内存需求，结合宿主机可用内存与 Swap 余量执行拦截或给出扩充命令 |
| **桌面联动** | Windows 桌面端内置后端托管与系统托盘保护，支持在同一窗口内切换管理本机与远程 Linux / NAS 面板 |
| **代码与许可** | 后端具备双模式测试与质量门禁脚本，Community 源代码采用 MIT 协议开源，无商业推广链接或内置广告 |

## 存档导入

已有 DST 存档（含 `cluster.ini` 的集群目录）可直接打包上传导入，自动处理分片端口、玩家名单与 Mod 清单，也支持带 Mod 文件的离线迁移包；Windows 桌面端支持自动扫描本地「文档」下的 `Cluster_*` 存档一键导入。安全组与端口转发需手工放行游戏 UDP 端口，详细步骤见[从其他面板或裸机迁入](docs/migrate-from-other-panel.md)。

## 快速安装

**网页安装命令生成器：[官方安装指南](https://bubble-shark.online/install)**（当前版本：`v1.4.2`）

### Windows 桌面端

Windows 10 / 11（64 位 `x64`）个人电脑直接从 [GitHub Releases](https://github.com/PMAT77/bubble-shark-panel/releases/latest) 下载：

- 安装版：`BubbleSharkPanel-Setup-1.4.2-x64.exe`（支持面板内自动更新）
- 便携版：`BubbleSharkPanel-Portable-1.4.2-x64.zip`（解压即用）

内置 64 位 DST 专用服务器、SteamCMD、Windows 防火墙一键放行与系统代理适配，详见 [Windows 桌面端安装](docs/install-windows.md)。

### NAS 单容器模式

群晖 DSM、飞牛 fnOS、绿联 UGOS Pro、极空间 ZOS 与 Unraid 等 x86_64 NAS 可使用单容器模式（`BSP_RUNTIME_MODE=embedded`，无需挂载宿主机 Docker Socket），下载仓库根目录的 [`docker-compose.nas.yml`](docker-compose.nas.yml) 后在 NAS 本地存储池目录启动：

```bash
mkdir -p ./data
docker compose -f docker-compose.nas.yml up -d
```

飞牛 / 群晖 / 极空间 `PUID`、`PGID` 与网络模式配置要点见 [NAS 单容器安装](docs/install-nas.md)。

### Docker 模式

海外或网络正常的 Linux 服务器（Debian 12 / Ubuntu 22.04 / 24.04），安装器会自动安装 Docker 与 Compose 插件并启动面板：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.4.2/scripts/install.linux.sh" \
  | sudo bash -s -- --mode docker
```

国内服务器或网络受限环境，加上 `--network cn`（自动切国内源并默认使用 Release 离线镜像包）：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.4.2/scripts/install.linux.sh" \
  | sudo bash -s -- --mode docker --network cn
```

<details>
<summary>安装前先做只读环境体检（--check）</summary>

加 `--check` 只输出系统、内存、磁盘、Docker、GHCR 与 Steam CDN 可达性及端口占用报告，不改动系统；存在阻塞项时退出码为 1：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.4.2/scripts/install.linux.sh" \
  | sudo bash -s -- --check
```

</details>

### 裸机 systemd 模式

不使用 Docker 时，用 `--mode native` 直接由 systemd 管理面板与游戏进程：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.4.2/scripts/install.linux.sh" \
  | sudo bash -s -- --mode native
```

国内服务器同样可追加 `--network cn`。安装完成后访问面板（默认端口 `9527`），首次登录修改初始密码即可创建实例。排查安装或运行故障可执行 `sudo bsp doctor`。

详细文档索引：

- [Windows 桌面端安装](docs/install-windows.md) · [NAS 单容器安装](docs/install-nas.md)
- [Docker 模式安装](docs/install-docker.md)（含[国内服务器安装说明](docs/install-docker.md#安装国内服务器)） · [裸机 systemd 模式安装](docs/install-native.md)
- [从其他面板或裸机迁入](docs/migrate-from-other-panel.md) · [参数速查](docs/reference.md) · [内存档位](docs/MEMORY.md) · [术语表](docs/GLOSSARY.md)
- [插件开发指南](docs/plugin-development.md) · [MCP 接入指南](docs/mcp-guide.md)

## 当前限制与安全

- **操作系统**：Linux 服务端支持 Debian 12、Ubuntu 22.04 / 24.04 等 apt 系 x86_64 Linux（暂不支持 ARM64 生产部署）；Windows 10 / 11（64 位）提供桌面端安装包与便携包。
- **支持游戏**：当前完整适配《饥荒联机版》（DST，AppID 343050）。
- **规划中能力**：多节点管理、组织 / 租户隔离、SSO 与插件在线分发尚未开发。
- **权限边界**：Docker 模式需要挂载宿主机 Docker Socket 管理游戏容器，面板的有效登录等价于宿主机 root 权限，请仅在可信环境中部署；单容器（NAS）模式与 Native 模式不挂载宿主机 Docker Socket。
- **部署建议**：设置强密码，不将面板直接暴露在公网，通过反向代理、IP 白名单或 VPN 限制访问；面板内的角色与实例权限仅约束面板操作，不构成宿主机隔离。

完整安全说明见 [SECURITY.md](SECURITY.md)。

## 常见问题

### 升级或误操作会不会丢存档？

修改世界、导入存档、回档与重置前会自动创建备份，正常升级也会保留现有实例、存档与配置，并在升级前自动备份面板数据库。涉及跨版本回滚或重要迁移时，建议额外保留一份手动备份与数据库快照。

### 家庭宽带用 Windows 桌面端开服，外网朋友怎么连？

开启「公网联机」并配置 Klei 集群令牌后，同机可直接使用控制台直连码加入；若家庭宽带处于运营商 CGNAT 下无独立公网 IP，外网朋友在大厅能看到房间但无法直连，需通过异地组网（Tailscale、ZeroTier、Radmin VPN 等）或支持 UDP 的内网穿透工具组网，有公网 IP 时在路由器放行对应 UDP 端口（默认主世界 `10999`、洞穴 `11000`）。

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

<p>
  <img src="https://img.shields.io/badge/QQ%E7%BE%A4-1055694763-12B7F5?style=flat-square&logo=tencentqq&logoColor=white" alt="QQ 群：1055694763" height="20" />
</p>

- 部署、配置与使用问题 → QQ 群 `1055694763`
- 可复现 Bug 与功能建议 → [提交 Issue](https://github.com/PMAT77/bubble-shark-panel/issues)

如果这个项目对你有帮助，欢迎在仓库右上角点一个 **Star** 支持持续维护。

<details>
<summary>Star 增长趋势</summary>

[![Star History Chart](https://api.star-history.com/svg?repos=PMAT77/bubble-shark-panel&type=Date)](https://www.star-history.com/#PMAT77/bubble-shark-panel&Date)

</details>

## 赞助与商业服务

**Community 核心功能永久免费开源。**

<table>
  <tr>
    <td align="center" valign="top"><img src="https://cdn.jsdelivr.net/gh/PMAT77/PMAT77CDN@main/imgs/common/collection_wechat.jpg" alt="微信赞助" width="200" /><br /><strong>微信赞赏</strong></td>
    <td align="center" valign="top"><img src="https://cdn.jsdelivr.net/gh/PMAT77/PMAT77CDN@main/imgs/common/WeChat.jpg" alt="微信联系：PMAT77" width="195" /><br /><strong>微信联系</strong></td>
  </tr>
</table>

可选付费人工服务：服务器代搭建、存档与面板迁移、私有化部署、其他 Steam 专用服务器适配、功能定制开发。商务联系：微信 `PMAT77`。

## 许可证

Community 源代码采用 [MIT License](LICENSE)。

```text
Copyright (c) 2026 BubbleSharkPanel
SPDX-License-Identifier: MIT
```
