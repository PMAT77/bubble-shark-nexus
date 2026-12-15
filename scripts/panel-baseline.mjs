import { createHash } from 'node:crypto'
import { posix } from 'node:path'

export const repository = 'PMAT77/bubble-shark-panel'
export const sourcePaths = [
  'README.md', 'LICENSE', 'SECURITY.md', 'CHANGELOG.md', 'scripts/install.linux.sh',
  'docker-compose.nas.yml',
  'docs/install-docker.md', 'docs/install-nas.md', 'docs/install-native.md', 'docs/install-windows.md', 'docs/reference.md',
  'docs/migrate-from-other-panel.md', 'docs/MEMORY.md', 'docs/GLOSSARY.md',
  'src/assets/images/logo.png', 'public/favicon.png'
]
export const faqSeeds = [
  {
    slug: 'docker-or-native',
    title: 'Windows 桌面端、NAS 单容器、Docker 与 Native 怎么选？',
    category: '开始之前',
    keywords: ['windows', '桌面端', 'docker', 'nas', 'embedded', 'native', 'systemd', '系统', '内存'],
    parts: [
      { path: 'docs/install-windows.md', section: null, label: 'Windows 桌面端' },
      { path: 'docs/install-docker.md', section: null, label: 'Docker' },
      { path: 'docs/install-nas.md', section: null, label: 'NAS 单容器（embedded）' },
      { path: 'docs/install-native.md', section: null, label: 'Native systemd' }
    ]
  },
  {
    slug: 'windows-desktop',
    title: 'Windows 桌面端安装版与便携版怎么选？数据目录与联机怎么配？',
    category: 'Windows 桌面端',
    keywords: ['windows', '桌面端', '安装版', '便携版', 'smartscreen', '防火墙', '局域网', '直连', '存档'],
    errorCodes: ['DST_CLUSTER_TOKEN_INVALID'],
    path: 'docs/install-windows.md',
    sections: ['安装版与便携版', '首次启动与数据目录', '联机、防火墙与局域网共享', '已知限制']
  },
  { slug: 'china-install', title: '中国大陆服务器怎么安装？', category: '安装', keywords: ['国内', '中国大陆', 'ghcr', 'waiting', 'TLS', '代理'], path: 'docs/install-docker.md', section: '安装（国内服务器）' },
  { slug: 'nas-deploy', title: '飞牛、群晖、绿联、极空间、Unraid 怎么用 NAS 单容器部署？', category: 'NAS 部署', keywords: ['nas', '飞牛', '群晖', '绿联', '极空间', 'unraid', 'embedded', 'puid', 'pgid', 'docker-compose'], path: 'docs/install-nas.md', sections: ['前提与限制', '主流 NAS 配置要点'] },
  { slug: 'nas-troubleshooting', title: 'NAS 单容器升级与常见故障怎么排查？', category: 'NAS 部署', keywords: ['nas', '升级', 'eacces', 'nfs', 'smb', 'bridge', 'psi'], errorCodes: ['EACCES', '/proc/pressure/memory'], path: 'docs/install-nas.md', sections: ['升级与数据持久化', '常见故障排查'] },
  {
    slug: 'first-password',
    title: '初始账号和密码在哪里？',
    category: '登录',
    keywords: ['superadmin', '密码', '登录', 'ADMIN_PASSWORD', 'admin-credentials.txt'],
    parts: [
      { path: 'docs/install-docker.md', section: '初始密码', label: 'Linux（Docker / Native）' },
      { path: 'docs/install-nas.md', section: '首次登录与管理员密码', label: 'NAS 单容器（embedded）' }
    ]
  },
  { slug: 'ports-and-nat', title: '房间搜不到、洞穴掉线，需要检查哪些端口？', category: '开服', keywords: ['10999', '11000', '9527', '端口', '安全组', 'NAT', '房间', '洞穴'], path: 'docs/install-docker.md', section: '必须开放的端口' },
  { slug: 'install-errors', title: '安装卡住或下载失败怎么办？', category: '安装', keywords: ['compose', 'TLS', 'waiting', 'GHCR', 'Mod', 'doctor'], errorCodes: ['TLS handshake timeout', 'checksum mismatch', 'Image pull failed'], path: 'docs/install-docker.md', section: '常见错误' },
  { slug: 'native-errors', title: 'Native 服务或实例启动失败怎么办？', category: '排错', keywords: ['systemd', 'native', 'bus', 'Mod', '重启'], errorCodes: ['Failed to connect to bus', 'cross-mode migration is not supported'], path: 'docs/install-native.md', section: '常见错误' },
  { slug: 'memory-and-oom', title: '服务器需要多大内存？内存不足或 OOM 怎么处理？', category: '性能与内存', keywords: ['内存', 'swap', 'oom', '档位', 'mod', '4g', '8g'], errorCodes: ['HOST_MEMORY_PRESSURE', 'Out of memory'], path: 'docs/MEMORY.md', sections: ['档位对照（按主机总内存 MemTotal）', 'Swap（交换空间）与内存保护'] },
  { slug: 'import-save', title: '已有的 DST 存档如何迁入？', category: '存档与迁移', keywords: ['迁移', '存档', '备份', 'mod', 'cluster.ini', '多世界'], path: 'docs/migrate-from-other-panel.md', sections: ['迁移前确认', '自动处理与手工事项', '导入步骤'] },
  { slug: 'migration-and-local-mod', title: '离线迁移包、本地 ZIP 导入 Mod 与迁移常见问题', category: '存档与迁移', keywords: ['迁移包', 'zip', '本地导入', 'mod', 'modinfo.lua', '离线'], path: 'docs/migrate-from-other-panel.md', sections: ['其他导出与离线迁移方式', '常见问题'] },
  { slug: 'docker-update', title: 'Docker 如何更新和回滚？', category: '更新', keywords: ['升级', '更新', '回滚', '数据库', '备份'], path: 'docs/install-docker.md', section: '升级', stopBefore: '### 卸载' },
  { slug: 'native-update', title: 'Native 如何升级、回滚和卸载？', category: '更新', keywords: ['native', 'systemd', '升级', '回滚', '卸载', 'journalctl'], path: 'docs/install-native.md', section: '升级与卸载' },
  { slug: 'mod-network', title: 'Mod 市场加载失败，代理在哪里配置？', category: 'Mod', keywords: ['mod', 'steam', '代理', '网络', '市场'], path: 'docs/reference.md', section: 'Steam 与 Mod 市场' },
  { slug: 'glossary', title: '面板里的实例、分片、统一镜像、迁移包分别指什么？', category: '概念速查', keywords: ['术语', '实例', '分片', '集群', '统一镜像', 'digest', '迁移包', 'bsp'], path: 'docs/GLOSSARY.md', sections: ['运行与部署', '镜像与分发', '游戏与运维'] }
]

export const sha256 = (value) => createHash('sha256').update(value).digest('hex')

function matchRequired(text, pattern, label) {
  const value = text.match(pattern)?.[1]
  if (!value) throw new Error(`Panel source format changed: ${label}`)
  return value
}

export function sectionText(markdown, heading) {
  const lines = markdown.split('\n')
  let fence = null
  const headings = []
  for (const [index, line] of lines.entries()) {
    const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/)?.[1]
    if (marker) {
      if (!fence) fence = marker
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = null
    } else if (!fence && /^#{1,2} /.test(line)) headings.push(index)
  }
  if (heading === null) return lines.slice(1, headings.find(index => index > 0)).join('\n').trim()
  const start = headings.find(index => lines[index] === `## ${heading}`) ?? -1
  if (start < 0) throw new Error(`Panel source section missing: ${heading}`)
  return lines.slice(start + 1, headings.find(index => index > start)).join('\n').trim()
}

export function sectionsText(markdown, headings) {
  return headings.map(heading => `### ${heading}\n\n${sectionText(markdown, heading)}`).join('\n\n')
}

export function rewriteDocLinks(markdown, path, sourceRef) {
  return markdown.replace(/(!?\[[^\]\n]*\])\(([^\s)]+)\)/g, (all, label, target) => {
    if (/^(https?:|mailto:)/.test(target)) return all
    if (target.startsWith('#')) return `${label}(https://github.com/${repository}/blob/${sourceRef}/${path}${target})`
    const fullPath = posix.normalize(posix.join(posix.dirname(path), target))
    return `${label}(https://github.com/${repository}/blob/${sourceRef}/${fullPath})`
  })
}

function extractPreviewImage(readme, sourceRef) {
  const raw = readme.match(/<img[^>]+src="([^"]*docs\/assets\/hero-[^"]+\.(?:png|webp|jpg))"/)?.[1]
    ?? readme.match(/<img[^>]+src="([^"]+hero-desktop-workbench\.(?:png|webp))"/)?.[1]
    ?? readme.match(/!\[BubbleSharkPanel 面板预览\]\((https?:\/\/[^)]+)\)/)?.[1]
  if (!raw) throw new Error('Panel source format changed: preview image URL')
  if (/^https?:\/\//.test(raw)) return raw
  return `https://raw.githubusercontent.com/${repository}/${sourceRef}/${raw.replace(/^\.\//, '')}`
}

export function createBaseline(metadata, sourceRef, files) {
  if (metadata.draft || metadata.prerelease || !/^v\d+\.\d+\.\d+$/.test(metadata.tag_name)) throw new Error('Expected a published, non-prerelease semver tag')
  if (!/^[a-f0-9]{40}$/.test(sourceRef)) throw new Error('Expected an immutable commit SHA')
  for (const path of sourcePaths) if (!files[path]?.length) throw new Error(`Missing Panel source: ${path}`)
  const source = path => files[path].toString('utf8').replaceAll('\r\n', '\n')
  const installer = source('scripts/install.linux.sh')
  const readme = source('README.md')
  const nasDoc = source('docs/install-nas.md')
  const windowsDoc = source('docs/install-windows.md')
  const version = metadata.tag_name
  const plainVersion = version.slice(1)
  const installerVersion = matchRequired(installer, /^BSP_RELEASE_TAG=.*?PANEL_IMAGE_TAG:-([^}]+)/m, 'installer version')
  if (version !== installerVersion) throw new Error(`Installer default ${installerVersion} differs from Release ${version}`)
  const defaultValue = key => matchRequired(installer, new RegExp('^' + key + '="\\$\\{' + key + ':-([^$}"]+)\\}"', 'm'), key)
  const help = matchRequired(installer, /^(  --mode MODE[\s\S]*?)^  BSP_INSTALL_MODE=/m, 'installer help')
  const installerFlags = [...new Set([...help.matchAll(/^ {2}(--[a-z-]+)[ \t]/gm)].map(match => match[1]))]
  for (const flag of ['--mode', '--network', '--check', '--open-panel-port', '--open-dst-ports']) {
    if (!installerFlags.includes(flag)) throw new Error(`Required installer option missing: ${flag}`)
  }
  const asset = name => {
    const url = metadata.assets?.find(item => item.name === name)?.browser_download_url
    if (!url?.startsWith(`https://github.com/${repository}/releases/download/${version}/`)) throw new Error(`Release asset missing or unexpected: ${name}`)
    return url
  }
  const environment = mode => matchRequired(source(`docs/install-${mode}.md`), /\*\*环境要求\*\*[：:]([^\n]+)/, `${mode} requirements`)
  const windowsRequirement = matchRequired(windowsDoc, /\*\*系统要求\*\*[：:]([^\n]+)/, 'windows requirements')
  const nasLimits = sectionText(nasDoc, '前提与限制')
  const nasArch = matchRequired(nasLimits, /- \*\*系统架构\*\*[：:]([^\n]+)/, 'nas arch requirement')
  const nasStorage = matchRequired(nasLimits, /- \*\*存储位置\*\*[：:]([^\n]+)/, 'nas storage requirement')
  const nasMemory = matchRequired(nasLimits, /- \*\*内存规划\*\*[：:]([^\n]+)/, 'nas memory requirement').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  const imageRepo = matchRequired(installer, /(ghcr\.io\/[a-z0-9/-]*bubblesharkpanel)/, 'Docker image')
  const channel = readme.includes('Public Beta')
    ? 'Public Beta'
    : (/status-[^\s)]*Stable/i.test(readme) || /\bStable\b/i.test(readme) || /^v[1-9]\d*\./.test(version) ? 'Stable' : 'Release')
  const release = {
    version,
    channel,
    releasedAt: metadata.published_at,
    repositoryUrl: `https://github.com/${repository}`,
    releaseUrl: `https://github.com/${repository}/releases/tag/${version}`,
    sourceRef,
    installer: `https://raw.githubusercontent.com/${repository}/${sourceRef}/scripts/install.linux.sh`,
    installerSha256: sha256(files['scripts/install.linux.sh']),
    dockerImage: `${imageRepo}:${version}`,
    nativeAsset: asset(`bubblesharkpanel-native-${version}-linux-x64.tar.gz`),
    dockerAsset: asset(`bubblesharkpanel-${version}-docker-image.tar.gz`),
    nasComposeAsset: asset('docker-compose.nas.yml'),
    nasComposeSha256: sha256(files['docker-compose.nas.yml']),
    nasComposeUrl: `https://raw.githubusercontent.com/${repository}/${sourceRef}/docker-compose.nas.yml`,
    windows: {
      setupAsset: asset(`BubbleSharkPanel-Setup-${plainVersion}-x64.exe`),
      portableAsset: asset(`BubbleSharkPanel-Portable-${plainVersion}-x64.zip`),
      checksumsAsset: asset('SHA256SUMS-windows.txt')
    },
    githubProxy: defaultValue('GITHUB_PROXY_SITES').split(',')[0],
    installerFlags,
    requirements: {
      windows: windowsRequirement,
      docker: environment('docker'),
      nas: `${nasArch}${nasStorage} ${nasMemory}`,
      native: environment('native')
    },
    adminUsername: defaultValue('ADMIN_USERNAME'),
    installDir: defaultValue('PANEL_INSTALL_DIR'),
    demoUrl: matchRequired(readme, /\[在线预览\]\((https?:\/\/[^)]+)\)/, 'demo URL'),
    previewImage: extractPreviewImage(readme, sourceRef),
    qqGroup: matchRequired(readme, /QQ 群[：:]\s*(\d+)/, 'QQ group'),
    sponsor: {
      wechatSponsorQr: matchRequired(readme, /<img[^>]+src="(https?:\/\/[^"]+)"[^>]+alt="微信赞助"/, 'WeChat sponsor QR'),
      wechatContactQr: matchRequired(readme, /<img[^>]+src="(https?:\/\/[^"]+)"[^>]+alt="微信联系[^"]*"/, 'WeChat contact QR'),
      wechatId: matchRequired(readme, /微信\s*`([A-Za-z0-9_-]+)`/, 'WeChat contact ID')
    },
    ports: [
      ['面板 Web', 'TCP', 'PANEL_PORT', '始终需要'],
      ['主世界 · 游戏', 'UDP', 'DST_GAME_PORT', '主世界'],
      ['主世界 · Steam 认证', 'UDP', 'DST_AUTH_PORT', '主世界'],
      ['主世界 · Steam 查询', 'UDP', 'DST_MASTER_PORT', '主世界'],
      ['洞穴 · 游戏', 'UDP', 'DST_CAVES_GAME_PORT', '开启洞穴时'],
      ['洞穴 · Steam 认证', 'UDP', 'DST_CAVES_AUTH_PORT', '开启洞穴时'],
      ['洞穴 · Steam 查询', 'UDP', 'DST_CAVES_MASTER_PORT', '开启洞穴时']
    ].map(([name, protocol, key, when]) => {
      const port = Number(defaultValue(key))
      if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`Invalid Panel port: ${key}`)
      return { name, protocol, port, when, sourceKey: key }
    }),
    sources: sourcePaths.map(path => ({ path, sha256: sha256(files[path]), url: `https://github.com/${repository}/blob/${sourceRef}/${path}` }))
  }
  const faq = Object.fromEntries(faqSeeds.map((seed, index) => {
    let body
    let relatedDocs
    if (seed.parts) {
      body = seed.parts.map(part => {
        const partText = rewriteDocLinks(sectionText(source(part.path), part.section), part.path, sourceRef)
        return part.label ? `### ${part.label}\n\n${partText}` : partText
      }).join('\n\n')
      relatedDocs = [...new Set(seed.parts.map(part => part.path))]
    } else {
      body = seed.sections ? sectionsText(source(seed.path), seed.sections) : sectionText(source(seed.path), seed.section)
      if (seed.stopBefore) body = body.split(seed.stopBefore)[0].trim()
      body = rewriteDocLinks(body, seed.path, sourceRef)
      if (seed.also) body = `### Docker\n\n${rewriteDocLinks(sectionText(source(seed.also), null), seed.also, sourceRef)}\n\n### Native\n\n${body}`
      relatedDocs = [seed.path, ...(seed.also ? [seed.also] : [])]
    }
    // Upstream docs still use a fixed line number for this check; follow the variable instead.
    body = body.replaceAll("sed -n '9p'", "grep '^BSP_RELEASE_TAG='")
    const frontmatter = Object.entries({ slug: seed.slug, title: seed.title, category: seed.category, keywords: seed.keywords, errorCodes: seed.errorCodes ?? [], relatedDocs, order: index + 1, sourceRef }).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n')
    return [seed.slug, `---\n${frontmatter}\n---\n\n${body}\n`]
  }))
  return { release, faq }
}
