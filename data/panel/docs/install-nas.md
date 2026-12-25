# NAS 单容器安装

单容器（`embedded`）模式在一个容器内同时托管面板、SteamCMD 与《饥荒联机版》（DST）服务器进程，不挂载宿主机 Docker Socket，适合飞牛 fnOS、群晖 DSM 7.x、绿联 UGOS Pro、极空间 ZOS 与 Unraid 等家庭 NAS 环境。

## 前提与限制

- **系统架构**：仅支持 x86_64（`amd64`）Linux NAS，不支持 ARM64 架构或 Windows Docker Desktop 生产部署。
- **存储位置**：持久化目录（`/data`）必须挂载在 NAS 本地存储池（如 ext4 / btrfs / ZFS），禁止将数据库或 `/data` 直接挂载在 NFS / SMB（CIFS）网络共享上，以免 SQLite 锁库或损坏。
- **内存规划**：面板 + 地上/洞穴双分片建议分配至少 4 GiB 内存，容量档位参考[内存档位](MEMORY.md)。当容器配置了 `--memory` / Compose `mem_limit` 时，面板会按容器 cgroup 内存上限监控与汇报可用内存；`embedded` 模式下默认仅做内存余量告警而不硬拦截启动，如需硬拦截可显式设置正整数 `BSP_HOST_MIN_AVAILABLE_MB`。
- **更新方式**：单容器模式不在面板内提供自更新或面板内端口同步，版本升级通过 NAS Docker 管理界面或 `docker compose pull && docker compose up -d` 重建容器完成，`/data` 中的数据库、实例存档、备份与 SteamCMD 缓存均保留。
- **优雅停服**：必须保留 `stop_grace_period: 30s`（或更长），容器停止时会先向运行中的 DST 分片发送 `c_shutdown(true)` 存盘后再退出，防止回档或坏档。

## Docker Compose 部署

在 NAS Docker 目录新建 `docker-compose.nas.yml`（可直接使用仓库根目录的 [`docker-compose.nas.yml`](../docker-compose.nas.yml) 模板）：

```yaml
services:
  bubbleshark:
    # 默认锁定版本 tag；国内直连 GHCR 较慢时可替换为国内镜像仓库或 :latest
    image: ghcr.io/pmat77/bubblesharkpanel:v1.4.2
    container_name: bubblesharkpanel
    restart: unless-stopped
    network_mode: host              # 飞牛/群晖/绿联/Unraid 首选；极空间等仅支持 bridge 的平台请注释本行并启用 ports
    # ports:
    #   - "9527:9527"               # 面板 Web 端口（bridge 模式）
    #   - "10999-11004:10999-11004/udp"  # DST 游戏与分片通信 UDP 端口段（按实例数扩展）
    stop_grace_period: 30s
    environment:
      TZ: Asia/Shanghai
      PUID: "1000"                  # 飞牛/绿联通常 1000，群晖一般 1026，留空则以 root 运行
      PGID: "1000"                  # 飞牛 fnOS 常为 1001（Users 组，可用 id 命令确认），群晖通常 100
      BSP_RUNTIME_MODE: embedded
      BSP_DATA_ROOT: /data
      BSP_NETWORK_PROFILE: cn
      SERVER_PORT: "9527"
      ADMIN_USERNAME: superadmin
      ADMIN_PASSWORD: ""            # 留空将自动生成强密码并写入 /data/panel/admin-credentials.txt
      FORCE_PASSWORD_CHANGE: "0"
    volumes:
      - ./data:/data                # 替换为 NAS 本地存储池绝对路径，如 /vol1/1000/docker/bubbleshark
```

启动与升级命令：

```bash
mkdir -p ./data
docker compose -f docker-compose.nas.yml up -d
```

### 核心环境变量

| 变量 | 默认 / 示例 | 说明 |
| --- | --- | --- |
| `BSP_RUNTIME_MODE` | `embedded` | 启用单容器直管进程模式，不连接宿主机 Docker Socket |
| `BSP_DATA_ROOT` | `/data` | 统一数据根目录，数据库、实例、备份、日志与 SteamCMD 均派生自该目录 |
| `BSP_STEAMCMD_ROOT` | `/data/steamcmd` | SteamCMD 登录缓存与运行态目录 |
| `BSP_NETWORK_PROFILE` | `cn` | 设为 `cn` 时自动将 SteamCMD 默认安装重试次数提升至 8 次 |
| `PUID` / `PGID` | `1000` / `1000` | 指定非 root 进程 UID/GID，由 `setpriv` 降权运行并自动对齐面板/日志/SteamCMD 目录属主 |
| `SERVER_PORT` | `9527` | 面板 HTTP 监听端口 |
| `SERVER_HOST` | `::`（自动回退 `0.0.0.0`） | 默认开启 IPv4/IPv6 双栈监听；宿主关闭 IPv6 时自动回退 `0.0.0.0` |
| `ADMIN_PASSWORD` | 空（自动生成） | 留空时首启生成高强度随机密码并写入 `/data/panel/admin-credentials.txt` |

其他代理、Mod 缓存与内存参数见[参数速查](reference.md)。

## 主流 NAS 配置要点

### 飞牛 fnOS / 绿联 UGOS Pro / Unraid

- **网络**：支持 `network_mode: host`，推荐直接使用 `host` 模式，无需手动逐条映射 DST UDP 端口；确保 NAS 防火墙放行 `9527/tcp` 与实例实际占用的 UDP 端口（默认从 `10999` 起）。
- **权限**：飞牛 fnOS 首个管理员通常为 `PUID=1000`、`PGID=1001`（`Users` 组，建议 SSH 执行 `id` 确认），绿联通常 `PUID=1000`、`PGID=1000`，Unraid 通常 `PUID=99`、`PGID=100`（`nobody:users`）。飞牛 `/vol1` 开启 `trimacl` 时直接以对应 `PUID`/`PGID` 挂载本地存储池目录即可读写。
- **路径**：将宿主机本地卷（如飞牛 `/vol1/1000/docker/bubbleshark` 或 Unraid `/mnt/user/appdata/bubbleshark`）挂载到容器 `/data`。

### 群晖 DSM 7.x（Container Manager）

- **用户与权限**：通过 SSH 执行 `id <你的用户名>` 查询实际 `uid`（常见 `1026`）与 `gid`（常见 `100`），填入 `PUID` 与 `PGID`；在 DSM File Station 中确认挂载目录已对目标用户授予读写权限。
- **网络**：Container Manager「项目（Compose）」支持 `network_mode: host`；若选用 `bridge` 网络，需在端口设置同时转发面板 TCP 端口与各实例地上/洞穴的 UDP 游戏端口及分片通信端口（可在实例「世界概览」查看每个世界的游戏端口）。
- **容器优雅停止超时**：通过 Container Manager 创建后，如需确保停机存盘完整，保留 `stop_grace_period: 30s`；在 Compose 项目页操作停止/重启会遵守该超时。

### 极空间 ZOS

- **网络**：若图形界面仅提供 `bridge` 端口映射，请注释 `network_mode: host` 并取消注释 `ports` 段；提前映射足够的连续 UDP 端口段（例如 `10999-11004:10999-11004/udp`），容器内外端口保持一致（`10999 -> 10999/udp`），否则游戏大厅无法直连。
- **路径**：选择本地 SSD/HDD 存储池文件夹挂载至 `/data`，避免使用远程挂载盘。

## 首次登录与管理员密码

当 `ADMIN_PASSWORD` 留空且数据库尚无管理员记录时，面板在首次启动时生成随机强密码并写入：

```text
<挂载的数据目录>/panel/admin-credentials.txt
```

该文件权限为 `0600`，密码不会打印到容器标准输出日志（`docker logs`），避免在 NAS 日志界面明文留存。在 NAS 文件管理或 SSH 中查看该文件完成首次登录；登录并修改密码后，面板会自动删除该凭证文件。

## 升级与数据持久化

### 可选：EasyTier 外网联机与 TUN 增强

面板随包附带「异地组网（EasyTier）」插件（默认停用）。NAS 单容器默认以无 TUN 模式运行，不要求额外容器特权；如需启用标准 TUN 虚拟网卡模式，可在 `docker-compose.nas.yml` 的 `bubbleshark` 服务下追加以下配置后重建容器：

```yaml
    cap_add:
      - NET_ADMIN
    devices:
      - /dev/net/tun:/dev/net/tun
```

容器启动脚本检测到 `CAP_NET_ADMIN` 时会通过 `setpriv` 将该能力保留给 `PUID` 非 root 进程；未配置时维持零特权降权运行。

## 升级与数据持久化

1. 在 NAS Docker 管理界面重新拉取目标镜像版本（或执行 `docker compose -f docker-compose.nas.yml pull`）。
2. 使用完全相同的 `/data` 卷挂载重建容器（`docker compose -f docker-compose.nas.yml up -d`）。
3. 面板重启时会自动对异常中断的旧实例状态执行静默对账，随后按错峰队列自动拉起开启了「随面板自启」（实例详情 → 实例控制）的游戏实例。

持久化在 `/data` 中的内容包括：

- `/data/panel/bubblesharkpanel.sqlite`：面板数据库与配置；
- `/data/panel/runtime/` 与 `<dbDir>/cache/`：插件运行时与共享工坊 Mod 块缓存；
- `/data/instances/<实例ID>/`：各实例游戏文件与集群存档；
- `/data/backups/`：实例存档备份与数据库快照；
- `/data/steamcmd/`：SteamCMD 登录状态与同步运行态（重建容器后免重复下载自更新）。

## 常见故障排查

| 现象 | 排查方式 |
| --- | --- |
| 容器启动报 `EACCES` 权限不足 | 检查 `PUID` / `PGID` 是否对宿主机挂载目录拥有读写权限；启动时若未传入 `PUID`（或设为 `0`）会以 root 运行 |
| 自检提示数据库位于网络文件系统 | 当前 `/data` 挂载在了 NFS / SMB（CIFS）上，需迁移至 NAS 本地存储池目录 |
| 创建或更新实例时 SteamCMD 超时 | 确认 `BSP_NETWORK_PROFILE=cn` 已开启；如有局域网代理可设置 `BSP_STEAMCMD_HTTPS_PROXY` 与 `BSP_STEAM_HTTPS_PROXY` |
| bridge 模式下大厅搜不到或连不上房间 | 确认所有分片 UDP 端口已在容器 `ports` 与路由器 NAT 转发中一一对应映射（内外端口号一致） |
| `/proc/pressure/memory` 缺失或内存告警 | 部分 NAS 内核未启用 PSI 属于正常现象，面板自动使用容器 cgroup 内存限额与 `/proc/meminfo` 计算余量 |
