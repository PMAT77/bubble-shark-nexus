<script setup lang="ts">
import {
  Cable,
  Cpu,
  FileSearch,
  KeyRound,
  Layers,
  Lock,
  PackagePlus,
  ShieldAlert,
  ShieldCheck
} from '@lucide/vue'
import type { gsap as GsapType } from 'gsap'

const { scheduleScrollTriggerRefresh } = useSmoothAnchor()
const nuxtApp = useNuxtApp() as unknown as {
  $gsap?: typeof GsapType
}

const aiDiagnosisImg = useAssetUrl('images/showcase/v142/v142-ai-diagnosis.jpg')
const aiModelsImg = useAssetUrl('images/showcase/v142/v142-ai-models.jpg')
const mcpImg = useAssetUrl('images/showcase/v142/v142-mcp.jpg')
const pluginsImg = useAssetUrl('images/showcase/v142/v142-plugins.jpg')

const aiTab = ref<'diagnosis' | 'models'>('diagnosis')

const aiFeatures = [
  {
    icon: Cpu,
    title: '离线规则开箱即用',
    desc: '内置零配置本地诊断引擎，启动失败与崩溃秒出归因。'
  },
  {
    icon: FileSearch,
    title: '三协议并行只读取证',
    desc: '接入 DeepSeek、Gemini、Claude 与 OpenAI 兼容 API，自动核验 Master / Caves 日志与端口内存，绝不代执行写操作。'
  },
  {
    icon: ShieldCheck,
    title: '上下文对话与强制脱敏',
    desc: '支持 @ 附带日志与模组、深度思考与可选联网，令牌、密码与密钥始终本地隐藏。'
  }
]

const mcpFeatures = [
  {
    icon: Cable,
    title: '无状态 POST /mcp 直连',
    desc: '原生提供 Antigravity、DeepSeek Harness、WorkBuddy、Claude Desktop 与 Cursor 接入配置。'
  },
  {
    icon: KeyRound,
    title: 'bsp_pat_ 细粒度令牌',
    desc: '支持随时吊销，按实例范围与账号权限取交集隔离，所有调用自动写入审计。'
  },
  {
    icon: Lock,
    title: '13 只读 + 7 受控运维',
    desc: '删实例、删备份、重置回档、任意文件读写及原始 Lua / Shell 等 7 类高危操作永久禁用。'
  }
]

const pluginFeatures = [
  {
    icon: Layers,
    title: '独立子进程物理隔离',
    desc: '插件异常不拖垮面板核心与游戏世界，官方「异地组网（EasyTier）」即标准插件形态。'
  },
  {
    icon: PackagePlus,
    title: '免商店双通道导入',
    desc: '支持本地 .zip / .tar.gz 压缩包或直链一键拉取，提供独立日志、调用审计与零依赖 @bubbleshark/plugin-sdk。'
  },
  {
    icon: ShieldAlert,
    title: '18 项声明式宿主能力',
    desc: '每款插件明示所需能力清单，未声明即拒绝并记入操作审计。'
  }
]

const aiMetaChips = [
  '离线规则引擎',
  'OpenAI · Claude · Gemini',
  '凭据本地脱敏'
]

const pluginCapabilities = [
  '受控联机引擎',
  '读取实例',
  '读取实例端口组',
  '读取防火墙状态',
  '挂载扩展接口',
  '本地存储'
]

const sectionRef = ref<HTMLElement | null>(null)
const cardRefs = ref<HTMLElement[]>([])
const shellRefs = ref<HTMLElement[]>([])

let mm: ReturnType<typeof GsapType.matchMedia> | null = null

function setCardRef(el: unknown, idx: number) {
  if (el instanceof HTMLElement) cardRefs.value[idx] = el
}

function setShellRef(el: unknown, idx: number) {
  if (el instanceof HTMLElement) shellRefs.value[idx] = el
}

function setupDeckMotion() {
  const gsap = nuxtApp.$gsap
  if (!gsap || !sectionRef.value) return

  mm?.revert()
  mm = gsap.matchMedia()

  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const cards = cardRefs.value
    const shells = shellRefs.value

    for (let i = 0; i < cards.length - 1; i++) {
      const nextCard = cards[i + 1]
      const shell = shells[i]
      if (!nextCard || !shell) continue

      gsap.to(shell, {
        scale: 0.92,
        y: -24,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: nextCard,
          start: 'top 90%',
          end: 'top 26%',
          scrub: 0.15,
          invalidateOnRefresh: true
        }
      })
    }

    return () => {
      shells.forEach((el) => {
        if (el) gsap.set(el, { clearProps: 'all' })
      })
    }
  })
}

onMounted(() => {
  nextTick(() => {
    setupDeckMotion()
    scheduleScrollTriggerRefresh()
  })
})

onBeforeUnmount(() => {
  mm?.revert()
  mm = null
})
</script>

<template>
  <section id="ecosystem" ref="sectionRef" class="ecosystem-section" aria-labelledby="ecosystem-heading">
    <div class="wrap">
      <header class="eco-head">
        <p class="eyebrow">V1.4.2 智维与生态 · AI / MCP / PLUGIN V2</p>
        <h2 id="ecosystem-heading">不只是托管，还帮你查错与扩展。</h2>
        <p>内置离线规则与多协议 AI 日志诊断，开放原生 MCP 接口与进程外插件体系 v2，省心排障也能按需拓展。</p>
      </header>

      <div class="eco-stack">
        <!-- Card 01: AI 日志诊断与模型脱敏 -->
        <article :ref="(el) => setCardRef(el, 0)" class="eco-card" style="--stack-idx: 0">
          <div :ref="(el) => setShellRef(el, 0)" class="eco-card-shell">
            <div class="eco-card-topbar">
              <span class="eco-card-index tabular-nums">01 / AI 日志诊断与模型脱敏</span>
              <span class="eco-card-tag">只读取证 · 强制脱敏</span>
            </div>

            <div class="eco-card-grid">
              <div class="eco-card-copy">
                <div class="eco-card-intro">
                  <h3>离线规则 + 多模型取证，<br />排障不再翻日志。</h3>
                  <p class="eco-card-lead">不用在几万行日志里大海捞针，面板先帮你把证据摆齐。</p>
                </div>

                <ul class="eco-feature-list">
                  <li v-for="feat in aiFeatures" :key="feat.title" class="eco-feature-item">
                    <span class="eco-feature-icon" aria-hidden="true">
                      <component :is="feat.icon" :size="15" />
                    </span>
                    <div class="eco-feature-body">
                      <strong>{{ feat.title }}</strong>
                      <p>{{ feat.desc }}</p>
                    </div>
                  </li>
                </ul>

                <div class="eco-meta-chips tabular-nums">
                  <span v-for="chip in aiMetaChips" :key="chip" class="eco-meta-chip">{{ chip }}</span>
                </div>
              </div>

              <div class="eco-visual-col">
                <div class="eco-shot-tabs" role="tablist" aria-label="AI 诊断实机视图切换">
                  <button
                    id="eco-ai-tab-diagnosis"
                    type="button"
                    role="tab"
                    :aria-selected="aiTab === 'diagnosis'"
                    aria-controls="eco-ai-panel-diagnosis"
                    :class="['eco-shot-tab', { 'is-active': aiTab === 'diagnosis' }]"
                    @click="aiTab = 'diagnosis'"
                  >
                    AI 日志诊断
                  </button>
                  <button
                    id="eco-ai-tab-models"
                    type="button"
                    role="tab"
                    :aria-selected="aiTab === 'models'"
                    aria-controls="eco-ai-panel-models"
                    :class="['eco-shot-tab', { 'is-active': aiTab === 'models' }]"
                    @click="aiTab = 'models'"
                  >
                    模型与隐私脱敏
                  </button>
                </div>

                <div class="eco-shot-frame">
                  <img
                    id="eco-ai-panel-diagnosis"
                    role="tabpanel"
                    aria-labelledby="eco-ai-tab-diagnosis"
                    :class="['eco-shot-img', { 'is-active': aiTab === 'diagnosis' }]"
                    :src="aiDiagnosisImg"
                    width="1473"
                    height="1059"
                    alt="BubbleSharkPanel AI 日志诊断实机界面：并行只读取证与全面健康体检报告"
                    loading="lazy"
                    @load="scheduleScrollTriggerRefresh"
                  />
                  <img
                    id="eco-ai-panel-models"
                    role="tabpanel"
                    aria-labelledby="eco-ai-tab-models"
                    :class="['eco-shot-img', { 'is-active': aiTab === 'models' }]"
                    :src="aiModelsImg"
                    width="1473"
                    height="1057"
                    alt="BubbleSharkPanel 桌面设置 AI 模型页面：离线规则引擎、自定义模型与隐私脱敏偏好"
                    loading="lazy"
                    @load="scheduleScrollTriggerRefresh"
                  />
                </div>
              </div>
            </div>
          </div>
        </article>

        <!-- Card 02: AI 连接 / MCP 开放协议 -->
        <article :ref="(el) => setCardRef(el, 1)" class="eco-card" style="--stack-idx: 1">
          <div :ref="(el) => setShellRef(el, 1)" class="eco-card-shell">
            <div class="eco-card-topbar">
              <span class="eco-card-index tabular-nums">02 / AI 连接 / MCP 开放协议</span>
              <span class="eco-card-tag">无状态直连 · 令牌隔离</span>
            </div>

            <div class="eco-card-grid">
              <div class="eco-card-copy">
                <div class="eco-card-intro">
                  <h3>原生内置 MCP 服务，<br />让 AI 安全看懂你的服。</h3>
                  <p class="eco-card-lead">复用面板端口零额外中转，把运维边界牢牢锁在权限之内。</p>
                </div>

                <ul class="eco-feature-list">
                  <li v-for="feat in mcpFeatures" :key="feat.title" class="eco-feature-item">
                    <span class="eco-feature-icon" aria-hidden="true">
                      <component :is="feat.icon" :size="15" />
                    </span>
                    <div class="eco-feature-body">
                      <strong>{{ feat.title }}</strong>
                      <p>{{ feat.desc }}</p>
                    </div>
                  </li>
                </ul>

                <div class="eco-mcp-status" aria-label="MCP 端点状态示例">
                  <div class="eco-mcp-line">
                    <span class="eco-live-dot" aria-hidden="true" />
                    <code class="mono">POST /mcp · bsp_pat_**** · 200 OK</code>
                  </div>
                  <span class="eco-mcp-meta tabular-nums">只读 13 · 运维 7 · 禁用 7</span>
                </div>
              </div>

              <div class="eco-visual-col">
                <div class="eco-shot-frame eco-shot-frame--solo">
                  <img
                    class="eco-shot-img is-active"
                    :src="mcpImg"
                    width="1473"
                    height="1059"
                    alt="BubbleSharkPanel 桌面设置 AI 连接与 MCP 服务页面：内置地址、已签发令牌与多客户端配置"
                    loading="lazy"
                    @load="scheduleScrollTriggerRefresh"
                  />
                </div>
              </div>
            </div>
          </div>
        </article>

        <!-- Card 03: 插件系统 v2 与进程外能力控制 -->
        <article :ref="(el) => setCardRef(el, 2)" class="eco-card" style="--stack-idx: 2">
          <div :ref="(el) => setShellRef(el, 2)" class="eco-card-shell">
            <div class="eco-card-topbar">
              <span class="eco-card-index tabular-nums">03 / 插件系统 v2 与进程外能力控制</span>
              <span class="eco-card-tag">独立子进程 · 声明式权限</span>
            </div>

            <div class="eco-card-grid">
              <div class="eco-card-copy">
                <div class="eco-card-intro">
                  <h3>进程外插件体系 v2，<br />能力按需自由扩展。</h3>
                  <p class="eco-card-lead">官方联机与社区插件共用同一底座，声明式权限越权即拦截。</p>
                </div>

                <ul class="eco-feature-list">
                  <li v-for="feat in pluginFeatures" :key="feat.title" class="eco-feature-item">
                    <span class="eco-feature-icon" aria-hidden="true">
                      <component :is="feat.icon" :size="15" />
                    </span>
                    <div class="eco-feature-body">
                      <strong>{{ feat.title }}</strong>
                      <p>{{ feat.desc }}</p>
                    </div>
                  </li>
                </ul>

                <div class="eco-perm-group">
                  <span class="eco-perm-label">能力声明示例</span>
                  <div class="eco-perm-list" aria-label="插件权限声明示例">
                    <span v-for="cap in pluginCapabilities" :key="cap" class="eco-perm-chip">
                      {{ cap }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="eco-visual-col">
                <div class="eco-shot-frame eco-shot-frame--solo">
                  <img
                    class="eco-shot-img is-active"
                    :src="pluginsImg"
                    width="1473"
                    height="1058"
                    alt="BubbleSharkPanel 桌面设置插件管理页面：已安装插件、能力声明与导入插件包"
                    loading="lazy"
                    @load="scheduleScrollTriggerRefresh"
                  />
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
