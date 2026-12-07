---
slug: "china-install"
title: "中国大陆服务器怎么安装？"
category: "安装"
keywords: ["国内","中国大陆","ghcr","waiting","TLS","代理"]
errorCodes: []
relatedDocs: ["docs/install-docker.md"]
order: 2
sourceRef: "f1f03f494618f83ed2d1da7a0cba81b8f492d049"
---

国内服务器直拉 GHCR 时常出现清单元数据通畅但镜像层下载超时的情况。安装命令自带环境体检，推荐先将指定版本脚本下载到本地并加上 `--network cn` 执行：

```bash
tag=v1.1.0
# gh-proxy 不可用时可换 https://ghfast.top/
curl -fL --retry 3 -o "install-${tag}.sh" \
  "https://gh-proxy.com/https://raw.githubusercontent.com/PMAT77/bubble-shark-panel/${tag}/scripts/install.linux.sh"

# 核对脚本内置版本，应输出 ...:-v1.1.0}}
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

常用变量（完整清单见[参数速查](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/reference.md#安装器参数)与[镜像与更新](https://github.com/PMAT77/bubble-shark-panel/blob/f1f03f494618f83ed2d1da7a0cba81b8f492d049/docs/reference.md#镜像与更新)）：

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
