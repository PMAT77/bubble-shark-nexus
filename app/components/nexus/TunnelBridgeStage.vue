<script setup lang="ts">
import type { gsap as GsapType } from 'gsap'
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'

const { scheduleScrollTriggerRefresh, scrollToY } = useSmoothAnchor()
const nuxtApp = useNuxtApp() as unknown as {
  $gsap?: typeof GsapType
  $ScrollTrigger?: typeof ScrollTriggerType
}

const hostImg = useAssetUrl('images/showcase/v142/v142-easytier-host.jpg')
const joinImg = useAssetUrl('images/showcase/v142/v142-easytier-join.jpg')

const phases = [
  {
    index: 0,
    num: '01',
    label: '房主四项无 TUN 体检',
    caption: '房主开启联机后，面板自动完成组网引擎、NAT 类型、端口监听与防火墙 4 项体检，默认无 TUN 免提权。',
    stop: 0.16
  },
  {
    index: 1,
    num: '02',
    label: '12 位暗号光轨传码',
    caption: '无需公网 IP 或路由器映射，复制 12 位 Crockford Base32 房间码或 BSP1- 邀请码发给朋友，粘贴即可建立点对点连接。',
    stop: 0.52
  },
  {
    index: 2,
    num: '03',
    label: 'P2P 加密私网就绪',
    caption: '双方打通加密私网并共享虚拟 IP，好友直连游戏端口即可进入同一个饥荒世界，多世界实例也无需重复配网。',
    stop: 0.9
  }
]

const healthChecks = [
  { id: 'engine', label: '组网引擎与虚拟 IP', detail: '无 TUN 免提权' },
  { id: 'nat', label: '本机 NAT 类型', detail: '自动探测可直连' },
  { id: 'ports', label: '实例端口监听', detail: '主世界 / 洞穴核验' },
  { id: 'firewall', label: '宿主机防火墙', detail: '支持一键放行' }
]

const sectionRef = ref<HTMLElement | null>(null)
const stageRef = ref<HTMLElement | null>(null)
const hostPaneRef = ref<HTMLElement | null>(null)
const joinPaneRef = ref<HTMLElement | null>(null)
const codeCardRef = ref<HTMLElement | null>(null)
const beamPathRef = ref<SVGPathElement | null>(null)
const connectedPathRef = ref<SVGPathElement | null>(null)
const energyDotRef = ref<SVGCircleElement | null>(null)
const checkRefs = ref<HTMLElement[]>([])

const activePhase = ref(0)
const progress = ref(0)
const isInteractiveDesktop = ref(false)

let mm: ReturnType<typeof GsapType.matchMedia> | null = null
let mainTrigger: ScrollTriggerType | null = null

const hostStatusLabel = computed(() => {
  if (!isInteractiveDesktop.value || activePhase.value === 2) return '私网已连通'
  if (activePhase.value === 1) return '已生成房间码'
  return '无 TUN 自动体检'
})

const joinStatusLabel = computed(() => {
  if (!isInteractiveDesktop.value || activePhase.value === 2) return '无需公网 IP 进服'
  if (activePhase.value === 1) return '粘贴直连中'
  return '等待房间码'
})

const joinFooterText = computed(() => {
  if (!isInteractiveDesktop.value || activePhase.value === 2) {
    return '点对点加密私网就绪 · 直连游戏端口即可进服'
  }
  if (activePhase.value === 1) {
    return '支持粘贴 12 位房间码、BSP1- 邀请码或整段邀请文字'
  }
  return '打开桌面端「加入朋友」，准备接收房主暗号'
})

const currentCaption = computed(() => {
  if (!isInteractiveDesktop.value) {
    return '无需公网 IP，房主生成 12 位房间码或 BSP1- 邀请码，好友粘贴即可通过 EasyTier 加密私网直连进服。'
  }
  return phases[activePhase.value]?.caption ?? phases[0]!.caption
})

function setCheckRef(el: unknown, idx: number) {
  if (el instanceof HTMLElement) {
    checkRefs.value[idx] = el
  }
}

function jumpToPhase(stopRatio: number) {
  if (!mainTrigger || !isInteractiveDesktop.value) return
  const targetY = mainTrigger.start + (mainTrigger.end - mainTrigger.start) * stopRatio
  scrollToY(targetY, 0.55)
}

function setupMotion() {
  const gsap = nuxtApp.$gsap
  const ScrollTrigger = nuxtApp.$ScrollTrigger
  if (!gsap || !ScrollTrigger || !sectionRef.value || !stageRef.value) return

  mm?.revert()
  mm = gsap.matchMedia()

  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    isInteractiveDesktop.value = true
    const stageEl = stageRef.value!
    const hostEl = hostPaneRef.value
    const joinEl = joinPaneRef.value
    const codeCardEl = codeCardRef.value
    const beamPath = beamPathRef.value
    const connectedPath = connectedPathRef.value
    const dotEl = energyDotRef.value
    const checks = checkRefs.value.filter(Boolean)

    let pathLen = 220
    if (beamPath) {
      pathLen = beamPath.getTotalLength()
      gsap.set(beamPath, { strokeDasharray: pathLen, strokeDashoffset: pathLen })
    }
    if (connectedPath) {
      gsap.set(connectedPath, { opacity: 0 })
    }
    if (dotEl) {
      gsap.set(dotEl, { opacity: 0, attr: { cx: 12, cy: 36 } })
    }

    const dotState = { t: 0 }
    const updateDotAlongPath = () => {
      if (!beamPath || !dotEl) return
      const pt = beamPath.getPointAtLength(pathLen * Math.max(0, Math.min(1, dotState.t)))
      dotEl.setAttribute('cx', pt.x.toFixed(2))
      dotEl.setAttribute('cy', pt.y.toFixed(2))
    }

    // 初始状态设定
    if (hostEl) gsap.set(hostEl, { scale: 1.02, transformOrigin: 'center center' })
    if (joinEl) gsap.set(joinEl, { opacity: 0.42, scale: 0.97, x: 18, transformOrigin: 'center center' })
    if (codeCardEl) gsap.set(codeCardEl, { opacity: 0.58, y: 12, scale: 0.96 })
    if (checks.length) gsap.set(checks, { opacity: 0.36, y: 8 })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stageEl,
        start: 'top 64px',
        end: '+=2200',
        pin: true,
        scrub: 0.85,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress
          progress.value = Number(p.toFixed(4))
          if (p < 0.34) activePhase.value = 0
          else if (p < 0.68) activePhase.value = 1
          else activePhase.value = 2
        }
      }
    })

    mainTrigger = tl.scrollTrigger ?? null

    // 阶段 1（0% -> 34%）：房主四项体检胶囊依次点亮
    if (checks.length) {
      tl.to(checks, {
        opacity: 1,
        y: 0,
        duration: 0.24,
        stagger: 0.055,
        ease: 'power2.out'
      }, 0.03)
    }

    // 阶段 2（34% -> 68%）：中央房间码卡片抬升，光轨从左至右点亮并传递能量点，好友端由暗转亮
    if (hostEl) {
      tl.to(hostEl, { scale: 1, duration: 0.26, ease: 'power2.inOut' }, 0.34)
    }
    if (codeCardEl) {
      tl.to(codeCardEl, { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'power2.out' }, 0.33)
    }
    if (beamPath) {
      tl.to(beamPath, { strokeDashoffset: 0, duration: 0.3, ease: 'power1.inOut' }, 0.38)
    }
    if (dotEl) {
      tl.to(dotEl, { opacity: 1, duration: 0.06 }, 0.37)
      tl.to(dotState, {
        t: 1,
        duration: 0.3,
        ease: 'power1.inOut',
        onUpdate: updateDotAlongPath
      }, 0.38)
      tl.to(dotEl, { opacity: 0, duration: 0.06 }, 0.68)
    }
    if (joinEl) {
      tl.to(joinEl, { opacity: 1, scale: 1, x: 0, duration: 0.3, ease: 'power2.out' }, 0.42)
    }

    // 阶段 3（68% -> 100%）：绿色稳定光束点亮，双端边框与状态同步切绿定格
    if (connectedPath) {
      tl.to(connectedPath, { opacity: 1, duration: 0.22, ease: 'power2.out' }, 0.68)
    }
    if (beamPath) {
      tl.to(beamPath, { opacity: 0.18, duration: 0.22 }, 0.68)
    }
    // 尾部留出呼吸定格行程
    tl.to({}, { duration: 0.16 }, 0.84)

    return () => {
      mainTrigger = null
      isInteractiveDesktop.value = false
      activePhase.value = 0
      progress.value = 0
      if (dotEl) gsap.set(dotEl, { clearProps: 'all' })
      if (beamPath) gsap.set(beamPath, { clearProps: 'all' })
      if (connectedPath) gsap.set(connectedPath, { clearProps: 'all' })
      if (hostEl) gsap.set(hostEl, { clearProps: 'all' })
      if (joinEl) gsap.set(joinEl, { clearProps: 'all' })
      if (codeCardEl) gsap.set(codeCardEl, { clearProps: 'all' })
      if (checks.length) gsap.set(checks, { clearProps: 'all' })
    }
  })

  mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
    isInteractiveDesktop.value = false
    activePhase.value = 2
    progress.value = 1
    mainTrigger = null
  })
}

onMounted(() => {
  nextTick(() => {
    setupMotion()
    scheduleScrollTriggerRefresh()
  })
})

onBeforeUnmount(() => {
  mm?.revert()
  mm = null
  mainTrigger = null
})
</script>

<template>
  <section id="v142" ref="sectionRef" class="tunnel-section" aria-labelledby="tunnel-heading">
    <div ref="stageRef" class="tunnel-stage">
      <div class="wrap tunnel-inner">
        <header class="tunnel-head">
          <div class="tunnel-head-copy">
            <p class="eyebrow">V1.4.2 异地组网 · 联机开黑</p>
            <h2 id="tunnel-heading">无需公网 IP，12 位房间码直连开黑。</h2>
          </div>

          <div class="tunnel-progress-nav" role="group" aria-label="联机开黑三幕演示">
            <div class="tunnel-step-row">
              <button
                v-for="phase in phases"
                :key="phase.index"
                type="button"
                :class="['tunnel-step-btn', { 'is-active': !isInteractiveDesktop || activePhase === phase.index, 'is-done': isInteractiveDesktop && activePhase > phase.index }]"
                @click="jumpToPhase(phase.stop)"
              >
                <span class="tunnel-step-num tabular-nums">{{ phase.num }}</span>
                <span>{{ phase.label }}</span>
              </button>
            </div>
            <div class="tunnel-progress-track" aria-hidden="true">
              <div class="tunnel-progress-fill" :style="{ transform: `scaleX(${progress})` }" />
            </div>
          </div>
        </header>

        <div class="tunnel-arena">
          <!-- 左栏：房主端（截图外部放角色栏与体检胶囊，图面保持零叠加） -->
          <article
            ref="hostPaneRef"
            :class="[
              'tunnel-pane',
              'tunnel-pane--host',
              {
                'is-focus': isInteractiveDesktop && activePhase === 0,
                'is-connected': !isInteractiveDesktop || activePhase === 2
              }
            ]"
          >
            <div class="tunnel-pane-head">
              <span class="tunnel-pane-role">房主端 · 我是房主</span>
              <span :class="['tunnel-pane-state', { 'is-live': !isInteractiveDesktop || activePhase === 2 }]">
                <span class="tunnel-state-dot" aria-hidden="true" />
                {{ hostStatusLabel }}
              </span>
            </div>

            <div class="tunnel-shot-frame">
              <img
                :src="hostImg"
                width="1473"
                height="1058"
                alt="BubbleSharkPanel 联机开黑房主端：四项连接体检与 12 位房间码"
                loading="lazy"
                @load="scheduleScrollTriggerRefresh"
              />
            </div>

            <ul class="tunnel-checks" aria-label="房主连接体检四项状态">
              <li
                v-for="(item, idx) in healthChecks"
                :key="item.id"
                :ref="(el) => setCheckRef(el, idx)"
                class="tunnel-check-pill"
              >
                <span class="tunnel-check-dot" aria-hidden="true" />
                <div class="tunnel-check-text">
                  <strong>{{ item.label }}</strong>
                  <span>{{ item.detail }}</span>
                </div>
              </li>
            </ul>
          </article>

          <!-- 中央独立光轨通道：位于左右截图间隔列，不压图 -->
          <div class="tunnel-bridge" aria-label="点对点加密房间码通道">
            <div
              ref="codeCardRef"
              :class="[
                'tunnel-code-card',
                {
                  'is-amber': isInteractiveDesktop && activePhase === 1,
                  'is-live': !isInteractiveDesktop || activePhase === 2
                }
              ]"
            >
              <div class="tunnel-code-head">
                <span class="tunnel-code-dot" aria-hidden="true" />
                <span>{{ !isInteractiveDesktop || activePhase === 2 ? '点对点加密私网已连通' : '12 位房间码' }}</span>
              </div>
              <div class="tunnel-code-value tabular-nums">8Q3D VKCY B9K7</div>
              <p class="tunnel-code-sub">支持 BSP1- 邀请码 · 零中心服</p>
            </div>

            <svg class="tunnel-svg" viewBox="0 0 220 72" fill="none" aria-hidden="true">
              <!-- 底轨虚线 -->
              <path
                d="M12 36 C 68 8, 152 64, 208 36"
                stroke="#3d342c"
                stroke-width="2"
                stroke-dasharray="5 5"
                stroke-linecap="round"
              />
              <!-- 暖琥珀描边光束（随滚动绘制） -->
              <path
                ref="beamPathRef"
                d="M12 36 C 68 8, 152 64, 208 36"
                stroke="#e2913e"
                stroke-width="2.5"
                stroke-linecap="round"
              />
              <!-- 健康绿连通光束与柔和流动虚线粒子 -->
              <g ref="connectedPathRef">
                <path
                  d="M12 36 C 68 8, 152 64, 208 36"
                  stroke="rgba(52, 168, 110, 0.35)"
                  stroke-width="6"
                  stroke-linecap="round"
                />
                <path
                  class="tunnel-flow-dash"
                  d="M12 36 C 68 8, 152 64, 208 36"
                  stroke="#34a86e"
                  stroke-width="2.5"
                  stroke-dasharray="8 10"
                  stroke-linecap="round"
                />
              </g>
              <!-- 端点节点 -->
              <circle cx="12" cy="36" r="4.5" :fill="!isInteractiveDesktop || activePhase === 2 ? '#34a86e' : '#e2913e'" />
              <circle cx="208" cy="36" r="4.5" :fill="!isInteractiveDesktop || activePhase === 2 ? '#34a86e' : activePhase >= 1 ? '#e2913e' : '#463c33'" />
              <!-- 能量脉冲圆点 -->
              <circle ref="energyDotRef" cx="12" cy="36" r="6" fill="#ee9f4c" />
            </svg>

            <div class="tunnel-bridge-meta">
              EasyTier 驱动 · 多世界共享虚拟 IP
            </div>
          </div>

          <!-- 右栏：好友端（截图外部放角色栏与状态条，图面保持零叠加） -->
          <article
            ref="joinPaneRef"
            :class="[
              'tunnel-pane',
              'tunnel-pane--join',
              {
                'is-amber': isInteractiveDesktop && activePhase === 1,
                'is-connected': !isInteractiveDesktop || activePhase === 2
              }
            ]"
          >
            <div class="tunnel-pane-head">
              <span class="tunnel-pane-role">好友端 · 加入朋友</span>
              <span :class="['tunnel-pane-state', { 'is-live': !isInteractiveDesktop || activePhase === 2 }]">
                <span class="tunnel-state-dot" aria-hidden="true" />
                {{ joinStatusLabel }}
              </span>
            </div>

            <div class="tunnel-shot-frame">
              <img
                :src="joinImg"
                width="1473"
                height="1058"
                alt="BubbleSharkPanel 联机开黑好友端：粘贴房间码或邀请文字直接进服"
                loading="lazy"
                @load="scheduleScrollTriggerRefresh"
              />
            </div>

            <div :class="['tunnel-join-status', { 'is-live': !isInteractiveDesktop || activePhase === 2, 'is-amber': isInteractiveDesktop && activePhase === 1 }]">
              <span class="tunnel-join-dot" aria-hidden="true" />
              <span>{{ joinFooterText }}</span>
            </div>
          </article>
        </div>

        <div class="tunnel-caption-bar" aria-live="polite">
          <span class="tunnel-caption-badge tabular-nums">{{ isInteractiveDesktop ? phases[activePhase]?.num : 'v1.4.2' }}</span>
          <p>{{ currentCaption }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
