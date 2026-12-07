<script setup lang="ts">
import { ArrowDownToLine, Box, HardDrive, RotateCcw, Server } from '@lucide/vue'
import { buildInstallCommand, buildNasDownloadCommand } from '~~/shared/utils/install-command'
import { buildNasCompose, buildNasStartCommand, getNasPlatform, NAS_PLATFORMS, type NasPlatformId } from '~~/shared/utils/nas-compose'

type DeployMode = 'docker' | 'nas' | 'native'

const panel = usePanel()
const route = useRoute()
const router = useRouter()

const mode = defineModel<DeployMode>('mode', { default: 'docker' })
const network = ref<'cn' | 'global'>('cn')
const openPanelPort = ref(false)
const openDstPorts = ref(false)

// NAS specific state
const nasPlatform = ref<NasPlatformId>('fnos')
const nasNetworkMode = ref<'host' | 'bridge'>('host')
const nasOutputTab = ref<'custom' | 'official'>('custom')
const nasPuid = ref('1000')
const nasPgid = ref('1001')
const nasDataPath = ref('/vol1/1000/docker/bubbleshark')

function isDeployMode(value: unknown): value is DeployMode {
  return value === 'docker' || value === 'nas' || value === 'native'
}

watch(
  () => route.query.mode,
  (qMode) => {
    if (isDeployMode(qMode) && qMode !== mode.value) {
      mode.value = qMode
    }
  },
  { immediate: true }
)

function selectMode(next: DeployMode) {
  mode.value = next
  if (route.query.mode !== next) {
    router.replace({ query: { ...route.query, mode: next } })
  }
}

function applyNasPlatform(id: NasPlatformId) {
  nasPlatform.value = id
  const preset = getNasPlatform(id)
  nasNetworkMode.value = preset.defaultNetwork
  nasPuid.value = preset.puid
  nasPgid.value = preset.pgid
  nasDataPath.value = preset.dataPath
}

const activePreset = computed(() => getNasPlatform(nasPlatform.value))

const linuxOptions = computed(() => ({
  mode: (mode.value === 'native' ? 'native' : 'docker') as 'docker' | 'native',
  network: network.value,
  openPanelPort: openPanelPort.value,
  openDstPorts: openDstPorts.value
}))

const command = computed(() => buildInstallCommand(panel, linuxOptions.value))
const checkCommand = computed(() => buildInstallCommand(panel, { ...linuxOptions.value, checkOnly: true }))

const nasComposeResult = computed(() => {
  try {
    const yaml = buildNasCompose(panel, {
      platform: nasPlatform.value,
      networkMode: nasNetworkMode.value,
      networkProfile: network.value,
      puid: nasPuid.value,
      pgid: nasPgid.value,
      dataPath: nasDataPath.value
    })
    const start = buildNasStartCommand(nasDataPath.value)
    return { yaml, start, error: '' }
  } catch (err) {
    return {
      yaml: '',
      start: '',
      error: err instanceof Error ? err.message : 'NAS 参数格式无效，请检查 PUID、PGID 与挂载目录。'
    }
  }
})

const nasDownloadCmd = computed(() => buildNasDownloadCommand(panel, network.value))
</script>

<template>
  <section class="install-configurator" aria-labelledby="config-title">
    <div class="config-options">
      <div class="config-title">
        <ArrowDownToLine :size="20" aria-hidden="true" />
        <h2 id="config-title">配置你的安装方案</h2>
      </div>

      <fieldset>
        <legend><span>01</span>选择部署方式</legend>
        <div class="option-grid-3">
          <label :class="['option-card', { selected: mode === 'docker' }]">
            <input :checked="mode === 'docker'" type="radio" value="docker" name="mode" @change="selectMode('docker')" />
            <Box :size="20" aria-hidden="true" />
            <strong>Docker <small>推荐</small></strong>
            <span>云主机首选，Compose 编排容器</span>
          </label>

          <label :class="['option-card', { selected: mode === 'nas' }]">
            <input :checked="mode === 'nas'" type="radio" value="nas" name="mode" @change="selectMode('nas')" />
            <HardDrive :size="20" aria-hidden="true" />
            <strong>NAS 单容器 <small>v1.1</small></strong>
            <span>免 docker.sock，直管面板与游戏</span>
          </label>

          <label :class="['option-card', { selected: mode === 'native' }]">
            <input :checked="mode === 'native'" type="radio" value="native" name="mode" @change="selectMode('native')" />
            <Server :size="20" aria-hidden="true" />
            <strong>Native</strong>
            <span>免 Docker，systemd 裸机托管</span>
          </label>
        </div>
      </fieldset>

      <template v-if="mode === 'nas'">
        <fieldset>
          <legend><span>02</span>选择你的 NAS 平台</legend>
          <div class="nas-platform-grid" role="group" aria-label="NAS 平台预设">
            <button
              v-for="item in NAS_PLATFORMS"
              :key="item.id"
              type="button"
              :class="['platform-chip', { active: nasPlatform === item.id }]"
              :aria-pressed="nasPlatform === item.id"
              @click="applyNasPlatform(item.id)"
            >
              {{ item.name }}
            </button>
          </div>
          <p class="hint">{{ activePreset.hint }}</p>
        </fieldset>

        <fieldset>
          <legend><span>03</span>NAS 网络与权限参数</legend>
          <div class="network-options" style="margin-bottom:10px">
            <label :class="{ selected: nasNetworkMode === 'host' }">
              <input v-model="nasNetworkMode" type="radio" name="nasNetworkMode" value="host" />
              Host 模式（推荐）
            </label>
            <label :class="{ selected: nasNetworkMode === 'bridge' }">
              <input v-model="nasNetworkMode" type="radio" name="nasNetworkMode" value="bridge" />
              Bridge 端口映射
            </label>
          </div>

          <div class="network-options">
            <label :class="{ selected: network === 'cn' }">
              <input v-model="network" type="radio" name="nasProfile" value="cn" />
              中国大陆（cn）
            </label>
            <label :class="{ selected: network === 'global' }">
              <input v-model="network" type="radio" name="nasProfile" value="global" />
              海外 / Global
            </label>
          </div>

          <div class="nas-advanced-grid">
            <label class="field-input-group">
              <span>PUID</span>
              <input v-model="nasPuid" type="text" inputmode="numeric" aria-label="PUID" />
            </label>
            <label class="field-input-group">
              <span>PGID</span>
              <input v-model="nasPgid" type="text" inputmode="numeric" aria-label="PGID" />
            </label>
            <label class="field-input-group">
              <span>本地挂载路径（映射到 /data）</span>
              <input v-model="nasDataPath" type="text" aria-label="NAS 本地挂载路径" />
            </label>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;flex-wrap:wrap">
            <span class="hint" style="margin:0">
              {{ network === 'cn' ? '启用 BSP_NETWORK_PROFILE=cn，自动提升 SteamCMD 重试次数。' : '使用海外默认网络配置。' }}
            </span>
            <button type="button" class="text-link" style="border:0;background:transparent;padding:0" @click="applyNasPlatform(nasPlatform)">
              <RotateCcw :size="13" aria-hidden="true" />
              恢复{{ activePreset.shortName }}默认预设
            </button>
          </div>
          <p v-if="nasComposeResult.error" class="field-error" role="alert">
            请修正输入：PUID / PGID 须为纯数字，挂载路径不能包含空格、引号、冒号或控制字符。
          </p>
        </fieldset>
      </template>

      <template v-else>
        <fieldset>
          <legend><span>02</span>服务器的网络环境</legend>
          <div class="network-options">
            <label :class="{ selected: network === 'cn' }">
              <input v-model="network" type="radio" name="network" value="cn" />
              中国大陆
            </label>
            <label :class="{ selected: network === 'global' }">
              <input v-model="network" type="radio" name="network" value="global" />
              海外 / Global
            </label>
          </div>
          <p class="hint">
            {{ network === 'cn' ? '下载安装器使用加速代理；安装过程自动切国内源并优先使用 Release 离线镜像包。' : '直接从 GitHub 与官方源拉取，使用海外网络档位。' }}
          </p>
        </fieldset>

        <fieldset>
          <legend><span>03</span>本机防火墙 <small>可选</small></legend>
          <label class="checkbox-label">
            <input v-model="openPanelPort" type="checkbox" />
            自动开放面板本机防火墙端口（9527/TCP）
          </label>
          <label class="checkbox-label">
            <input v-model="openDstPorts" type="checkbox" />
            自动开放 DST 默认 UDP 端口（主世界 + 洞穴）
          </label>
          <p class="hint">
            云平台安全组仍需在控制台手工放行。内存低于 8 GiB 且无 Swap 时，安装器会自动建共享 Swap（可用 <code>--no-swap</code> 关闭）。
          </p>
        </fieldset>
      </template>
    </div>

    <div class="config-result">
      <div class="result-top">
        <span class="eyebrow">{{ mode === 'nas' ? 'NAS Compose 与启动方案' : '你的安装命令' }}</span>
        <NexusReleaseBadge />
      </div>

      <template v-if="mode === 'nas'">
        <div class="output-tabs" role="tablist" aria-label="NAS 输出方式">
          <button
            type="button"
            role="tab"
            :aria-selected="nasOutputTab === 'custom'"
            :class="['output-tab', { active: nasOutputTab === 'custom' }]"
            @click="nasOutputTab = 'custom'"
          >
            定制 docker-compose.nas.yml
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="nasOutputTab === 'official'"
            :class="['output-tab', { active: nasOutputTab === 'official' }]"
            @click="nasOutputTab = 'official'"
          >
            校验下载官方模板
          </button>
        </div>

        <template v-if="nasOutputTab === 'custom'">
          <NexusCommandBlock
            v-if="!nasComposeResult.error"
            :command="nasComposeResult.yaml"
            :label="`${activePreset.name} · 保存为 docker-compose.nas.yml`"
          />
          <div v-if="!nasComposeResult.error" style="margin-top:12px">
            <NexusCommandBlock :command="nasComposeResult.start" label="准备目录并启动容器" />
          </div>
          <p class="hint">
            国内直连 GHCR 较慢时，可将 YAML 中 <code>image</code> 替换为国内镜像源；在群晖 Container Manager 等图形工具中可直接粘贴上方 Compose 内容创建项目。
          </p>
        </template>

        <template v-else>
          <NexusCommandBlock :command="nasDownloadCmd" label="下载 Release 资产、校验 SHA-256 并启动" />
          <p class="hint">
            先下载 <code>{{ panel.version }}</code> 官方 <code>docker-compose.nas.yml</code> 并执行 <code>sha256sum</code> 校验，通过后再建立 <code>./data</code> 并拉起容器。
          </p>
        </template>

        <div class="platform-notice">
          <strong>NAS 部署硬性要求：</strong>
          必须保留 <code>stop_grace_period: 30s</code> 确保停机时自动存盘；<code>/data</code> 必须挂载到 NAS 本地存储池（ext4 / btrfs / ZFS），禁止挂在 NFS / SMB 网络共享上。
        </div>

        <div class="requirements">
          <span class="eyebrow">环境要求 · NAS 单容器（embedded）</span>
          <p>{{ panel.requirements.nas }}</p>
          <div class="source-links-row">
            <a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/install-nas.md`" target="_blank" rel="noopener noreferrer">NAS 安装指南 ↗</a>
            <a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/MEMORY.md`" target="_blank" rel="noopener noreferrer">内存档位参考 ↗</a>
          </div>
        </div>
        <p class="source-note">
          基线来自 {{ panel.version }} ·
          <a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docker-compose.nas.yml`" target="_blank" rel="noopener noreferrer">查看官方 docker-compose.nas.yml ↗</a>
        </p>
      </template>

      <template v-else>
        <NexusCommandBlock :command="command" />
        <p class="hint">在目标 Linux 服务器上执行。命令会先通过 SHA-256 校验脚本完整性，再自动检查环境并安装面板。</p>

        <details class="preflight-details">
          <summary>先做只读环境体检（--check），再决定是否安装</summary>
          <NexusCommandBlock :command="checkCommand" label="下载脚本后仅运行 --check" />
          <p class="hint">体检不会改动系统；前置 <code>curl</code> 会在当前目录保存 <code>install-{{ panel.version }}.sh</code>。</p>
        </details>

        <div class="requirements">
          <span class="eyebrow">服务器要求 · {{ mode === 'docker' ? 'Docker' : 'Native' }}</span>
          <p>{{ panel.requirements[mode] }}</p>
          <a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/MEMORY.md`" target="_blank" rel="noopener noreferrer">查看内存档位与 Mod 数量建议 →</a>
        </div>
        <p class="source-note">
          参数提取自 {{ panel.version }} 安装器 ·
          <a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/scripts/install.linux.sh`" target="_blank" rel="noopener noreferrer">查看 install.linux.sh 源码 ↗</a>
        </p>
      </template>
    </div>
  </section>
</template>
