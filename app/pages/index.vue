<script setup lang="ts">
import changelogRaw from '~~/data/panel/CHANGELOG.md?raw'
import { parseChangelog, type ChangelogEntry } from '~~/shared/utils/changelog'
import { buildWindowsDownloadUrls } from '~~/shared/utils/install-command'

const panel = usePanel()
const downloadRoute = useDownloadRoute()
const installMode = useInstallMode()
const route = useRoute()
const { scrollToAnchor } = useSmoothAnchor()

usePageSeo(
  'BubbleSharkPanel | 饥荒联机开服面板，多平台一体托管',
  `面向《饥荒联机版》（DST）的开源开服管理工具 ${panel.version}，支持 Windows 桌面端、NAS 单容器、Linux Docker 与 Native systemd，内置 EasyTier 联机开黑、AI 日志诊断、MCP 服务与插件体系 v2。`
)

const windowsUrls = computed(() => buildWindowsDownloadUrls(panel, downloadRoute.value))

const EXCLUDED_HIGHLIGHT_RE = /Emoji|48\s*枚|黑名单|5[34]\s*项|圣诞|商业授权/i

function stripMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replaceAll('\u2014', '：')
    .replace(/\s+/g, ' ')
    .trim()
}

function shortenHighlight(text: string): string {
  const clean = text.replace(/[。；;：:]+$/, '')
  const colonIdx = clean.indexOf('：')
  if (colonIdx >= 8 && colonIdx <= 68) {
    return clean.slice(0, colonIdx)
  }
  return clean.length > 68 ? `${clean.slice(0, 66)}…` : clean
}

const CORE_FEATURE_RE = /EasyTier|联机|插件体系\s*v2|MCP|AI\s*日志诊断/i

function pickHighlightCandidates(entry: ChangelogEntry): string[] {
  const list = [
    ...entry.intro,
    ...entry.sections.added,
    ...entry.sections.changed
  ]
    .map(stripMarkdown)
    .filter(item => item.length > 0 && !EXCLUDED_HIGHLIGHT_RE.test(item))

  return [
    ...list.filter(item => CORE_FEATURE_RE.test(item)),
    ...list.filter(item => !CORE_FEATURE_RE.test(item))
  ]
}

function summarizeRelease(entry: ChangelogEntry, allEntries: ChangelogEntry[]): string {
  let candidates = pickHighlightCandidates(entry)
  let fromMinorBase = false

  if (candidates.length === 0) {
    const sameMinor = allEntries.filter(
      item => item.major === entry.major && item.minor === entry.minor && item.version !== entry.version
    )
    for (const sibling of sameMinor) {
      const siblingCandidates = pickHighlightCandidates(sibling)
      if (siblingCandidates.length > 0) {
        candidates = siblingCandidates
        fromMinorBase = true
        break
      }
    }
  }

  if (candidates.length === 0) {
    return '持续优化多世界配置、安装体检与跨平台稳定性。'
  }

  const parts: string[] = []
  let totalLen = 0
  const maxParts = fromMinorBase ? 3 : 2
  const maxLen = fromMinorBase ? 116 : 92
  for (const item of candidates) {
    const short = shortenHighlight(item)
    if (!short || parts.includes(short)) continue
    parts.push(short)
    totalLen += short.length
    if (parts.length >= maxParts || totalLen >= maxLen) break
  }
  return `${parts.join('；')}。`
}

const timelineReleases = computed(() => {
  const stableEntries = parseChangelog(changelogRaw).filter(entry => entry.isStable)
  const picked: ChangelogEntry[] = []
  const seenMinor = new Set<string>()
  for (const entry of stableEntries) {
    const minorKey = `${entry.major}.${entry.minor}`
    if (picked.length === 0 || !seenMinor.has(minorKey)) {
      picked.push(entry)
      seenMinor.add(minorKey)
    }
    if (picked.length >= 4) break
  }
  if (picked.length < 4) {
    for (const entry of stableEntries) {
      if (!picked.some(item => item.version === entry.version)) {
        picked.push(entry)
      }
      if (picked.length >= 4) break
    }
  }
  return picked.map(entry => ({
    version: entry.version,
    date: entry.date,
    summary: summarizeRelease(entry, stableEntries)
  }))
})

const timelineRef = ref<HTMLElement | null>(null)
const progressRatio = ref(0)
const litMap = ref<Record<number, boolean>>({ 0: true })

let timelineRaf = 0
let reducedMotionQuery: MediaQueryList | null = null

function updateTimelineProgress() {
  if (!import.meta.client || !timelineRef.value) return
  const reduced = reducedMotionQuery?.matches ?? false
  const rect = timelineRef.value.getBoundingClientRect()
  const vh = window.innerHeight
  const tp = Math.max(0, Math.min(1, (vh * 0.65 - rect.top) / Math.max(1, rect.height - vh * 0.15)))
  progressRatio.value = reduced ? 1 : Number(tp.toFixed(4))

  const nodes = timelineRef.value.querySelectorAll('.release-node')
  const nextLit: Record<number, boolean> = {}
  nodes.forEach((node, idx) => {
    const nRect = node.getBoundingClientRect()
    nextLit[idx] = reduced || idx === 0 || nRect.top < vh * 0.72
  })
  litMap.value = nextLit
}

function onTimelineScroll() {
  if (timelineRaf) return
  timelineRaf = requestAnimationFrame(() => {
    timelineRaf = 0
    updateTimelineProgress()
  })
}

function jumpToDockerInstall() {
  installMode.value = 'docker'
  scrollToAnchor('#install')
}

let hashTimer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  window.addEventListener('scroll', onTimelineScroll, { passive: true })
  window.addEventListener('resize', onTimelineScroll, { passive: true })
  updateTimelineProgress()

  if (route.hash) {
    nextTick(() => {
      hashTimer = setTimeout(() => {
        hashTimer = null
        scrollToAnchor(route.hash)
      }, 120)
    })
  }
})

onBeforeUnmount(() => {
  if (hashTimer) clearTimeout(hashTimer)
  if (timelineRaf) cancelAnimationFrame(timelineRaf)
  window.removeEventListener('scroll', onTimelineScroll)
  window.removeEventListener('resize', onTimelineScroll)
})
</script>

<template>
  <div>
    <NexusHeroTourStage />

    <NexusTunnelBridgeStage />

    <NexusSmartEcosystemDeck />

    <section id="install" class="install-section">
      <div class="wrap">
        <NexusInstallConfigurator />
      </div>
    </section>

    <section id="releases" class="releases-section">
      <div class="wrap releases-grid">
        <div class="releases-copy">
          <h2>公开演进，MIT 永久开源。</h2>
          <p>
            全部开服、多世界、Mod 管理与权限审计能力均包含在开源仓库中，1.x 系列承诺接口与数据库向前兼容，升级前自动备份数据库与游戏存档。
          </p>
          <div class="releases-links">
            <NuxtLink class="text-link" to="/changelog">
              查看完整更新日志 ↗
            </NuxtLink>
            <a class="text-link" :href="panel.demoUrl" target="_blank" rel="noopener noreferrer">
              进入只读在线预览 ↗
            </a>
          </div>
        </div>

        <div ref="timelineRef" class="timeline">
          <div class="timeline-rail" aria-hidden="true">
            <div class="timeline-progress" :style="{ transform: `scaleY(${progressRatio})` }" />
          </div>

          <article
            v-for="(item, index) in timelineReleases"
            :key="item.version"
            :class="['release-node', { 'is-lit': litMap[index] }]"
          >
            <div class="release-node-head">
              <span class="release-ver tabular-nums">{{ item.version }}</span>
              <span class="release-date tabular-nums">{{ item.date }}</span>
            </div>
            <p>{{ item.summary }}</p>
          </article>

          <article :class="['release-node', { 'is-lit': litMap[timelineReleases.length] }]">
            <div class="release-node-head">
              <span class="release-ver">GitHub 开源协作</span>
              <span class="release-date">Issues &amp; PR</span>
            </div>
            <p>
              欢迎提交复现路径与改进建议：
              <a
                :href="`${panel.repositoryUrl}/issues`"
                target="_blank"
                rel="noopener noreferrer"
                style="color: var(--accent);"
              >
                前往提交 Issue 或 Pull Request ↗
              </a>
            </p>
          </article>
        </div>
      </div>
    </section>

    <section class="closing-section">
      <div class="wrap">
        <h2>现在，启动你的饥荒世界。</h2>
        <div class="closing-actions">
          <a class="btn-primary" :href="windowsUrls.setupUrl">
            下载 Windows 安装版
          </a>
          <a class="btn-secondary" href="#install" @click.prevent="jumpToDockerInstall">
            获取 Linux / NAS 安装命令
          </a>
        </div>
      </div>
    </section>
  </div>
</template>
