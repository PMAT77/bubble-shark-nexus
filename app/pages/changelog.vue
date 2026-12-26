<script setup lang="ts">
import { ArrowUpRight, ShieldCheck } from '@lucide/vue'
import changelogRaw from '~~/data/panel/CHANGELOG.md?raw'
import { parseChangelog, type ChangelogEntry, type ChangelogSectionKey } from '~~/shared/utils/changelog'

type SeriesFilter = 'all' | 'stable' | '0.24' | 'early'

const panel = usePanel()

usePageSeo(
  'BubbleSharkPanel 更新日志 - 1.x 稳定版与版本演进',
  `查看 BubbleSharkPanel 从早期 Beta、v0.24 多世界交互地形图、v1.1.0 NAS 单容器、v1.2.0 Windows 桌面端到 ${panel.version} 正式版的完整版本变更记录。`
)

const EXCLUDED_HIGHLIGHT_RE = /Emoji|48\s*枚|黑名单|5[34]\s*项|圣诞|商业授权/i
const CORE_FEATURE_RE = /EasyTier|联机|插件体系\s*v2|MCP|AI\s*日志诊断/i

const entries = computed<ChangelogEntry[]>(() => parseChangelog(changelogRaw))
const latestEntry = computed(() => entries.value.find(entry => entry.version === panel.version) ?? entries.value[0])
const latestHighlights = computed(() => {
  if (!latestEntry.value) return []
  const direct = [
    ...latestEntry.value.intro,
    ...latestEntry.value.sections.added,
    ...latestEntry.value.sections.changed
  ].filter(line => !EXCLUDED_HIGHLIGHT_RE.test(line))
  if (direct.length > 0) return direct.slice(0, 3)

  const lines: string[] = []
  if (latestEntry.value.sections.fixed.length > 0) {
    lines.push(latestEntry.value.sections.fixed[0]!)
  }
  const sameMinor = entries.value.filter(
    item =>
      item.major === latestEntry.value!.major &&
      item.minor === latestEntry.value!.minor &&
      item.version !== latestEntry.value!.version
  )
  for (const sibling of sameMinor) {
    const rawLines = sibling.sections.added.filter(line => !EXCLUDED_HIGHLIGHT_RE.test(line))
    if (rawLines.length > 0) {
      const milestoneLines = [
        ...rawLines.filter(line => CORE_FEATURE_RE.test(line)),
        ...rawLines.filter(line => !CORE_FEATURE_RE.test(line))
      ]
      for (const item of milestoneLines) {
        const idx = item.indexOf('：')
        const brief = idx >= 8 && idx <= 68 ? `${item.slice(0, idx)}。` : item
        lines.push(`${sibling.version}：${brief}`)
        if (lines.length >= 4) break
      }
      break
    }
  }
  return lines.slice(0, 4)
})

const activeFilter = ref<SeriesFilter>('all')

const counts = computed(() => ({
  all: entries.value.length,
  stable: entries.value.filter(entry => entry.major >= 1).length,
  v024: entries.value.filter(entry => entry.major === 0 && entry.minor === 24).length,
  early: entries.value.filter(entry => entry.major === 0 && entry.minor < 24).length
}))

const filteredEntries = computed(() => {
  if (activeFilter.value === 'stable') return entries.value.filter(e => e.major >= 1)
  if (activeFilter.value === '0.24') return entries.value.filter(e => e.major === 0 && e.minor === 24)
  if (activeFilter.value === 'early') return entries.value.filter(e => e.major === 0 && e.minor < 24)
  return entries.value
})

const releasedDate = computed(() => latestEntry.value?.date || panel.releasedAt.slice(0, 10))

interface InlineSegment {
  type: 'text' | 'code' | 'link' | 'bold'
  text: string
  href?: string
  isCode?: boolean
}

function tokenizeLine(line: string): InlineSegment[] {
  const segments: InlineSegment[] = []
  const pattern = /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', text: line.slice(lastIndex, match.index) })
    }
    const token = match[0]
    if (token.startsWith('`') && token.endsWith('`')) {
      segments.push({ type: 'code', text: token.slice(1, -1) })
    } else if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ type: 'bold', text: token.slice(2, -2) })
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      const linkLabel = linkMatch?.[1]
      const rawHref = linkMatch?.[2]
      if (linkLabel && rawHref) {
        const href = /^https?:\/\//.test(rawHref)
          ? rawHref
          : `${panel.repositoryUrl}/blob/${panel.sourceRef}/${rawHref.replace(/^\.\//, '')}`
        const isCode = linkLabel.startsWith('`') && linkLabel.endsWith('`')
        segments.push({
          type: 'link',
          text: isCode ? linkLabel.slice(1, -1) : linkLabel,
          href,
          isCode
        })
      } else {
        segments.push({ type: 'text', text: token })
      }
    }
    lastIndex = pattern.lastIndex
  }
  if (lastIndex < line.length) {
    segments.push({ type: 'text', text: line.slice(lastIndex) })
  }
  return segments
}

const sectionMeta: Array<{ key: ChangelogSectionKey; label: string }> = [
  { key: 'added', label: '新增 / Added' },
  { key: 'changed', label: '优化 / Changed' },
  { key: 'fixed', label: '修复 / Fixed' }
]
</script>

<template>
  <div class="wrap">
    <header class="page-heading">
      <p class="eyebrow">版本演进 / CHANGELOG</p>
      <h1>从 Beta 走向 1.x 稳定版。</h1>
      <p>同步自上游仓库 <code>CHANGELOG.md</code>（基线 {{ panel.version }}），记录每次功能推进与重要修复。</p>
    </header>

    <section class="changelog-overview" aria-label="版本基线与兼容策略">
      <div class="milestone-card highlight">
        <NexusReleaseBadge />
        <h2>当前版本 {{ panel.version }}</h2>
        <p>
          发布于 <span class="tabular-nums">{{ releasedDate }}</span>，对齐最新上游正式发布基线（{{ panel.sourceRef.slice(0, 7) }}）：
        </p>
        <ul v-if="latestHighlights.length" class="milestone-highlights">
          <li v-for="(line, idx) in latestHighlights" :key="idx">
            <template v-for="(seg, sIdx) in tokenizeLine(line)" :key="sIdx">
              <code v-if="seg.type === 'code'">{{ seg.text }}</code>
              <strong v-else-if="seg.type === 'bold'">{{ seg.text }}</strong>
              <a v-else-if="seg.type === 'link'" :href="seg.href" target="_blank" rel="noopener noreferrer" class="text-link text-link--inline">
                <code v-if="seg.isCode">{{ seg.text }}</code>
                <template v-else>{{ seg.text }}</template>
              </a>
              <template v-else>{{ seg.text }}</template>
            </template>
          </li>
        </ul>
        <div style="display:flex;gap:14px;flex-wrap:wrap">
          <NuxtLink class="text-link text-link--inline" to="/install">前往安装与升级 →</NuxtLink>
          <a class="text-link text-link--inline" :href="panel.releaseUrl" target="_blank" rel="noopener noreferrer">
            GitHub Release 附件
            <ArrowUpRight :size="15" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div class="milestone-card">
        <p class="eyebrow" style="display:flex;align-items:center;gap:6px">
          <ShieldCheck :size="15" aria-hidden="true" />
          1.X 兼容策略与升级路径
        </p>
        <h2>升级不丢存档，支持原地升级。</h2>
        <p>
          1.x 系列承诺保持 HTTP 接口、<code>panel.env</code> 配置项与数据库结构向前兼容；正常升级自动备份数据库并保留既有实例、存档与自定义配置。
        </p>
        <a
          class="text-link text-link--inline"
          :href="`${panel.repositoryUrl}/blob/${panel.sourceRef}/CHANGELOG.md`"
          target="_blank"
          rel="noopener noreferrer"
        >
          查看完整上游 CHANGELOG.md
          <ArrowUpRight :size="15" aria-hidden="true" />
        </a>
      </div>
    </section>

    <div class="changelog-filters" role="group" aria-label="按版本系列筛选">
      <button
        type="button"
        :class="['quick-chip', { active: activeFilter === 'all' }]"
        @click="activeFilter = 'all'"
      >
        全部版本 ({{ counts.all }})
      </button>
      <button
        type="button"
        :class="['quick-chip', { active: activeFilter === 'stable' }]"
        @click="activeFilter = 'stable'"
      >
        1.x 正式版 ({{ counts.stable }})
      </button>
      <button
        type="button"
        :class="['quick-chip', { active: activeFilter === '0.24' }]"
        @click="activeFilter = '0.24'"
      >
        v0.24.x 地图与性能 ({{ counts.v024 }})
      </button>
      <button
        type="button"
        :class="['quick-chip', { active: activeFilter === 'early' }]"
        @click="activeFilter = 'early'"
      >
        早期 Beta ({{ counts.early }})
      </button>
    </div>

    <section class="changelog-timeline" aria-label="版本时间线">
      <details
        v-for="(entry, index) in filteredEntries"
        :key="entry.version"
        :class="['release-card', { 'is-latest': entry.version === panel.version }]"
        :open="index < 2"
      >
        <summary class="release-card-header">
          <div class="release-version-group">
            <span class="release-version-tag tabular-nums">{{ entry.version }}</span>
            <span v-if="entry.isStable" class="stable-pill">Stable</span>
            <span class="release-date tabular-nums">{{ entry.date }}</span>
          </div>

          <div class="release-counts">
            <span v-if="entry.sections.added.length" class="count-pill added">+{{ entry.sections.added.length }} 新增</span>
            <span v-if="entry.sections.changed.length" class="count-pill changed">~{{ entry.sections.changed.length }} 优化</span>
            <span v-if="entry.sections.fixed.length" class="count-pill fixed">!{{ entry.sections.fixed.length }} 修复</span>
          </div>
        </summary>

        <div class="release-body">
          <div v-if="entry.intro.length" class="release-intro">
            <p v-for="(line, i) in entry.intro" :key="i">
              <template v-for="(seg, sIdx) in tokenizeLine(line)" :key="sIdx">
                <code v-if="seg.type === 'code'">{{ seg.text }}</code>
                <strong v-else-if="seg.type === 'bold'">{{ seg.text }}</strong>
                <a v-else-if="seg.type === 'link'" :href="seg.href" target="_blank" rel="noopener noreferrer" class="text-link text-link--inline">
                  <code v-if="seg.isCode">{{ seg.text }}</code>
                  <template v-else>{{ seg.text }}</template>
                </a>
                <template v-else>{{ seg.text }}</template>
              </template>
            </p>
          </div>

          <template v-for="sec in sectionMeta" :key="sec.key">
            <div v-if="entry.sections[sec.key].length">
              <span :class="['release-section-title', sec.key]">{{ sec.label }}</span>
              <ul class="release-list">
                <li v-for="(item, itemIdx) in entry.sections[sec.key]" :key="itemIdx">
                  <template v-for="(seg, sIdx) in tokenizeLine(item)" :key="sIdx">
                    <code v-if="seg.type === 'code'">{{ seg.text }}</code>
                    <strong v-else-if="seg.type === 'bold'">{{ seg.text }}</strong>
                    <a v-else-if="seg.type === 'link'" :href="seg.href" target="_blank" rel="noopener noreferrer" class="text-link text-link--inline">
                      <code v-if="seg.isCode">{{ seg.text }}</code>
                      <template v-else>{{ seg.text }}</template>
                    </a>
                    <template v-else>{{ seg.text }}</template>
                  </template>
                </li>
              </ul>
            </div>
          </template>
        </div>
      </details>
    </section>

    <NexusSupportChannels />
  </div>
</template>
