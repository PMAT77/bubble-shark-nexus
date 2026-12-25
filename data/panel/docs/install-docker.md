# Docker 模式安装

面板与游戏分片运行在 Docker 容器中，由 Docker Compose 编排，适合游戏社区与习惯容器部署的服务器。

**环境要求**：Debian 12 或 Ubuntu 22.04 / 24.04（仅支持 apt 系 Linux），`root` 或 `sudo`，至少 4 GiB 内存，根分区至少 4 GiB 空闲（离线镜像包约 242 MB，导入后本地镜像约 614 MB，另需为游戏本体与存档备份预留空间）。Docker 模式仅支持 Linux 部署；Windows 10 / 11 个人电脑请使用 [Windows 桌面端](install-windows.md)。

**自动 Swap 与内存保护**：首次安装时，若主机总内存低于 8192 MiB 且当前没有启用中的 Swap，安装器会自动创建 Swap 文件并写入 `/etc/fstab`（低于 3800 MiB 创建 4 GiB、3800–5119 MiB 创建 3 GiB、5120–8191 MiB 创建 2 GiB）；加 `--no-swap` 可关闭，显式 `BSP_SWAP_SIZE` 优先，已有 Swap 保持不变。旧部署可执行 `sudo bsp setup-swap` 补配 Swap，执行 `sudo bsp setup-memory-budget` 配置共享内存保护，详见[内存档位](MEMORY.md)。

## 安装（海外机器）

安装器会自动完成环境体检、安装 Docker 与 Compose 插件、获取统一镜像并启动面板：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.4.2/scripts/install.linux.sh" \
  | sudo bash -s -- --mode docker
```

拉取脚本慢或超时时，把 `https://raw.githubusercontent.com` 换成 `https://gh-proxy.com/https://raw.githubusercontent.com`。

想先评估机器是否满足条件、不改动系统，可给安装命令加上 `--check`（仅打印体检报告，存在阻塞项时退出码为 1）：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.4.2/scripts/install.linux.sh" \
  | sudo bash -s -- --check
```

## 安装（国内服务器）

国内服务器直拉 GHCR 时常出现清单元数据通畅但镜像层下载超时的情况。安装命令自带环境体检，推荐先将指定版本脚本下载到本地并加上 `--network cn` 执行：

```bash
tag=v1.4.2
# gh-proxy 不可用时可换 https://ghfast.top/
curl -fL --retry 3 -o "install-${tag}.sh" \
  "https://gh-proxy.com/https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/${tag}/scripts/install.linux.sh"

# 核对脚本内置版本，应输出 ...:-v1.4.2}}
grep '^BSP_RELEASE_TAG=' "install-${tag}.sh"

# 国内档位：切换国内 apt 源、提高 SteamCMD 重试次数、优先走 Release 离线镜像包
sudo BSP_PANEL_ENV_PRESET=small bash "install-${tag}.sh" --mode docker --network cn
```

`--network cn` 下安装器默认通过内置代理池下载 Release 离线镜像包、校验 `.sha256` 并执行 `docker load`，无需手动导入。海外档默认直拉 GHCR，会先实测镜像层可达性；若直拉连续 90 秒无进度会自动中断并保留已完成层。

如需固定拉取方式，可显式设置 `BSP_IMAGE_SOURCE`：

```bash
# 固定使用离线镜像包
sudo BSP_IMAGE_SOURCE=offline bash "install-${tag}.sh" --mode docker --network cn

# 固定直拉 GHCR 或自建仓库
sudo BSP_IMAGE_SOURCE=native bash "install-${tag}.sh" --mode docker
```

安装完成后终端会打印面板地址、初始管理员账号密码与耗时摘要。

<details>
<summary>自动下载失败时：手动下载并导入离线镜像包</summary>

```bash
base="https://gh-proxy.com/https://github.com/PMAT77/bubble-shark-panel/releases/download/${tag}"
curl -fL --retry 3 -o "bubblesharkpanel-${tag}-docker-image.tar.gz"        "${base}/bubblesharkpanel-${tag}-docker-image.tar.gz"
curl -fL --retry 3 -o "bubblesharkpanel-${tag}-docker-image.tar.gz.sha256" "${base}/bubblesharkpanel-${tag}-docker-image.tar.gz.sha256"

# 校验完整性（末尾应输出 OK；不要修改原始文件名）
sha256sum -c "bubblesharkpanel-${tag}-docker-image.tar.gz.sha256"

# 导入镜像（请使用 -i，不要用 gunzip 管道）
docker load -i "bubblesharkpanel-${tag}-docker-image.tar.gz"

# 确认本地镜像完整 tag 与目标版本一致
docker images --format '{{.Repository}}:{{.Tag}}' | grep "^ghcr.io/pmat77/bubblesharkpanel:${tag}$"
```

导入完成后原样重跑安装命令，日志出现 `Runtime image already present locally, skipping pull` 即跳过下载继续完成部署。

</details>

<details>
<summary>常用扩展变量与手动补装 Compose v2 插件</summary>

常用变量（完整清单见[参数速查](reference.md#安装器参数)与[镜像与更新](reference.md#镜像与更新)）：

- `BSP_GITHUB_PROXY=https://gh-proxy.com/`：固定单一加速节点，跳过内置代理池轮询；
- `BSP_IMAGE_MIRRORS=mirror.example.com`：指定自建镜像仓库；
- `BSP_FORCE_IMAGE_PULL=1`：本地已有同名镜像时强制重新拉取。

**导入本地镜像后仍重新下载**：脚本默认版本与本地镜像 tag 不一致，核对 `grep '^BSP_RELEASE_TAG=' "install-${tag}.sh"` 与 `docker images | grep bubblesharkpanel`，或显式传入 `BSP_RELEASE_TAG="${tag}"` 重跑。

**自动安装 Compose v2 插件失败**：手工安装 v2 二进制（系统源的 `apt install docker-compose` 为旧版 1.x，不提供 `docker compose` 子命令）后重跑安装命令：

```bash
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -fL --retry 3 "https://gh-proxy.com/https://github.com/docker/compose/releases/download/v2.39.2/docker-compose-linux-x86_64" -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
```

</details>

## 初始密码

管理员账号默认为 `superadmin`，初始随机密码会在安装摘要打印；首次登录强制改密（8–64 位，须含大小写字母、数字与特殊字符），改密完成后自动清理磁盘凭据文件。

从 `panel.env` 找回初始密码：

```bash
sudo sed -n 's/^ADMIN_PASSWORD=//p' /opt/bubblesharkpanel/panel.env
```

若手动运行容器漏传环境变量导致密码不匹配，读取容器内凭据文件：

```bash
docker exec bubblesharkpanel-panel cat /app/data/admin-credentials.txt
```

## 必须开放的端口

| 用途 | 协议 | 默认端口 | 何时需要 |
| --- | --- | --- | --- |
| 面板 Web | TCP | 9527 | 始终需要 |
| 主世界 · 游戏端口 | UDP | 10999 | 始终需要 |
| 主世界 · Steam 认证端口 | UDP | 8766 | 始终需要 |
| 主世界 · Steam 主服端口 | UDP | 12346 | 始终需要 |
| 洞穴 · 游戏端口 | UDP | 11000 | 开启洞穴时需要 |
| 洞穴 · Steam 认证端口 | UDP | 8768 | 开启洞穴时需要 |
| 洞穴 · Steam 主服端口 | UDP | 12348 | 开启洞穴时需要 |

云厂商安全组需手动放行：游戏 UDP 端口对全网开放，面板端口建议只对自己的常用 IP 开放。安装器默认不修改本机防火墙，需要时可加 `--open-panel-port` / `--open-dst-ports`。

<details>
<summary>服务器位于 NAT 端口映射或路由器后面</summary>

除安全组外，还需在云平台或路由器逐条添加转发规则：

1. 主世界 3 个加洞穴 3 个 UDP **每个端口各建一条规则**（只映射 10999 会导致能进地上、切洞穴掉线）；
2. **外部端口必须与内部端口相同**（如 `10999 -> 10999`）。游戏会把配置里的端口上报给 Klei / Steam，内外端口不一致会出现「搜得到进不去」。若平台只分配随机高位端口，请在面板「世界设置 → 网络」将分片端口改为平台分配的公网端口号。

分片间通信端口 `10888` 走实例内部 bridge 网络，无需对外开放。

</details>

## 外网联机（EasyTier 插件）

Docker 模式下启用随包附带的「异地组网（EasyTier）」插件后，宿主通过 Docker API 拉起独立的 `host` 网络兄弟容器 `bsp-tunnel-easytier` 运行 `easytier-core`（默认无 TUN 模式，无需给主面板容器追加网络特权）。面板重启时自动纳管运行中的联机容器，关闭面板不中断现有联机；如宿主机启用了防火墙，请放行实例对应的 UDP/TCP 游戏端口。

## 常见错误

| 现象或报错关键词 | 处理方式 |
| --- | --- |
| `net/http: TLS handshake timeout` / 长时间 `Waiting` / `Cannot reach GHCR` | 国内直拉 GHCR 镜像层受阻；使用 `--network cn` 或 `BSP_IMAGE_SOURCE=offline` 改走离线镜像包 |
| `Docker Compose v2 plugin is required but unavailable` | 按上方折叠块手动安装 Compose v2 二进制后重跑安装器 |
| `download.docker.com` 不可达 | 安装器会自动回退发行版自带的 `docker.io`；apt 较慢时加 `--network cn`，否则排查系统时间与 HTTPS 出站 |
| `checksum mismatch` | 校验和不匹配；清理代理缓存，确认 `BSP_RELEASE_TAG` 与脚本版本一致 |
| 面板容器不断重启 | 执行 `docker logs --tail 100 bubblesharkpanel-panel` 查看原因（常见为端口占用、`panel.env` 缺项或目录权限），修正后执行 `docker compose up -d panel` |
| 玩家搜不到房间 | 核对安全组 6 个 UDP 端口是否放行、房间未勾选离线模式且已填集群令牌 |
| Mod 市场列表加载失败 | 检查面板侧 Steam 代理配置，见[参数速查 · Steam 与 Mod 市场](reference.md#steam-与-mod-市场) |
| 从其他面板或裸机迁入 | 打包集群目录后在面板「备份与恢复 → 导入外部存档」导入，见[从其他面板或裸机迁入](migrate-from-other-panel.md) |

日常排查可执行 `sudo bsp doctor` 体检，或 `sudo bsp logs` 查看日志；完整变量说明见[参数速查](reference.md)。

## 升级

在面板「系统设置 → 面板与游戏版本」依次点击「下载更新」与「立即安装」即可升级。下载阶段默认优先使用 Release 离线镜像包（校验 `.sha256`，支持断点续传），失败后回退 GHCR。

**安装完成后请强制刷新浏览器**（`Ctrl/Cmd+Shift+R`）加载新版本前端资源。

也可重跑目标版本安装脚本，或修改 `panel.env` 中的 `PANEL_IMAGE` 后执行 `sudo bsp update` 原地升级；升级保留数据库、实例、存档与自定义配置，并自动备份数据库。

> 回滚不触碰游戏存档，但旧版本可能不兼容新版本迁移过的数据库结构。跨版本回滚前请先在「备份与恢复」创建数据库快照。

### 卸载

先在面板导出并下载需要的备份，再依次执行：

```bash
cd /opt/bubblesharkpanel
sudo docker compose --env-file panel.env -f docker-compose.yml -f docker-compose.bind.yml down

# 清理残留游戏容器（建议先在面板逐个删除实例）
sudo docker ps -a --filter "name=bsp-" -q | xargs -r sudo docker rm -f

# 确认已备份后再删除数据与安装目录
sudo ls /var/lib/bubblesharkpanel
sudo rm -rf /var/lib/bubblesharkpanel /opt/bubblesharkpanel
```
