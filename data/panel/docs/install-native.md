# Native systemd 模式安装

面板以系统级 systemd 服务运行，游戏世界以 `bsp` 用户的 systemd 用户服务运行；不安装 Docker，不使用 tmux、screen 或 PM2，适合个人服主。

**环境要求**：Debian 12 或 Ubuntu 22.04 / 24.04（仅支持 apt 系 Linux），`root` 或 `sudo`，`x86_64`，至少 4 GiB 内存，根分区至少 4 GiB 空闲（需为游戏本体与存档备份预留空间）。安装器会自动安装 DST 与 SteamCMD 所需的 32 位运行库（如 `libcurl4:i386`）。Native 模式仅支持 Linux 部署；Windows 10 / 11 个人电脑请使用 [Windows 桌面端](install-windows.md)。

**自动 Swap 与内存保护**：首次安装时，若主机总内存低于 8192 MiB 且当前没有启用中的 Swap，安装器会自动创建 Swap 文件并写入 `/etc/fstab`（低于 3800 MiB 创建 4 GiB、3800–5119 MiB 创建 3 GiB、5120–8191 MiB 创建 2 GiB）；加 `--no-swap` 可关闭，显式 `BSP_SWAP_SIZE` 优先，已有 Swap 保持不变。旧部署可执行 `sudo bsp setup-swap` 与 `sudo bsp setup-memory-budget` 补配，详见[内存档位](MEMORY.md)。

## 安装（海外机器）

管道安装默认模式为 Docker，安装 Native 模式须显式指定 `--mode native`：

```bash
curl -fsSL "https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/v1.4.2/scripts/install.linux.sh" \
  | sudo bash -s -- --mode native
```

拉取脚本较慢时，把 `https://raw.githubusercontent.com` 换成 `https://gh-proxy.com/https://raw.githubusercontent.com`。

安装流程：安装系统依赖与 32 位运行库 → 创建 `bsp` 用户并开启 linger → 下载并校验 Native 包（内置 Node 运行时）→ 解压至 `/opt/bubblesharkpanel/releases/v1.4.2` 并原子切换 `current` 符号链接 → 安装 SteamCMD → 生成 `panel.env` → 启动服务并健康检查。

## 安装（国内服务器）

Native 模式不拉取容器镜像，只需下载安装脚本与 Native Release 包（安装器内置 `gh-proxy.com`、`ghfast.top`、`ghproxy.com` 代理池，全部失败时回退直连）。建议先下载脚本核对版本后安装：

```bash
tag=v1.4.2
curl -fL --retry 3 -o "install-${tag}.sh" \
  "https://gh-proxy.com/https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/${tag}/scripts/install.linux.sh"

# 核对脚本内置版本，应输出 ...:-v1.4.2}}
grep '^BSP_RELEASE_TAG=' "install-${tag}.sh"

# --network cn 临时切换国内 apt 源（失败自动还原），并提高 SteamCMD 重试次数
sudo env BSP_RELEASE_TAG="${tag}" bash "install-${tag}.sh" --mode native --network cn
```

如需固定单一代理可传 `BSP_GITHUB_PROXY=https://gh-proxy.com/`；自定义包镜像前缀可传 `BSP_NATIVE_RELEASE_MIRRORS=源1,源2`。

<details>
<summary>代理全部不可用时：手动下载 Native 包安装</summary>

将 `.tar.gz` 与同名 `.sha256` 放在同一目录（或用 `BSP_NATIVE_RELEASE_SHA256` 指定摘要）：

```bash
tag=v1.4.2
base="https://gh-proxy.com/https://github.com/PMAT77/bubble-shark-panel/releases/download/${tag}"
curl -fL --retry 3 -o "bubblesharkpanel-native-${tag}-linux-x64.tar.gz"        "${base}/bubblesharkpanel-native-${tag}-linux-x64.tar.gz"
curl -fL --retry 3 -o "bubblesharkpanel-native-${tag}-linux-x64.tar.gz.sha256" "${base}/bubblesharkpanel-native-${tag}-linux-x64.tar.gz.sha256"
sha256sum -c "bubblesharkpanel-native-${tag}-linux-x64.tar.gz.sha256"

sudo env BSP_RELEASE_TAG="${tag}" \
  BSP_NATIVE_RELEASE_ARCHIVE="$(pwd)/bubblesharkpanel-native-${tag}-linux-x64.tar.gz" \
  bash "install-${tag}.sh" --mode native --network cn
```

</details>

## 初始密码与服务命令

```bash
# 找回初始密码（管理员名 superadmin，首次登录强制改密）
sudo sed -n 's/^ADMIN_PASSWORD=//p' /opt/bubblesharkpanel/panel.env

# 检查服务状态与健康接口
systemctl is-active bubblesharkpanel.service
curl -fsS http://127.0.0.1:9527/health
sudo bsp doctor
```

面板日志使用 `sudo journalctl -u bubblesharkpanel.service -f` 查看；游戏分片日志直接落盘到实例目录，可在面板控制台查看或下载。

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

云厂商安全组需手动放行；游戏 UDP 端口对全网开放，面板端口建议只对常用 IP 开放。安装器默认不修改本机防火墙，需要时加 `--open-panel-port` / `--open-dst-ports`。

<details>
<summary>服务器位于 NAT 端口映射或路由器后面</summary>

Native 模式下游戏进程直接监听宿主机端口。除安全组外，6 个 UDP 端口须在平台或路由器逐条映射，且**外部端口必须等于内部端口**（如平台只分配随机高位端口，请在面板「世界设置 → 网络」改为对应公网端口）。分片内部通信端口 `10888` 无需对外开放。

</details>

## 外网联机（EasyTier 插件）

Native 模式下系统服务保持 `NoNewPrivileges=true`，随包附带的「异地组网（EasyTier）」插件默认使用无 TUN 模式运行（无需 root 或 `CAP_NET_ADMIN`）。使用公共发现节点时生成 12 位房间码，填入自建 BGP 中继节点时切换为 `BSP1-` 紧凑邀请码；面板重启或停止时会自动清理直管的 `easytier-core` 子进程。

## 常见错误

| 现象或报错关键词 | 处理方式 |
| --- | --- |
| `Native Release ... missing` | Release 缺少对应版本的包或 `.sha256`；改用已发布版本或用 `BSP_NATIVE_RELEASE_ARCHIVE` 指定本地包 |
| GitHub Raw / Release 拉取失败 | 更换加速代理前缀，或按上方折叠块手动下载后安装 |
| `systemd user manager` / `Failed to connect to bus` | `bsp` 用户级 systemd 未就绪，执行下方修复命令；**不要用 tmux、screen 或 PM2 绕过** |
| `has a bad unit file setting` | 用 `bsp` 用户实例校验单元文件：`sudo -u bsp env XDG_RUNTIME_DIR=/run/user/$(id -u bsp) systemd-analyze --user verify <unit 路径>`（启动失败后单元文件会被清理，需尽快排查） |
| 实例启动后立即退出 | 常见为集群令牌失效、Mod 未就绪或内存不足；面板实例详情会直接给出退出原因 |
| `cross-mode migration is not supported` | Docker 与 Native 不支持自动互转；保留 `/var/lib/bubblesharkpanel` 后按目标模式重装再手工迁入数据 |
| 玩家搜不到房间 | 核对安全组 6 个 UDP 端口、未勾选离线模式且已填集群令牌 |
| Mod 市场列表加载失败 | 检查面板侧 Steam 代理配置，见[参数速查 · Steam 与 Mod 市场](reference.md#steam-与-mod-市场) |
| 从其他面板或裸机迁入 | 打包集群目录后通过「备份与恢复 → 导入外部存档」导入，见[从其他面板或裸机迁入](migrate-from-other-panel.md) |

修复 `systemd user manager` 未就绪：

```bash
sudo loginctl enable-linger bsp
BSP_UID="$(id -u bsp)"
sudo systemctl restart "user@${BSP_UID}.service"
sudo systemctl restart bubblesharkpanel.service
sudo loginctl show-user bsp -p Linger
```

内存档位与 OOM 排查见[内存档位](MEMORY.md)，全部变量见[参数速查](reference.md)。

## 升级与卸载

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
