# 宿主机内存与 DST 部署档位

BubbleSharkPanel 在 Docker 与 Native systemd 模式下分别计量面板服务和每个游戏世界分片，并在支持的宿主机上把所有游戏世界归入同一个共享物理内存池，避免游戏吃光宿主机内存把面板一起拖垮。

## 档位对照（按主机总内存 MemTotal）

| 档位 | 总内存范围 | 默认单分片硬限 | 首装自动 Swap（当前无 Swap 时） | 运行建议 |
| --- | --- | --- | --- | --- |
| **small** | `< 5120 MiB` | `3072 MiB` | `< 3800 MiB` 建 4 GiB；`3800–5119 MiB` 建 3 GiB | 建议先停服再安装或更新游戏 |
| **medium** | `5120–8191 MiB` | `4096 MiB` | 建 2 GiB | 避免安装与多世界启动并行 |
| **large** | `≥ 8192 MiB` | 不限制 | 不自动创建 | 按实例与 Mod 数量自行规划上限 |

- **硬限按需分配**：分片不会启动就占满硬限，同机多个世界共享宿主机物理内存与 Swap。
- **Mod 与内存的关系**：Mod 越多、存档越老、玩家越多，内存峰值越高。4 GiB 内存配合 2–3 GiB Swap 实测可启动 30–40 个常规 Mod，具体以实例启动报告的实测峰值为准。
- **升级不覆盖配置**：分片硬限由 `/opt/bubblesharkpanel/panel.env` 决定，面板升级不会覆盖你改过的值。
- **开发栈不可参考**：`pnpm dev:compose` 启动双 Node 容器，内存占用远高于生产环境。

## 典型组件内存参考（生产单实例）

| 组件 | 约占用 |
| --- | --- |
| Linux 系统 + Docker 守护进程 | `0.3–0.8 GiB` |
| 面板服务 / 容器 | `0.2–0.5 GiB` |
| DST 主世界 | `0.5–1.5+ GiB` |
| DST 洞穴世界（如开启） | `+0.4–1.0+ GiB` |
| SteamCMD 安装 / 更新峰值 | `+1.0–1.5 GiB`（短时） |

### 游戏共享物理内存池

新安装在支持的宿主机上（Native 用户 slice，或本机 rootful Docker + systemd + cgroup v2）会自动建立共享游戏内存池：为系统与面板预留 `max(1024 MiB, 面板峰值 × 1.5 + 512 MiB, BSP_HOST_MEMORY_HEADROOM_MB)`（向上取整至 256 MiB），剩余物理内存作为游戏共享硬限（Swap 不计入物理硬限）。

旧部署补配或重算预留量时，先停止所有游戏实例再执行：

```bash
sudo bsp setup-memory-budget
```

## Swap（交换空间）与内存保护

DST 启动加载地图与 Mod 时会出现短时内存尖峰，世界就绪后会回落。如果物理内存和分片硬限不足，Linux 内核会直接终止游戏进程（`dmesg` 中可见 `Out of memory: Killed process ... dontstarve_dedi`），表现为「实例刚启动就退出」或「进程在跑但大厅搜不到」。

### 内存保护何时触发、如何恢复

- **何时触发保护停止**：面板每 5 秒检查一次内存压力。发生 OOM 时立即停止；若分片或共享池占用持续达到上限 95% 且出现严重内存停顿满 15 秒（加载期还要求无有效进展），也会主动保护停止，避免拖死整机。短暂冲顶或正常换页不会误杀。
- **故障隔离范围**：洞穴自身 OOM 或压力超标时只停止洞穴，主世界保持在线；主世界退出时会一并停止失去依赖的洞穴；宿主机整体内存见底时，优先停止正在加载或物理占用最高的受管实例。
- **保护后的恢复**：保护停止会保存现场报告并发送一次告警通知，**计划任务、插件与面板重启不会自动恢复启动**。清理完成且内存余量充足后，在面板手动启动即可。

世界概览支持先单独启动主世界，就绪后再补启洞穴；实例级启动只补齐未启动的分片。

### 配置或追加 Swap

Swap 能把不活跃的内存页换出到磁盘，帮小内存机平稳度过启动尖峰（频繁换页会拉长启动时间）。

- **首装自动配置**：总内存低于 8192 MiB 且没有启用中 Swap 时按上表自动创建并写入 `/etc/fstab`（`--no-swap` 或 `BSP_SWAP_ON_INSTALL=0` 关闭，显式 `BSP_SWAP_SIZE` 优先）。
- **手动创建**（旧部署升级上来时执行，面板以非 root 运行，需在宿主机用 root 创建）：

  ```bash
  sudo bsp setup-swap
  ```

  默认创建 2 GiB 的 `/swapfile-bsp` 并设置 `vm.swappiness=20`、`vm.min_free_kbytes=100000`；已有启用中的 Swap 时默认不重复创建，也不会覆盖已有文件。

- **追加额外 Swap 文件**（已有 Swap 仍不足时指定新路径）：

  ```bash
  sudo BSP_SWAP_SIZE=2G BSP_SWAP_FILE=/swapfile-bsp-extra bsp setup-swap
  ```

- **验证生效**：运行 `swapon --show`，有输出即已启用。

### 启动前内存守卫

启动实例前，面板会按「每分片 512 MiB + 每个启用 Mod 32 MiB」、`BSP_HOST_DST_PLANNING_MB` 下界及历史实测峰值估算所需内存，再检查宿主机可用内存、游戏共享池与 Swap 余量。余量不足时在后台记录失败原因，并在右上角弹出可直接复制的 Swap 配置命令。

被启动守卫拒绝时，建议按顺序处理：
1. 追加 2–3 GiB Swap（注意先确认磁盘空间）；
2. 停止其他运行中实例或暂不启动洞穴；
3. 对照最近启动报告中的实测峰值，排查大型 Mod 或调高分片硬限（面板会自动给出按实测峰值 + 20% 计算的推荐值）。

如需临时关闭启动前余量守卫（保留内核硬限），可在 `panel.env` 设置 `BSP_HOST_MIN_AVAILABLE_MB=0`（小内存机慎用）。

## panel.env 内存预设

仓库在 `config/panel.env.presets/` 提供三档预设：`small.env`、`medium.env`、`large.env`。安装器默认 `BSP_PANEL_ENV_PRESET=auto` 自动选用，也可手动指定或追加：

```bash
# 安装时指定预设
sudo BSP_PANEL_ENV_PRESET=medium bash ./scripts/install.linux.sh

# 已安装后追加预设（示例：Docker 模式）
sudo bash -c 'cat /opt/bubblesharkpanel/config/panel.env.presets/small.env >> /opt/bubblesharkpanel/panel.env'
sudo bsp start
```

手动修改 `/opt/bubblesharkpanel/panel.env` 中的内存参数（如 `BSP_DST_CONTAINER_MEMORY_MB`、`BSP_SHARD_READY_WAIT_SEC`，完整列表见[参数速查 · 内存与资源](reference.md#内存与资源)）后：
- **Native 模式**：执行 `sudo bsp restart` 重载配置；
- **Docker 模式**：执行 `sudo bsp start` 让 Compose 应用新的环境变量（Docker 下 `bsp restart` 不重载环境变量）。

修改后需在面板重新启动实例，已运行中的分片不会中途改限额。

## 面板读数的口径说明

不同页面和云厂商控制台的数值口径不同，排查时以口径为准：

| 位置 | CPU 口径 | 内存口径 |
| --- | --- | --- |
| 监控台、本地节点卡片 | 全核基准（2 核跑满 = 100%），每 3 秒采样 | 已用 = 总量 − 可用；「可用」含可回收文件缓存，与 `free -h` 的 `available` 一致 |
| 实例控制卡片 | 单核基准（100% = 占满 1 核），仅统计主世界进程 | 主世界进程常驻内存，不含洞穴 |
| 云厂商控制台 | 多为 1 分钟均值 | 各厂商定义不同，以服务器 `free -h` 的 `available` 为准 |

排查要点：
- **内存看「可用」而非「已用」**：DST 加载会把地图与 Mod 读进文件缓存，缓存随时可回收，只看 `used` 容易误判爆内存。
- **小内存机看「可用缓冲」**：监控台的「可用缓冲 = 可用内存 + 可用 Swap」才是启动新世界真正能动用的空间，低于 0.5 GB 标红。
- **CPU 不要跨卡片直比**：监控台按总核数算，实例卡片按单核算。
- **归一化负载不是 CPU 占用**：它是「1 分钟系统负载 ÷ 核数」，反映任务排队拥挤程度。

## 运维排查

实例起不来，或显示运行中但大厅搜不到时，先用三条命令排除内存尖峰：

```bash
free -h                                          # 看 available 与 Swap 余量
swapon --show                                    # 无输出表示尚未配置 Swap
sudo dmesg -T | grep -iE 'killed process|oom'    # 有输出表示被内核 OOM 终止
```

面板实例详情页会直接展示退出原因与启动诊断；分片完整日志位于实例目录 `klei-storage/DoNotStarveTogether/Cluster_1/<世界目录>/server_log.txt`，也可在控制台查看。

查看运行态资源与面板日志：

```bash
# Docker 模式
docker stats --no-stream
docker logs --tail 100 bubblesharkpanel-panel

# Native 模式
sudo systemctl status bubblesharkpanel.service --no-pager
sudo journalctl -u bubblesharkpanel.service -n 100 --no-pager
```

SteamCMD 安装退出码 `137` 有两种常见原因：
- **超时被面板终止**：单次 `app_update` 超过 `BSP_STEAMCMD_APP_UPDATE_TIMEOUT_MS`（默认 60 分钟），日志含 `GSH-STEAMCMD-TIMEOUT`；调大超时重试即可断点续传。
- **内存不足**：触发容器硬限或宿主机 OOM；请先停止运行中实例再更新，或调高内存上限 / 增加 Swap。

更多部署命令见[Docker 模式安装](install-docker.md)与[Native systemd 模式安装](install-native.md)。
