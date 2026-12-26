<script setup lang="ts">
const panel = usePanel()
const { scrollToAnchor, scheduleScrollTriggerRefresh } = useSmoothAnchor()

const wizardSteps = [
  {
    step: 1,
    num: '01',
    label: '目录与环境',
    src: useAssetUrl('images/showcase/hero-step-1.png'),
    alt: 'BubbleSharkPanel 初始化向导步骤 1：配置世界目录与系统代理'
  },
  {
    step: 2,
    num: '02',
    label: 'Klei 令牌',
    src: useAssetUrl('images/showcase/hero-step-2.png'),
    alt: 'BubbleSharkPanel 初始化向导步骤 2：填写 Klei 集群令牌'
  },
  {
    step: 3,
    num: '03',
    label: '世界存档',
    src: useAssetUrl('images/showcase/hero-step-3.png'),
    alt: 'BubbleSharkPanel 初始化向导步骤 3：自动扫描并导入本机世界存档'
  }
]

const featureStages = [
  {
    stage: 1,
    title: '手绘质感交互地形图',
    desc: '从运行中的世界直接导出地形网格并渲染原版手绘底图，支持缩放平移、实时坐标读数、19 类地标筛选与虫洞互通高亮，选址建家不用进服盲跑。',
    mobileDesc: '从运行中的世界直接导出地形网格并渲染原版手绘底图，支持缩放平移、实时坐标读数、19 类地标筛选与虫洞互通高亮。',
    spec: '19 类矢量地标 · 虫洞高亮 · 坐标读数',
    src: useAssetUrl('images/showcase/stage-terrain-map.png'),
    alt: 'BubbleSharkPanel 手绘质感交互地形图实机界面'
  },
  {
    stage: 2,
    title: '多世界双地图入口配对',
    desc: '单实例同时托管多地上与多洞穴世界，并排预览双地图并直接点选洞口完成双向线路配对，免手改分片配置文件，连通状态一目了然。',
    mobileDesc: '单实例同时托管多地上与多洞穴世界，并排预览双地图并直接点选洞口完成双向线路配对，免手改分片配置文件。',
    spec: '多地上 / 多洞穴 · 双地图并排点选',
    src: useAssetUrl('images/showcase/stage-portal-pairing.png'),
    alt: 'BubbleSharkPanel 多世界双地图入口配对实机界面'
  },
  {
    stage: 3,
    title: '创意工坊 Mod 市场与管理',
    desc: '面板内直接搜索订阅工坊模组，支持启停开关、拖拽排序、一键检查更新与可视化改配置；内置 Steam CDN 分块直连与本地 ZIP 离线批量导入。',
    mobileDesc: '面板内直接搜索订阅工坊模组，支持启停开关、拖拽排序、一键检查更新与可视化改配置，内置 Steam CDN 分块直连。',
    spec: '工坊市场 · Steam CDN 分块直连 · 可视化配置',
    src: useAssetUrl('images/showcase/stage-mods.png'),
    alt: 'BubbleSharkPanel 创意工坊 Mod 市场与管理实机界面'
  },
  {
    stage: 4,
    title: '实时控制台与直连运维',
    desc: '汇总本机与公网直连代码及 UDP 端口，实时聚合多世界彩色 SSE 日志流，支持按世界筛选输出、即时下发控制台指令与全服维护公告。',
    mobileDesc: '汇总本机与公网直连代码及 UDP 端口，实时聚合多世界彩色 SSE 日志流，支持按世界筛选、下发控制台指令与全服公告。',
    spec: '多世界 SSE 日志 · 指令下发 · 维护公告',
    src: useAssetUrl('images/showcase/stage-console.png'),
    alt: 'BubbleSharkPanel 实时控制台与日志流实机界面'
  }
]

const HERO_ASPECT = 1080 / 626
const STAGE_ASPECT = 1440 / 1040

const tourRef = ref<HTMLElement | null>(null)
const heroHeadRef = ref<HTMLElement | null>(null)
const trackRef = ref<HTMLElement | null>(null)
const stickyRef = ref<HTMLElement | null>(null)
const wrapRef = ref<HTMLElement | null>(null)
const stageWindowRef = ref<HTMLElement | null>(null)
const stepBarRef = ref<HTMLElement | null>(null)

const currentStage = ref(0)
const heroStep = ref(1)
const narrativesVisible = ref(false)
const stepBarHidden = ref(false)
const stepBarTop = ref<number | null>(null)
const stageReady = ref(false)
const heroHeadStyle = ref<Record<string, string>>({})
const windowStyle = ref<Record<string, string>>({})

let rafPending = false
let activeScrollRaf = 0
let reducedMotionQuery: MediaQueryList | null = null

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val))
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

function selectWizardStep(step: number) {
  const reduced = reducedMotionQuery?.matches ?? false
  if (!trackRef.value || window.innerWidth < 1024 || reduced) {
    heroStep.value = step
    return
  }
  const headerEl = document.querySelector('.site-header') as HTMLElement | null
  const navH = headerEl ? headerEl.offsetHeight : 64
  const stickyH = stickyRef.value ? stickyRef.value.offsetHeight : window.innerHeight - navH
  const totalScroll = Math.max(1, trackRef.value.offsetHeight - stickyH)
  const stepStops: Record<number, number> = { 1: 0, 2: 0.115, 3: 0.195 }
  const trackTop = trackRef.value.getBoundingClientRect().top + window.scrollY
  const targetY = trackTop - navH + totalScroll * (stepStops[step] ?? 0)
  scrollToTargetY(targetY)
}

function updateScrollEffects() {
  if (!import.meta.client) return
  const reduced = reducedMotionQuery?.matches ?? false
  const isDesktop = window.innerWidth >= 1024

  if (!trackRef.value || !wrapRef.value || !stageWindowRef.value || reduced || !isDesktop) {
    stageReady.value = false
    heroHeadStyle.value = {}
    windowStyle.value = {}
    stepBarTop.value = null
    stepBarHidden.value = false
    narrativesVisible.value = false
    currentStage.value = 0
    return
  }

  const headerEl = document.querySelector('.site-header') as HTMLElement | null
  const navH = headerEl ? headerEl.offsetHeight : 64
  const rect = trackRef.value.getBoundingClientRect()
  const stickyHeight = stickyRef.value ? stickyRef.value.offsetHeight : window.innerHeight - navH
  const totalScroll = Math.max(1, rect.height - stickyHeight)
  const scrolled = clamp(navH - rect.top, 0, totalScroll)
  const p = scrolled / totalScroll

  // 0% -> 24%：首屏标题与居中窗口保持原地不动，从第一像素滚轮即开始切换 01 -> 02 -> 03
  if (p < 0.08) heroStep.value = 1
  else if (p < 0.16) heroStep.value = 2
  else heroStep.value = 3

  // 24% -> 38%：首屏标题上浮淡出，窗口平滑变形平移至右侧多阶段舞台
  const morphT = easeInOut(clamp((p - 0.24) / 0.14, 0, 1))
  const headOpacity = clamp(1 - morphT * 1.5, 0, 1)
  heroHeadStyle.value = {
    opacity: headOpacity.toFixed(3),
    transform: `translate3d(0, ${(-morphT * 68).toFixed(2)}px, 0)`,
    pointerEvents: headOpacity < 0.25 ? 'none' : 'auto'
  }

  const wrapW = wrapRef.value.clientWidth
  const stickyH = wrapRef.value.clientHeight
  const headH = heroHeadRef.value ? heroHeadRef.value.offsetHeight : 280

  const availHeroH = clamp(stickyH - headH - 66, 360, 680)
  const heroW = Math.min(wrapW * 0.92, 1180, availHeroH * HERO_ASPECT)
  const heroH = heroW / HERO_ASPECT
  const heroY = headH

  const rightMaxW = wrapW * 0.665
  const rightMaxH = Math.min(820, stickyH - 28)
  const splitW = Math.min(rightMaxW, rightMaxH * STAGE_ASPECT)
  const splitH = splitW / STAGE_ASPECT

  const curW = lerp(heroW, splitW, morphT)
  const curH = lerp(heroH, splitH, morphT)
  const centerX = Math.max(0, (wrapW - heroW) / 2)
  const rightX = Math.max(0, wrapW - splitW)
  const splitCenterY = Math.max(0, (stickyH - splitH) / 2)

  const currentX = lerp(centerX, rightX, morphT)
  const currentY = lerp(heroY, splitCenterY, morphT)

  windowStyle.value = {
    width: `${curW.toFixed(1)}px`,
    height: `${curH.toFixed(1)}px`,
    transform: `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`
  }
  stageReady.value = true

  stepBarTop.value = Math.round(heroY + heroH + 10)
  stepBarHidden.value = p > 0.255
  narrativesVisible.value = p >= 0.32

  if (p < 0.36) currentStage.value = 0
  else if (p < 0.52) currentStage.value = 1
  else if (p < 0.68) currentStage.value = 2
  else if (p < 0.84) currentStage.value = 3
  else currentStage.value = 4
}

function onScrollOrResize() {
  if (rafPending) return
  rafPending = true
  requestAnimationFrame(() => {
    rafPending = false
    updateScrollEffects()
  })
}

function scrollToTargetY(targetY: number) {
  if (activeScrollRaf) cancelAnimationFrame(activeScrollRaf)
  if (reducedMotionQuery?.matches) {
    window.scrollTo(0, targetY)
    return
  }
  const startY = window.scrollY
  const diff = targetY - startY
  if (Math.abs(diff) < 2) {
    window.scrollTo(0, targetY)
    updateScrollEffects()
    return
  }
  const duration = 300
  const startTime = performance.now()
  const step = (now: number) => {
    const t = clamp((now - startTime) / duration, 0, 1)
    const ease = 1 - Math.pow(1 - t, 3)
    window.scrollTo({ top: startY + diff * ease, behavior: 'instant' })
    updateScrollEffects()
    if (t < 1) {
      activeScrollRaf = requestAnimationFrame(step)
    } else {
      activeScrollRaf = 0
    }
  }
  activeScrollRaf = requestAnimationFrame(step)
}

function jumpToStage(targetStage: number) {
  if (!trackRef.value || window.innerWidth < 1024) return
  const headerEl = document.querySelector('.site-header') as HTMLElement | null
  const navH = headerEl ? headerEl.offsetHeight : 64
  const stickyH = stickyRef.value ? stickyRef.value.offsetHeight : window.innerHeight - navH
  const totalScroll = Math.max(1, trackRef.value.offsetHeight - stickyH)
  const stageStops: Record<number, number> = { 1: 0.44, 2: 0.60, 3: 0.76, 4: 0.92 }
  const trackTop = trackRef.value.getBoundingClientRect().top + window.scrollY
  const targetY = trackTop - navH + totalScroll * (stageStops[targetStage] ?? 0.44)
  scrollToTargetY(targetY)
}

onMounted(() => {
  reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  window.addEventListener('scroll', onScrollOrResize, { passive: true })
  window.addEventListener('resize', onScrollOrResize, { passive: true })
  updateScrollEffects()
  scheduleScrollTriggerRefresh()
  document.fonts?.ready.then(() => {
    updateScrollEffects()
    scheduleScrollTriggerRefresh()
  })
})

onBeforeUnmount(() => {
  if (activeScrollRaf) cancelAnimationFrame(activeScrollRaf)
  window.removeEventListener('scroll', onScrollOrResize)
  window.removeEventListener('resize', onScrollOrResize)
})
</script>

<template>
  <section id="tour" ref="tourRef" class="tour-section">
    <div ref="trackRef" class="morph-track">
      <div ref="stickyRef" class="morph-sticky">
        <div ref="wrapRef" :class="['wrap', 'morph-wrap', { 'is-stage-ready': stageReady }]">
          <div id="top" ref="heroHeadRef" class="hero-head" :style="heroHeadStyle">
            <h1>饥荒联机开服面板，<br class="hero-title-br" />多平台一体托管。</h1>
            <p class="hero-lead">
              专为《饥荒联机版》打造的开源开服管理工具，支持 Windows 桌面端、NAS 单容器、Linux Docker 与 Native systemd。
            </p>

            <div class="hero-cta-row">
              <NexusSplitDownloadCta size="lg" align="center" />
            </div>

            <div class="hero-meta-line tabular-nums">
              <span>当前版本 {{ panel.version }}</span>
              <span aria-hidden="true">·</span>
              <span>Windows 10/11 (x64) / Linux / NAS</span>
              <span aria-hidden="true">·</span>
              <span>MIT 开源</span>
              <span aria-hidden="true">·</span>
              <a :href="panel.demoUrl" target="_blank" rel="noopener noreferrer">在线只读预览 ↗</a>
            </div>

            <div class="hero-whatsnew-row">
              <button type="button" class="hero-whatsnew-pill" @click="scrollToAnchor('#v142')">
                <span class="nav-feature-dot" aria-hidden="true" />
                <span>{{ panel.version }} 重大更新：EasyTier 联机开黑 · AI 专家诊断 · MCP · 插件 v2</span>
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          </div>

          <div :class="['tour-narratives', { 'is-visible': narrativesVisible }]" aria-label="核心界面导览">
            <button
              v-for="item in featureStages"
              :key="item.stage"
              type="button"
              :class="['narrative-item', { 'is-active': currentStage === item.stage }]"
              @click="jumpToStage(item.stage)"
            >
              <h2>{{ item.title }}</h2>
              <p>{{ item.desc }}</p>
              <span class="narrative-spec tabular-nums">{{ item.spec }}</span>
            </button>
          </div>

          <div
            ref="stageWindowRef"
            class="stage-window"
            :style="windowStyle"
          >
            <div class="win-viewport">
              <div :class="['stage-panel', { 'is-active': currentStage === 0 }]" data-stage="0">
                <!-- GIF 替换槽：后续录好开服三步动图后，可在此放入 <img> 或 <video> 媒体元素并移除下方静态截图切换元素 -->
                <div class="hero-wizard-stage" data-gif-slot="hero-3steps">
                  <img
                    v-for="slide in wizardSteps"
                    :key="slide.step"
                    :class="['wizard-slide', { 'is-active': heroStep === slide.step }]"
                    :src="slide.src"
                    :alt="slide.alt"
                  />
                </div>
              </div>

              <div
                v-for="item in featureStages"
                :key="item.stage"
                :class="['stage-panel', { 'is-active': currentStage === item.stage }]"
                :data-stage="item.stage"
              >
                <img class="asset-stage-img" :src="item.src" :alt="item.alt" />
              </div>
            </div>
          </div>

          <div
            ref="stepBarRef"
            :class="['hero-step-bar', { 'is-hidden': stepBarHidden }]"
            :style="stepBarTop !== null ? { top: `${stepBarTop}px` } : undefined"
            role="group"
            aria-label="开服初始化三步切换"
          >
            <button
              v-for="slide in wizardSteps"
              :key="slide.step"
              type="button"
              :class="['hero-step-btn', { 'is-active': heroStep === slide.step }]"
              @click="selectWizardStep(slide.step)"
            >
              <span class="hero-step-num tabular-nums">{{ slide.num }}</span>
              <span>{{ slide.label }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="wrap tour-mobile-stack">
      <article v-for="item in featureStages" :key="item.stage" class="mobile-feature-card">
        <h2>{{ item.title }}</h2>
        <p>{{ item.mobileDesc }}</p>
        <div class="mobile-feature-frame">
          <img :src="item.src" :alt="item.alt" loading="lazy" />
        </div>
      </article>
    </div>
  </section>
</template>
