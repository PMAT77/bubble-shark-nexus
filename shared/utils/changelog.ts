export type ChangelogSectionKey = 'added' | 'changed' | 'fixed'

export interface ChangelogEntry {
  version: string
  date: string
  major: number
  minor: number
  patch: number
  isStable: boolean
  intro: string[]
  sections: Record<ChangelogSectionKey, string[]>
}

const SECTION_HEADING_MAP: Record<string, { key: ChangelogSectionKey; prefix?: string }> = {
  added: { key: 'added' },
  changed: { key: 'changed' },
  fixed: { key: 'fixed' },
  security: { key: 'fixed', prefix: '[安全] ' },
  deprecated: { key: 'changed', prefix: '[弃用] ' },
  removed: { key: 'changed', prefix: '[移除] ' },
  'upgrade notes': { key: 'changed', prefix: '[升级说明] ' }
}

export function parseChangelog(markdown: string): ChangelogEntry[] {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n')
  const entries: ChangelogEntry[] = []
  let current: ChangelogEntry | null = null
  let activeSection: { key: ChangelogSectionKey; prefix?: string } | null = null
  let inIntroBullet = false

  function flushCurrent() {
    if (!current) return
    const hasContent = current.intro.length > 0
      || current.sections.added.length > 0
      || current.sections.changed.length > 0
      || current.sections.fixed.length > 0
    if (hasContent) entries.push(current)
    current = null
    activeSection = null
    inIntroBullet = false
  }

  for (const rawLine of lines) {
    const versionMatch = rawLine.match(/^## \[(\d+)\.(\d+)\.(\d+)\]\s*-\s*(\d{4}-\d{2}-\d{2})\s*$/)
    if (versionMatch) {
      flushCurrent()
      const major = Number(versionMatch[1])
      const minor = Number(versionMatch[2])
      const patch = Number(versionMatch[3])
      current = {
        version: `v${major}.${minor}.${patch}`,
        date: versionMatch[4] ?? '',
        major,
        minor,
        patch,
        isStable: major >= 1,
        intro: [],
        sections: { added: [], changed: [], fixed: [] }
      }
      continue
    }

    if (/^## \[/.test(rawLine)) {
      flushCurrent()
      continue
    }

    if (!current) continue

    const sectionMatch = rawLine.match(/^### (.+?)\s*$/)
    if (sectionMatch) {
      const keyName = (sectionMatch[1] ?? '').toLocaleLowerCase()
      activeSection = SECTION_HEADING_MAP[keyName] ?? { key: 'changed' }
      inIntroBullet = false
      continue
    }

    const trimmed = rawLine.trim()
    if (!trimmed) {
      inIntroBullet = false
      continue
    }

    if (!activeSection) {
      if (trimmed.startsWith('- ')) {
        current.intro.push(trimmed.slice(2).trim())
        inIntroBullet = true
      } else if (inIntroBullet && current.intro.length > 0 && /^\s{2,}\S/.test(rawLine)) {
        current.intro[current.intro.length - 1] += ` ${trimmed}`
      } else {
        current.intro.push(trimmed)
        inIntroBullet = false
      }
      continue
    }

    if (trimmed.startsWith('- ')) {
      const text = trimmed.slice(2).trim()
      current.sections[activeSection.key].push(activeSection.prefix ? `${activeSection.prefix}${text}` : text)
    } else if (/^\s{2,}- /.test(rawLine) && current.sections[activeSection.key].length > 0) {
      const subText = trimmed.slice(2).trim()
      const list = current.sections[activeSection.key]
      list[list.length - 1] += `（${subText}）`
    } else if (/^\s{2,}\S/.test(rawLine) && current.sections[activeSection.key].length > 0) {
      const list = current.sections[activeSection.key]
      list[list.length - 1] += ` ${trimmed}`
    }
  }

  flushCurrent()
  return entries
}
