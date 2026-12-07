<script setup lang="ts">
import { Activity, ArrowUpRight, Boxes, CheckCircle2, Layers, Map as MapIcon } from '@lucide/vue'

type ShowcaseTab = 'overview' | 'worlds' | 'mods' | 'ops'

const panel = usePanel()
const activeTab = ref<ShowcaseTab>('overview')
const previewFailed = ref(false)
const selectedRoute = ref<'caves' | 'ruins'>('caves')

const tabs = [
  { id: 'overview' as const, label: '面板实景总览', icon: Layers },
  { id: 'worlds' as const, label: '多世界地形图与入口', icon: MapIcon },
  { id: 'mods' as const, label: 'Mod 直连与本地导入', icon: Boxes },
  { id: 'ops' as const, label: '控制台与 9 项自检', icon: Activity }
]

const routesInfo = {
  caves: {
    name: '主世界 入口 #1 ↔ 洞穴一号',
    seed: '1729408312',
    season: '第 42 天 · 秋季',
    port: '10999 / 11000 UDP',
    status: '双向互通已校验'
  },
  ruins: {
    name: '主世界 入口 #2 ↔ 远古深渊区',
    seed: '1729408319',
    season: '第 42 天 · 远古区活跃',
    port: '10999 / 11002 UDP',
    status: '入口守卫已就绪'
  }
}
</script>

<template>
  <div class="showcase-shell">
    <div class="showcase-tabs" role="tablist" aria-label="BubbleSharkPanel 核心能力视图">
      <button
        v-for="tab in tabs"
        :id="`tab-${tab.id}`"
        :key="tab.id"
        type="button"
        role="tab"
        class="showcase-tab"
        :aria-selected="activeTab === tab.id"
        :aria-controls="`panel-${tab.id}`"
        @click="activeTab = tab.id"
      >
        <component :is="tab.icon" :size="15" aria-hidden="true" />
        {{ tab.label }}
      </button>
    </div>

    <div v-show="activeTab === 'overview'" id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" class="showcase-body">
      <div class="showcase-copy">
        <p class="eyebrow">01 / LIVE OVERVIEW</p>
        <h3>一个控制台，驾驭多台游戏实例。</h3>
        <p>
          告别零散的 SSH 脚本、tmux 会话与手改 INI 文件。从主机 CPU / 内存 / 磁盘监控到实例启停、SteamCMD 更新与多世界总览，全部收拢于清晰的 Web 工作台。
        </p>
        <ul class="showcase-points">
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>单机运行多个独立 DST 实例，支持复用同机已有游戏本体</span></li>
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>Docker、NAS 单容器（embedded）与 Native systemd 统一体验</span></li>
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>53 项细粒度 RBAC 权限与审计日志，适合和朋友共同管服</span></li>
        </ul>
        <a class="button button-secondary" :href="panel.demoUrl" target="_blank" rel="noopener noreferrer">
          打开只读在线预览
          <ArrowUpRight :size="16" aria-hidden="true" />
        </a>
      </div>

      <div class="showcase-frame">
        <div class="frame-chrome">
          <span class="frame-dots" aria-hidden="true"><span /><span /><span /></span>
          <span>BubbleSharkPanel {{ panel.version }} · 真实界面预览</span>
        </div>
        <div class="preview-image-wrap">
          <img
            v-if="!previewFailed"
            :src="panel.previewImage"
            alt="BubbleSharkPanel 官方管理界面预览，包含实例监控、世界配置与系统状态"
            loading="lazy"
            @error="previewFailed = true"
          />
          <div v-else class="preview-fallback">
            <strong>在线预览画廊</strong>
            <p>当前环境无法加载外部预览图，你可以直接点击左侧「打开只读在线预览」体验完整界面。</p>
          </div>
        </div>
      </div>
    </div>

    <div v-show="activeTab === 'worlds'" id="panel-worlds" role="tabpanel" aria-labelledby="tab-worlds" class="showcase-body">
      <div class="showcase-copy">
        <p class="eyebrow">02 / MULTI-WORLD &amp; MAP</p>
        <h3>多地上多洞穴，地形图与入口一眼看清。</h3>
        <p>
          v1.1.0 原生支持单实例多地上、多洞穴管理。手绘质感可缩放交互地形图校准 DST 俯视坐标系，搭配双地图点选与连线拓扑工作台，轻松配对与校验跨世界洞口。
        </p>
        <ul class="showcase-points">
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>自动读取每个世界的真实种子、游戏天数、季节与地标分布</span></li>
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>内置多世界入口守卫，高亮虫洞与跨世界双向路线状态</span></li>
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>修改配置、重置或回档前自动备份全部启用世界</span></li>
        </ul>
        <NuxtLink class="text-link" to="/changelog">查看地图与多世界完整演进 →</NuxtLink>
      </div>

      <div class="showcase-frame">
        <div class="frame-chrome">
          <span class="frame-dots" aria-hidden="true"><span /><span /><span /></span>
          <span>双世界入口配对视图（交互示意）</span>
        </div>
        <div class="schematic-stage">
          <div class="world-switcher">
            <button
              type="button"
              :class="['world-pill', { active: selectedRoute === 'caves' }]"
              @click="selectedRoute = 'caves'"
            >
              路线 A：主世界 ↔ 洞穴一号
            </button>
            <button
              type="button"
              :class="['world-pill', { active: selectedRoute === 'ruins' }]"
              @click="selectedRoute = 'ruins'"
            >
              路线 B：主世界 ↔ 远古深渊
            </button>
          </div>

          <div class="map-canvas">
            <svg viewBox="0 0 460 190" class="map-svg" role="img" aria-label="主世界与洞穴双地图入口配对拓扑示意图">
              <rect x="6" y="8" width="204" height="174" rx="12" fill="var(--color-surface-subtle)" stroke="var(--color-line)" />
              <rect x="250" y="8" width="204" height="174" rx="12" fill="var(--color-surface-subtle)" stroke="var(--color-line)" />
              <text x="20" y="29" font-size="11" font-weight="700" fill="var(--color-ink)">Master · 主世界</text>
              <text x="264" y="29" font-size="11" font-weight="700" fill="var(--color-ink)">
                {{ selectedRoute === 'caves' ? 'Caves · 洞穴一号' : 'Caves_2 · 远古深渊' }}
              </text>
              <!-- Stylized continent blobs -->
              <path d="M36 95 C42 62, 92 48, 128 65 C165 55, 185 90, 174 128 C162 158, 96 164, 62 145 C36 130, 32 115, 36 95 Z" fill="var(--color-emerald-soft)" stroke="var(--color-emerald)" stroke-width="1.5" />
              <path d="M278 86 C295 54, 345 50, 396 68 C425 84, 430 132, 398 152 C360 168, 300 160, 282 132 C272 115, 270 100, 278 86 Z" fill="var(--color-accent-soft)" stroke="var(--color-accent)" stroke-width="1.5" />

              <!-- Route connector -->
              <path
                v-if="selectedRoute === 'caves'"
                d="M112 95 C180 44, 275 44, 344 102"
                fill="none"
                stroke="var(--color-accent)"
                stroke-width="2.5"
                stroke-dasharray="5 4"
              />
              <path
                v-else
                d="M142 126 C200 162, 278 160, 372 116"
                fill="none"
                stroke="var(--color-amber)"
                stroke-width="2.5"
                stroke-dasharray="5 4"
              />

              <!-- Landmarks -->
              <circle cx="112" cy="95" r="7" :fill="selectedRoute === 'caves' ? 'var(--color-accent)' : 'var(--color-line-strong)'" />
              <circle cx="142" cy="126" r="7" :fill="selectedRoute === 'ruins' ? 'var(--color-amber)' : 'var(--color-line-strong)'" />
              <circle cx="344" cy="102" r="7" :fill="selectedRoute === 'caves' ? 'var(--color-accent)' : 'var(--color-line-strong)'" />
              <circle cx="372" cy="116" r="7" :fill="selectedRoute === 'ruins' ? 'var(--color-amber)' : 'var(--color-line-strong)'" />
              <text x="90" y="82" font-size="10" fill="var(--color-ink)">洞口 #1</text>
              <text x="122" y="145" font-size="10" fill="var(--color-ink)">入口 #2</text>
              <text x="322" y="88" font-size="10" fill="var(--color-ink)">落水洞 A</text>
              <text x="352" y="136" font-size="10" fill="var(--color-ink)">深渊门 B</text>
            </svg>
          </div>

          <div class="route-bar tabular-nums">
            <span>{{ routesInfo[selectedRoute].name }} · 种子 {{ routesInfo[selectedRoute].seed }}</span>
            <span class="route-badge">{{ routesInfo[selectedRoute].status }} · {{ routesInfo[selectedRoute].port }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-show="activeTab === 'mods'" id="panel-mods" role="tabpanel" aria-labelledby="tab-mods" class="showcase-body">
      <div class="showcase-copy">
        <p class="eyebrow">03 / WORKSHOP &amp; MODS</p>
        <h3>Steam CDN 分块直连，不用手动搬运文件。</h3>
        <p>
          告别卡在 <code>Waiting</code> 或四处找服务器 Mod 覆盖。面板内置 Steam CDN 分块下载器并共享本机块缓存，网络受限时支持代理与本地 ZIP 离线导入。
        </p>
        <ul class="showcase-points">
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>Mod 订阅与逐世界启用分离，保留配置与排序</span></li>
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>分块断点续传与校验，多实例复用本机块缓存免重复下载</span></li>
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>支持本地 ZIP 上传预览（1 小时有效）并自动识别工坊 ID</span></li>
        </ul>
        <NuxtLink class="text-link" to="/faq#mod-network">查看 Mod 网络与代理配置 →</NuxtLink>
      </div>

      <div class="showcase-frame">
        <div class="frame-chrome">
          <span class="frame-dots" aria-hidden="true"><span /><span /><span /></span>
          <span>Mod 调度队列与本机缓存（示意）</span>
        </div>
        <div class="schematic-stage">
          <div class="mod-grid">
            <div class="mod-item">
              <div class="mod-item-top">
                <span>Global Positions</span>
                <span class="mod-tag ok">已缓存启用</span>
              </div>
              <div class="mod-progress"><span style="width:100%" /></div>
              <span class="mod-meta">ID 378160973 · 命中共享块缓存</span>
            </div>
            <div class="mod-item">
              <div class="mod-item-top">
                <span>Show Me (Origin)</span>
                <span class="mod-tag">CDN 分块 76%</span>
              </div>
              <div class="mod-progress"><span style="width:76%" /></div>
              <span class="mod-meta">ID 666155465 · Steam CDN 直连校验</span>
            </div>
            <div class="mod-item">
              <div class="mod-item-top">
                <span>本地 ZIP 导入预览</span>
                <span class="mod-tag ok">modinfo.lua 已解析</span>
              </div>
              <div class="mod-progress"><span style="width:100%" /></div>
              <span class="mod-meta">离线包恢复 · 保留既有排序与设置</span>
            </div>
            <div class="mod-item">
              <div class="mod-item-top">
                <span>代理与离线回退</span>
                <span class="mod-tag">自动节点调度</span>
              </div>
              <div class="mod-progress"><span style="width:92%" /></div>
              <span class="mod-meta">无需修改系统 hosts · 独立互斥锁</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-show="activeTab === 'ops'" id="panel-ops" role="tabpanel" aria-labelledby="tab-ops" class="showcase-body">
      <div class="showcase-copy">
        <p class="eyebrow">04 / CONSOLE, BACKUP &amp; DOCTOR</p>
        <h3>实时日志、自动退路与 9 项链路自检。</h3>
        <p>
          无论是发送多世界维护公告、整房间回档、面板数据库快照恢复，还是排查国内网络连通性，每一项关键动作都有可预期的安全边界。
        </p>
        <ul class="showcase-points">
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>按世界筛选实时 SSE 日志，发送命令或整房间公告</span></li>
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>热备份、定时备份及面板 SQLite 快照一键下载与恢复</span></li>
          <li><CheckCircle2 :size="16" aria-hidden="true" /><span>内置 9 项运行环境自检 + 宿主机 <code>sudo bsp doctor</code></span></li>
        </ul>
        <NuxtLink class="text-link" to="/install#doctor">了解安装与运行自检 →</NuxtLink>
      </div>

      <div class="showcase-frame">
        <div class="frame-chrome">
          <span class="frame-dots" aria-hidden="true"><span /><span /><span /></span>
          <span>SSE 多世界控制台与 9 项环境自检（示意）</span>
        </div>
        <div class="schematic-stage">
          <div class="ops-console">
            <div class="ops-log-line"><span class="ops-shard">[Master]</span><span>[00:14:22] Sim paused=false · Day 42 (Autumn) · 4/6 Players</span></div>
            <div class="ops-log-line"><span class="ops-shard">[Caves]</span><span>[00:14:23] Connected to Master shard · Portal pairing synced</span></div>
            <div class="ops-log-line"><span class="ops-ok">[Backup]</span><span>[00:15:00] Hot backup completed across 2 worlds (checksum OK)</span></div>
            <div class="ops-log-line"><span class="ops-ok">[Snapshot]</span><span>[00:15:02] SQLite panel snapshot archived cleanly</span></div>
          </div>
          <div class="ops-checks">
            <span class="check-chip"><CheckCircle2 :size="13" aria-hidden="true" />Linux / 容器运行时</span>
            <span class="check-chip"><CheckCircle2 :size="13" aria-hidden="true" />内存余量与 Swap</span>
            <span class="check-chip"><CheckCircle2 :size="13" aria-hidden="true" />SteamCMD 连通性</span>
            <span class="check-chip"><CheckCircle2 :size="13" aria-hidden="true" />Mod 市场与代理</span>
            <span class="check-chip"><CheckCircle2 :size="13" aria-hidden="true" />本地存储池（非 NFS）</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
