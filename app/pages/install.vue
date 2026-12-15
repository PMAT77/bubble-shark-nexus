<script setup lang="ts">
const panel = usePanel()
const installMode = useInstallMode()

usePageSeo(
  'BubbleSharkPanel 安装中心 - Windows / NAS / Docker / Native 四端指南',
  `选择部署形态（Windows 桌面端、NAS 单容器、Linux Docker 或 Native systemd）与网络环境，获取与 Panel ${panel.version} 同步的安装包与命令，完成首次登录、开放端口与第一个世界启动。`
)

const credTab = ref<'windows' | 'linux' | 'nas'>('windows')

watch(
  installMode,
  (mode) => {
    if (mode === 'windows') credTab.value = 'windows'
    else if (mode === 'nas') credTab.value = 'nas'
    else credTab.value = 'linux'
  },
  { immediate: true }
)

const { data: guide } = await useAsyncData('install-start', () => queryCollection('install').path('/install/start').first())
const passwordCommand = `sudo sed -n 's/^ADMIN_PASSWORD=//p' ${panel.installDir}/panel.env`
const nasCredCommand = 'cat <挂载的数据目录>/panel/admin-credentials.txt'
const doctorCommand = 'sudo bsp doctor'

const requirementCards = [
  { id: 'windows', title: 'Windows 桌面端', badge: 'x64 个人电脑', text: panel.requirements.windows },
  { id: 'nas', title: 'NAS 单容器（embedded）', badge: 'x86_64 NAS', text: panel.requirements.nas },
  { id: 'docker', title: 'Linux Docker', badge: 'Debian / Ubuntu', text: panel.requirements.docker },
  { id: 'native', title: 'Linux Native systemd', badge: '裸机 systemd', text: panel.requirements.native }
]
</script>

<template>
  <div class="wrap">
    <header class="page-heading">
      <p class="eyebrow">从这里开始 / INSTALLATION CENTER</p>
      <h1>下一站，你的服务器。</h1>
      <p>选好部署形态（Windows 桌面端、NAS 单容器、Linux Docker 或 Native systemd）与网络线路，跟着四步完成第一次开服。</p>
    </header>

    <NexusInstallConfigurator :sync-query="true" />

    <section class="requirements-grid" aria-label="四端系统要求">
      <article v-for="item in requirementCards" :key="item.id" class="req-card">
        <div class="req-card-head">
          <h3>{{ item.title }}</h3>
          <span class="faq-category">{{ item.badge }}</span>
        </div>
        <p>{{ item.text }}</p>
      </article>
    </section>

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
            Linux 与 NAS 部署完成后访问 <code>http://&lt;设备 IP&gt;:9527</code>，默认管理员用户名为 <code>{{ panel.adminUsername }}</code>；Windows 桌面端首次启动后自动进入初始化向导，默认仅监听本机回环地址。
          </p>

          <div class="credential-switch" role="tablist" aria-label="凭据获取方式切换">
            <button
              type="button"
              role="tab"
              :aria-selected="credTab === 'windows'"
              :class="{ active: credTab === 'windows' }"
              @click="credTab = 'windows'"
            >
              Windows 桌面端
            </button>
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

          <template v-if="credTab === 'windows'">
            <p>
              Windows 桌面端免账号直接管理本机工作区；若在「桌面设置 → 局域网共享与访问控制」开启允许局域网设备访问管理页面，首次开启时会引导设置管理员强密码并固定端口（默认 <code>8888</code>）。
            </p>
            <p class="hint">
              查看详细指引：
              <NuxtLink to="/faq#windows-desktop" class="text-link text-link--inline">
                Windows 桌面端安装与联机 FAQ →
              </NuxtLink>
            </p>
          </template>

          <template v-else-if="credTab === 'linux'">
            <p>如果安装摘要已经滚走，可在服务器终端从 <code>panel.env</code> 读取初始密码：</p>
            <NexusCommandBlock :command="passwordCommand" label="只在自己的服务器上读取凭据" />
            <p class="hint">首次登录强制改密（8 至 64 位，含大小写字母、数字与特殊字符），改密完成后自动清理磁盘凭据文件。</p>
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
            遇到 SteamCMD 建连超时、<code>HOST_MEMORY_PRESSURE</code> 或房间搜不到等问题，可继续前往 <NuxtLink to="/faq" class="text-link text-link--inline">FAQ 故障排查中心 →</NuxtLink>
          </p>
        </section>
      </div>
    </div>

    <NexusSupportChannels />
  </div>
</template>
