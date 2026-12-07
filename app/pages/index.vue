<script setup lang="ts">
import { Archive, ArrowRight, ArrowUpRight, Boxes, Globe, LifeBuoy, Network, Users } from '@lucide/vue'
import SpotlightCard from '~/components/vue-bits/SpotlightCard.vue'

const panel = usePanel()

usePageSeo(
  'BubbleSharkPanel - 饥荒联机版 DST 开服、多世界与 NAS 运维面板',
  '面向《饥荒联机版》的开源自托管服务器运维面板 v1.1.0。支持 Docker、NAS 单容器（飞牛/群晖/绿联/极空间/Unraid）与 Native systemd 三模式部署。'
)

const steps = [
  { title: '选择服务器或 NAS', desc: '准备 Debian / Ubuntu 云主机，或飞牛、群晖等 x86_64 家庭 NAS。' },
  { title: '执行安装或 Compose', desc: '用带 SHA-256 校验的一键安装器，或生成专属 docker-compose.nas.yml。' },
  { title: '创建实例与多世界', desc: '填入集群令牌，调配主世界、多洞穴入口配对与工坊 Mod。' },
  { title: '一键就绪，和朋友出发', desc: '实时日志与 9 项环境自检护航，改世界和升级前自动安全备份。' }
]

const features = [
  {
    icon: Globe,
    title: '多世界与手绘交互地形图',
    text: '支持单实例多地上 / 多洞穴管理；可缩放地形图精准校准 DST 俯视坐标，双地图点选配对跨世界入口。'
  },
  {
    icon: Boxes,
    title: 'Steam CDN 直连与本地 ZIP 导入',
    text: '内置分块下载器并共享本机 Mod 块缓存，支持断点续传、代理回退及离线 ZIP 导入。'
  },
  {
    icon: Network,
    title: '为国内网络与家庭 NAS 打磨',
    text: '提供国内 apt 源、GitHub 加速代理、Release 离线镜像包回退，以及免 docker.sock 的 NAS 单容器模式。'
  },
  {
    icon: Archive,
    title: '热备份与面板数据库快照',
    text: '改图、回档、重置与导入前自动留备份；面板自身 SQLite 数据库支持独立快照、下载与一键恢复。'
  },
  {
    icon: Users,
    title: '53 项细粒度权限与操作审计',
    text: '支持按角色、实例隔离授权协管朋友，记录全部写操作与越权尝试日志。'
  },
  {
    icon: LifeBuoy,
    title: '实时监控、9 项自检与 bsp doctor',
    text: '总览主机与分片内存峰值，提供 9 项运行环境与上游链路自检，告别盲人摸象式排错。'
  }
]
</script>

<template>
  <div class="container">
    <section class="hero">
      <div class="hero-copy">
        <div class="hero-kicker">
          <span class="status-dot" aria-hidden="true" />
          <span>BUBBLESHARKPANEL · {{ panel.version }} {{ panel.channel.toUpperCase() }}</span>
        </div>
        <h1>让饥荒开服，<br />像点一下<br class="mobile-break" /><em>那么简单。</em></h1>
        <p class="hero-description">
          你的世界，你来掌舵。从多实例、多世界地形图、Steam CDN Mod 下载到热备份与环境自检，支持 Linux Docker、NAS 单容器与 Native systemd 三种自托管方式。
        </p>
        <div class="hero-actions">
          <NuxtLink class="button button-primary" to="/install">
            开始安装
            <ArrowRight :size="17" aria-hidden="true" />
          </NuxtLink>
          <a class="button button-secondary" :href="panel.demoUrl" target="_blank" rel="noopener noreferrer">
            在线体验
            <ArrowUpRight :size="16" aria-hidden="true" />
          </a>
          <NuxtLink class="button button-ghost" to="/changelog">
            查看更新日志
          </NuxtLink>
        </div>
        <div class="hero-meta">
          <NexusReleaseBadge />
          <span class="hero-platforms">MIT 永久开源 · Debian / Ubuntu · 飞牛 / 群晖 / 绿联 / 极空间 / Unraid</span>
        </div>
      </div>

      <NexusSonarShowcase />
    </section>

    <section class="metrics-ribbon" aria-label="核心规格摘要">
      <div class="metric-cell">
        <span class="metric-value">3 种部署<small>EMBEDDED+</small></span>
        <span class="metric-label">Docker · NAS 单容器 · Native</span>
      </div>
      <div class="metric-cell">
        <span class="metric-value">53 项权限<small>RBAC</small></span>
        <span class="metric-label">细粒度角色与实例级审计</span>
      </div>
      <div class="metric-cell">
        <span class="metric-value">9 项自检<small>DOCTOR</small></span>
        <span class="metric-label">环境、端口与上游链路排查</span>
      </div>
      <div class="metric-cell">
        <span class="metric-value">{{ panel.version }}<small>{{ panel.channel.toUpperCase() }}</small></span>
        <span class="metric-label">1.x 向前兼容 · MIT 开源</span>
      </div>
    </section>

    <section class="section" aria-labelledby="showcase-title">
      <div class="section-heading">
        <div>
          <p class="eyebrow">眼见为实的管理台 / PRODUCT TOUR</p>
          <h2 id="showcase-title">把开服的复杂细节，收进清晰视窗。</h2>
        </div>
        <p class="heading-note">切换下方视图，了解面板实景、多世界入口配对、Mod 下载与 9 项链路自检。</p>
      </div>
      <NexusProductShowcase />
    </section>

    <section class="section section-bordered" aria-labelledby="steps-title">
      <div class="section-heading">
        <div>
          <p class="eyebrow">从一台主机，到一个新世界</p>
          <h2 id="steps-title">四步，和朋友一起出发。</h2>
        </div>
        <NuxtLink to="/install" class="text-link">
          打开交互式安装中心
          <ArrowRight :size="16" aria-hidden="true" />
        </NuxtLink>
      </div>
      <ol class="launch-steps">
        <li v-for="(step, index) in steps" :key="step.title">
          <span class="tabular-nums">{{ String(index + 1).padStart(2, '0') }}</span>
          <strong>{{ step.title }}</strong>
          <p>{{ step.desc }}</p>
        </li>
      </ol>
    </section>

    <section class="section section-bordered" aria-labelledby="features-title">
      <div class="section-heading">
        <div>
          <p class="eyebrow">少一点折腾，多一点冒险</p>
          <h2 id="features-title">为 DST 长期运行而设计。</h2>
        </div>
        <p class="heading-note">从第一次启动、多世界扩展到长期稳定更新。</p>
      </div>
      <div class="features-grid">
        <SpotlightCard
          v-for="feature in features"
          :key="feature.title"
          class-name="feature-card"
          spotlight-color="var(--color-spotlight)"
        >
          <div class="feature-icon-wrap" aria-hidden="true">
            <component :is="feature.icon" :size="22" />
          </div>
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.text }}</p>
        </SpotlightCard>
      </div>
    </section>

    <section class="section section-bordered" aria-labelledby="mode-title">
      <div class="section-heading">
        <div>
          <p class="eyebrow">三条稳妥的上船路径</p>
          <h2 id="mode-title">Docker、NAS 单容器与 Native，各得其所。</h2>
        </div>
        <NuxtLink to="/faq#docker-or-native" class="text-link">
          详细对比选型指南
          <ArrowRight :size="16" aria-hidden="true" />
        </NuxtLink>
      </div>

      <div class="mode-grid">
        <article class="mode-card is-featured">
          <span class="mode-pill accent">云服务器默认推荐</span>
          <h3>Docker 模式</h3>
          <p>面板与每个游戏分片独立容器运行，通过 Docker Compose 与统一镜像隔离环境。</p>
          <ul class="mode-specs">
            <li>支持一键国内源与 Release 离线镜像包回退</li>
            <li>支持小内存自动配置 Swap 与共享内存池</li>
            <li>支持面板内一键检查并原地升级版本</li>
          </ul>
          <NuxtLink class="text-link" :to="{ path: '/install', query: { mode: 'docker' } }">
            生成 Docker 安装命令
            <ArrowRight :size="15" aria-hidden="true" />
          </NuxtLink>
        </article>

        <article class="mode-card">
          <span class="mode-pill amber">{{ panel.version }} 新增 · 家庭 NAS</span>
          <h3>NAS 单容器（embedded）</h3>
          <p>单容器内直接托管面板、SteamCMD 与游戏进程，无需挂载宿主机 <code>docker.sock</code>。</p>
          <ul class="mode-specs">
            <li>适配飞牛、群晖、绿联、极空间与 Unraid</li>
            <li>支持 PUID/PGID 降权与随面板错峰自启</li>
            <li>初始强密码写入 0600 凭证文件，不打日志</li>
          </ul>
          <NuxtLink class="text-link" :to="{ path: '/install', query: { mode: 'nas' } }">
            配置 NAS 平台预设
            <ArrowRight :size="15" aria-hidden="true" />
          </NuxtLink>
        </article>

        <article class="mode-card">
          <span class="mode-pill muted">无需 Docker 守护进程</span>
          <h3>Native systemd</h3>
          <p>面板为系统级 systemd 服务，游戏分片以独立 <code>bsp</code> 用户级服务轻量托管。</p>
          <ul class="mode-specs">
            <li>直接运行于 Debian 12 / Ubuntu 22.04+ 裸机</li>
            <li>自动补齐 DST 32 位运行库与 SteamCMD 环境</li>
            <li>面板内支持 root 后台升级组件与快速回滚</li>
          </ul>
          <NuxtLink class="text-link" :to="{ path: '/install', query: { mode: 'native' } }">
            生成 Native 安装命令
            <ArrowRight :size="15" aria-hidden="true" />
          </NuxtLink>
        </article>
      </div>
    </section>

    <section class="migration-callout">
      <div class="migration-icon" aria-hidden="true">
        <Archive :size="24" />
      </div>
      <div>
        <h3>已经有自己的饥荒世界？</h3>
        <p>上传含 <code>cluster.ini</code> 的存档包即可自动识别多世界与端口，并支持带 Mod 文件的完整离线迁移包。</p>
      </div>
      <div class="migration-actions">
        <NuxtLink class="text-link" to="/faq#import-save">查看迁入步骤 →</NuxtLink>
        <a
          class="text-link"
          :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/docs/migrate-from-other-panel.md`"
          target="_blank"
          rel="noopener noreferrer"
        >
          迁移文档
          <ArrowUpRight :size="15" aria-hidden="true" />
        </a>
      </div>
    </section>

    <NexusSupportChannels />
  </div>
</template>
