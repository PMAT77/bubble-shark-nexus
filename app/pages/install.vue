<script setup lang="ts">
const panel = usePanel()

usePageSeo(
  'BubbleSharkPanel 安装中心 - Docker / NAS 单容器 / Native 开服指南',
  '选择服务器部署方式、NAS 平台预设与网络环境，生成与 Panel v1.1.0 同步的安装命令或 docker-compose.nas.yml，完成首次登录、开放端口与第一个 DST 多世界启动。'
)

const activeMode = ref<'docker' | 'nas' | 'native'>('docker')
const credTab = ref<'linux' | 'nas'>('linux')

watch(activeMode, (mode) => {
  credTab.value = mode === 'nas' ? 'nas' : 'linux'
})

const { data: guide } = await useAsyncData('install-start', () => queryCollection('install').path('/install/start').first())
const passwordCommand = `sudo sed -n 's/^ADMIN_PASSWORD=//p' ${panel.installDir}/panel.env`
const nasCredCommand = 'cat <挂载的数据目录>/panel/admin-credentials.txt'
const doctorCommand = 'sudo bsp doctor'
</script>

<template>
  <div class="container">
    <header class="page-heading">
      <p class="eyebrow">从这里开始 / INSTALLATION CENTER</p>
      <h1>下一站，你的服务器。</h1>
      <p>选好部署模式（Linux Docker、NAS 单容器或 Native systemd）与网络环境，跟着四步完成第一次开服。</p>
    </header>

    <NexusInstallConfigurator v-model:mode="activeMode" />

    <div class="install-guide">
      <aside class="guide-nav" aria-label="安装后续步骤">
        <p class="eyebrow">安装之后</p>
        <a href="#first-login">01 首次登录</a>
        <a href="#ports">02 开放端口</a>
        <a href="#first-world">03 创建世界</a>
        <a href="#doctor">04 自检与排错</a>
        <NuxtLink to="/faq">遇到问题？查看 FAQ →</NuxtLink>
      </aside>

      <div>
        <section id="first-login" class="guide-section">
          <span class="step-label">01 / FIRST LOGIN</span>
          <h2>找到面板，完成首次登录。</h2>
          <p>
            安装完成后通过浏览器访问 <code>http://&lt;服务器或NAS IP&gt;:9527</code>，默认管理员用户名为 <code>{{ panel.adminUsername }}</code>。首次登录后按提示修改为强密码。
          </p>

          <div class="credential-switch" role="tablist" aria-label="凭据获取方式切换">
            <button
              type="button"
              role="tab"
              :aria-selected="credTab === 'linux'"
              :class="{ active: credTab === 'linux' }"
              @click="credTab = 'linux'"
            >
              Linux（Docker / Native）
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="credTab === 'nas'"
              :class="{ active: credTab === 'nas' }"
              @click="credTab = 'nas'"
            >
              NAS 单容器（embedded）
            </button>
          </div>

          <template v-if="credTab === 'linux'">
            <p>如果安装摘要已经滚走，可在服务器终端从 <code>panel.env</code> 读取初始密码：</p>
            <NexusCommandBlock :command="passwordCommand" label="只在自己的服务器上读取凭据" />
            <p class="hint">首次登录强制改密（8–64 位，含大小写字母、数字与特殊字符），改密完成后自动清理磁盘凭据文件。</p>
          </template>

          <template v-else>
            <p>
              NAS 单容器模式下，密码<strong>不会</strong>打印到容器日志（<code>docker logs</code>），而是以 <code>0600</code> 权限写入数据目录文件。可在 NAS 文件管理或 SSH 查看：
            </p>
            <NexusCommandBlock :command="nasCredCommand" label="查看 NAS 首次生成的强密码（改密后自动删除）" />
            <p class="hint">如你在 <code>docker-compose.nas.yml</code> 中显式填写了 <code>ADMIN_PASSWORD</code>，则直接使用该密码登录。</p>
          </template>
        </section>

        <section id="ports" class="guide-section">
          <span class="step-label">02 / NETWORK &amp; PORTS</span>
          <h2>让你的世界可以被找到。</h2>
          <p>
            云平台安全组与设备本机防火墙都需要放行对应端口。面板 Web 端口建议仅对常用 IP 放行或走反向代理；游戏端口均为 UDP。
          </p>
          <NexusPortTable />
          <p class="hint">
            服务器位于 NAT 转发或 NAS <code>bridge</code> 模式后面时，需要保证<strong>外部端口与内部端口一致</strong>（如 <code>10999-11004:10999-11004/udp</code>），并在「世界设置 → 网络」核对多世界额外分片的端口号。
          </p>
        </section>

        <section id="first-world" class="guide-section">
          <span class="step-label">03 / YOUR FIRST WORLD</span>
          <h2>直到第一个世界已就绪。</h2>
          <ContentRenderer v-if="guide" :value="guide" class="prose" />
          <p v-else>打开面板的「实例管理」，创建实例并安装 DST，填写集群令牌，配置世界与 Mod 后启动。</p>
          <div class="ready-note">
            <span class="status-dot" aria-hidden="true" />
            <span>看到「世界已就绪」后，就可以打开饥荒客户端搜索并进入你的世界。</span>
          </div>
        </section>

        <section id="doctor" class="guide-section">
          <span class="step-label">04 / DIAGNOSTICS</span>
          <h2>随时给服务器做一次体检。</h2>
          <p>
            面板内置 9 项运行环境与上游链路自检（可在「系统设置」查看 SteamCMD、Mod 市场、磁盘文件系统与内存余量状态）。Linux Docker 与 Native 模式还提供了宿主机命令行工具：
          </p>
          <NexusCommandBlock :command="doctorCommand" label="Linux Docker / Native 栈诊断（不操作游戏存档）" />
          <p class="hint">
            遇到 SteamCMD 建连超时、<code>HOST_MEMORY_PRESSURE</code> 或房间搜不到等问题，可继续前往 <NuxtLink to="/faq" class="text-link">FAQ 故障排查中心 →</NuxtLink>
          </p>
        </section>
      </div>
    </div>

    <NexusSupportChannels />
  </div>
</template>
