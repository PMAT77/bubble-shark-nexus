<script setup lang="ts">
import { RotateCcw } from '@lucide/vue'
import type { DeployMode } from '~/composables/useDownloadRoute'
import {
  buildInstallCommand,
  buildNasDownloadCommand,
  buildWindowsDownloadUrls,
  buildWindowsVerifyCommand
} from '~~/shared/utils/install-command'
import {
  buildNasCompose,
  buildNasStartCommand,
  getNasPlatform,
  NAS_PLATFORMS,
  type NasPlatformId
} from '~~/shared/utils/nas-compose'

const props = withDefaults(
  defineProps<{
    syncQuery?: boolean
  }>(),
  {
    syncQuery: false
  }
)

const panel = usePanel()
const route = useRoute()
const router = useRouter()
const network = useDownloadRoute()
const mode = useInstallMode()
const { scheduleScrollTriggerRefresh } = useSmoothAnchor()

const rootRef = ref<HTMLElement | null>(null)
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  if (!import.meta.client || !rootRef.value || typeof ResizeObserver === 'undefined') return
  resizeObserver = new ResizeObserver(() => {
    scheduleScrollTriggerRefresh()
  })
  resizeObserver.observe(rootRef.value)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})

// Windows 下载链接与校验命令
const windowsUrls = computed(() => buildWindowsDownloadUrls(panel, network.value))
const windowsVerifyCmd = computed(() => buildWindowsVerifyCommand(panel))

// NAS 单容器状态
const nasPlatform = ref<NasPlatformId>('fnos')
const nasNetworkMode = ref<'host' | 'bridge'>('host')
const nasOutputTab = ref<'custom' | 'official'>('custom')
const nasPuid = ref('1000')
const nasPgid = ref('1001')
const nasDataPath = ref('/vol1/1000/docker/bubbleshark')

// Linux Docker 与 Native 各自选项状态
const dockerOpenPanelPort = ref(false)
const dockerOpenDstPorts = ref(false)
const dockerCheckOnly = ref(false)

const nativeOpenPanelPort = ref(false)
const nativeOpenDstPorts = ref(false)
const nativeCheckOnly = ref(false)

function isDeployMode(value: unknown): value is DeployMode {
  return value === 'windows' || value === 'nas' || value === 'docker' || value === 'native'
}

watch(
  () => route.query.mode,
  (qMode) => {
    if (props.syncQuery && isDeployMode(qMode) && qMode !== mode.value) {
      mode.value = qMode
    }
  },
  { immediate: true }
)

function selectMode(next: DeployMode) {
  mode.value = next
  if (props.syncQuery && route.query.mode !== next) {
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

const dockerCommand = computed(() => buildInstallCommand(panel, {
  mode: 'docker',
  network: network.value,
  openPanelPort: dockerOpenPanelPort.value,
  openDstPorts: dockerOpenDstPorts.value,
  checkOnly: dockerCheckOnly.value
}))

const nativeCommand = computed(() => buildInstallCommand(panel, {
  mode: 'native',
  network: network.value,
  openPanelPort: nativeOpenPanelPort.value,
  openDstPorts: nativeOpenDstPorts.value,
  checkOnly: nativeCheckOnly.value
}))

const dockerInstallerShaUrl = computed(
  () => `${panel.repositoryUrl}/releases/download/${panel.version}/install-${panel.version}.sh.sha256`
)

const tabs: Array<{ id: DeployMode; label: string }> = [
  { id: 'windows', label: 'Windows 桌面端' },
  { id: 'nas', label: 'NAS 单容器' },
  { id: 'docker', label: 'Linux Docker' },
  { id: 'native', label: 'Linux Native systemd' }
]
</script>

<template>
  <div ref="rootRef">
    <div class="section-top">
      <h2>按你的设备直接获取</h2>
      <div class="route-switch-inline" role="group" aria-label="安装网络环境">
        <button
          type="button"
          :class="['route-switch-btn', { 'is-active': network === 'cn' }]"
          :aria-pressed="network === 'cn'"
          @click="network = 'cn'"
        >
          国内加速网络
        </button>
        <button
          type="button"
          :class="['route-switch-btn', { 'is-active': network === 'global' }]"
          :aria-pressed="network === 'global'"
          @click="network = 'global'"
        >
          海外 / GitHub 直连
        </button>
      </div>
    </div>

    <div class="install-shell">
      <div class="install-tabs" role="tablist" aria-label="选择运行形态">
        <button
          v-for="tab in tabs"
          :id="`tab-btn-${tab.id}`"
          :key="tab.id"
          class="install-tab"
          type="button"
          role="tab"
          :aria-selected="mode === tab.id"
          :aria-controls="`panel-${tab.id}`"
          @click="selectMode(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Tab 1: Windows 桌面端 -->
      <div
        id="panel-windows"
        class="install-panel"
        role="tabpanel"
        aria-labelledby="tab-btn-windows"
        :hidden="mode !== 'windows'"
      >
        <p class="install-panel-lead">
          Windows 10 / 11（64 位 x64）单机安装包与便携版，内置 64 位 DST 专用服务器、SteamCMD 与系统托盘护航，并可同窗切换管理远程 NAS 或 Linux 面板。
        </p>
        <div class="install-split">
          <div class="download-options">
            <div class="btn-action-row">
              <a class="btn-primary" :href="windowsUrls.setupUrl">
                下载安装版 {{ panel.version }} (.exe)
              </a>
              <a class="btn-secondary" :href="windowsUrls.portableUrl">
                下载便携版 (.zip)
              </a>
            </div>
            <ul class="install-facts">
              <li>系统要求：{{ panel.requirements.windows }}</li>
              <li>安装版支持面板内自动更新；便携版将配置与存档存于同级 <code>portable-data</code> 目录。</li>
              <li>
                校验摘要：
                <a :href="windowsUrls.checksumsUrl" target="_blank" rel="noopener noreferrer">
                  获取 SHA256SUMS-windows.txt ↗
                </a>
                （SmartScreen 提示时核对一致后点击「仍要运行」）。
              </li>
            </ul>
          </div>

          <NexusCommandBlock
            :command="windowsVerifyCmd"
            label="PowerShell 本地 SHA-256 核验"
          />
        </div>
      </div>

      <!-- Tab 2: NAS 单容器 -->
      <div
        id="panel-nas"
        class="install-panel"
        role="tabpanel"
        aria-labelledby="tab-btn-nas"
        :hidden="mode !== 'nas'"
      >
        <p class="install-panel-lead">
          x86_64 家庭 NAS 单容器模式（embedded），单容器托管面板、SteamCMD 与游戏进程，无需挂载宿主机 <code>docker.sock</code>，停机自动发送 <code>c_shutdown(true)</code> 存盘。
        </p>

        <div class="platform-chips" role="group" aria-label="选择 NAS 平台">
          <button
            v-for="item in NAS_PLATFORMS"
            :key="item.id"
            type="button"
            :class="['chip-btn', { 'is-active': nasPlatform === item.id }]"
            :aria-pressed="nasPlatform === item.id"
            @click="applyNasPlatform(item.id)"
          >
            {{ item.name }}
          </button>
        </div>

        <div class="option-toggles">
          <label class="toggle-label">
            <input v-model="nasNetworkMode" type="radio" name="nas-net" value="host" />
            <span>Host 网络模式（推荐，免逐条映射 UDP 端口）</span>
          </label>
          <label class="toggle-label">
            <input v-model="nasNetworkMode" type="radio" name="nas-net" value="bridge" />
            <span>Bridge 端口映射（极空间等图形环境）</span>
          </label>
        </div>

        <div class="install-split">
          <div>
            <NexusCommandBlock
              v-if="!nasComposeResult.error"
              :command="nasComposeResult.start"
              label="启动命令"
            />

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

            <div class="nas-meta-actions">
              <span>{{ activePreset.hint }}</span>
              <button
                type="button"
                class="text-link text-link--inline"
                @click="applyNasPlatform(nasPlatform)"
              >
                <RotateCcw :size="13" aria-hidden="true" />
                恢复{{ activePreset.shortName }}默认预设
              </button>
            </div>

            <p v-if="nasComposeResult.error" class="field-error" role="alert">
              请修正输入：PUID / PGID 须为纯数字，挂载路径不能包含空格、引号、冒号或控制字符。
            </p>

            <ul class="install-facts">
              <li>首次管理员强密码以 <code>0600</code> 权限写入挂载目录下 <code>panel/admin-credentials.txt</code>，不会打印在容器日志中。</li>
              <li>
                详细参考：
                <a :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/install-nas.md`" target="_blank" rel="noopener noreferrer">
                  NAS 单容器部署指南 ↗
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div class="nas-output-switch" role="tablist" aria-label="NAS 配置输出方式">
              <button
                type="button"
                role="tab"
                :aria-selected="nasOutputTab === 'custom'"
                :class="['route-switch-btn', { 'is-active': nasOutputTab === 'custom' }]"
                @click="nasOutputTab = 'custom'"
              >
                定制 docker-compose.nas.yml
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="nasOutputTab === 'official'"
                :class="['route-switch-btn', { 'is-active': nasOutputTab === 'official' }]"
                @click="nasOutputTab = 'official'"
              >
                校验下载官方模板
              </button>
            </div>

            <NexusCommandBlock
              v-if="nasOutputTab === 'custom' && !nasComposeResult.error"
              :command="nasComposeResult.yaml"
              :label="`docker-compose.nas.yml · ${activePreset.name}`"
            />
            <NexusCommandBlock
              v-else-if="nasOutputTab === 'official'"
              :command="nasDownloadCmd"
              label="下载 Release 资产、校验 SHA-256 并启动"
            />

            <div class="nas-notice-box">
              <strong>NAS 部署硬性要求：</strong>
              必须保留 <code>stop_grace_period: 30s</code> 确保停机存盘；<code>/data</code> 必须挂载在本地存储池（ext4 / btrfs / ZFS），禁止挂在 NFS / SMB 共享。
            </div>
          </div>
        </div>
      </div>

      <!-- Tab 3: Linux Docker -->
      <div
        id="panel-docker"
        class="install-panel"
        role="tabpanel"
        aria-labelledby="tab-btn-docker"
        :hidden="mode !== 'docker'"
      >
        <p class="install-panel-lead">
          面向 Debian 12 与 Ubuntu 22.04 / 24.04（x86_64）Linux 服务器，面板与各游戏分片以独立容器运行，自动配置小内存 Swap 并支持离线镜像包回退。
        </p>

        <div class="option-toggles">
          <label class="toggle-label">
            <input v-model="dockerOpenPanelPort" type="checkbox" :disabled="dockerCheckOnly" />
            <span>安装时开放本机面板端口（9527/TCP）</span>
          </label>
          <label class="toggle-label">
            <input v-model="dockerOpenDstPorts" type="checkbox" :disabled="dockerCheckOnly" />
            <span>安装时开放默认 DST UDP 游戏端口</span>
          </label>
          <label class="toggle-label">
            <input v-model="dockerCheckOnly" type="checkbox" />
            <span>仅执行只读环境体检（--check，不改动系统）</span>
          </label>
        </div>

        <NexusCommandBlock
          :command="dockerCommand"
          :label="`Linux Docker 安装命令（${panel.version}）`"
        />

        <ul class="install-facts">
          <li>系统要求：{{ panel.requirements.docker }}</li>
          <li>
            获取官方独立脚本校验：
            <a :href="dockerInstallerShaUrl" target="_blank" rel="noopener noreferrer">
              install-{{ panel.version }}.sh.sha256 ↗
            </a>
          </li>
        </ul>
      </div>

      <!-- Tab 4: Linux Native systemd -->
      <div
        id="panel-native"
        class="install-panel"
        role="tabpanel"
        aria-labelledby="tab-btn-native"
        :hidden="mode !== 'native'"
      >
        <p class="install-panel-lead">
          无 Docker 守护进程部署形态：面板以系统级 systemd 服务运行，游戏分片以非特权 <code>bsp</code> 用户级 systemd 与 cgroup 轻量化托管。
        </p>

        <div class="option-toggles">
          <label class="toggle-label">
            <input v-model="nativeOpenPanelPort" type="checkbox" :disabled="nativeCheckOnly" />
            <span>安装时开放本机面板端口（9527/TCP）</span>
          </label>
          <label class="toggle-label">
            <input v-model="nativeOpenDstPorts" type="checkbox" :disabled="nativeCheckOnly" />
            <span>安装时开放默认 DST UDP 游戏端口</span>
          </label>
          <label class="toggle-label">
            <input v-model="nativeCheckOnly" type="checkbox" />
            <span>仅执行只读环境体检（--check）</span>
          </label>
        </div>

        <NexusCommandBlock
          :command="nativeCommand"
          :label="`Linux Native systemd 安装命令（${panel.version}）`"
        />

        <ul class="install-facts">
          <li>系统要求：{{ panel.requirements.native }}</li>
          <li>
            安装完成访问 9527 端口，终端查初始密码：
            <code>sudo sed -n 's/^ADMIN_PASSWORD=//p' {{ panel.installDir }}/panel.env</code>
          </li>
          <li>
            随时对运行环境与上游链路执行 9 项排查：
            <code>sudo bsp doctor</code>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
