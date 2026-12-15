export interface InstallOptions {
  mode: 'docker' | 'native'
  network: 'cn' | 'global'
  openPanelPort: boolean
  openDstPorts: boolean
  checkOnly?: boolean
}

interface InstallRelease {
  version: string
  installer: string
  installerSha256: string
  githubProxy: string
  installerFlags: string[]
}

export function buildInstallCommand(release: InstallRelease, options: InstallOptions): string {
  if (!/^v\d+\.\d+\.\d+$/.test(release.version)) throw new Error('Unsupported release tag')
  if (!/^[a-f0-9]{64}$/.test(release.installerSha256)) throw new Error('Invalid installer checksum')
  if (!['docker', 'native'].includes(options.mode) || !['cn', 'global'].includes(options.network)) throw new Error('Unsupported installation option')
  const installer = new URL(release.installer)
  const proxy = new URL(release.githubProxy)
  if (installer.protocol !== 'https:' || installer.hostname !== 'raw.githubusercontent.com' || proxy.protocol !== 'https:') throw new Error('Invalid installer source')
  const flags = ['--mode', options.mode, '--network', options.network]
  if (options.checkOnly) flags.push('--check')
  else {
    if (options.openPanelPort) flags.push('--open-panel-port')
    if (options.openDstPorts) flags.push('--open-dst-ports')
  }
  for (const flag of flags.filter(value => value.startsWith('--'))) {
    if (!release.installerFlags.includes(flag)) throw new Error(`Release installer does not support ${flag}`)
  }
  const url = options.network === 'cn' ? `${proxy.href.replace(/\/$/, '')}/${installer.href}` : installer.href
  if (/["'$`\s\\]/.test(url)) throw new Error('Unsafe download URL')
  return [
    `tag=${release.version}`,
    `curl -fL --retry 3 -o "install-\${tag}.sh" "${url}" &&`,
    `printf '%s\\n' "${release.installerSha256}  install-\${tag}.sh" | sha256sum -c - &&`,
    `sudo env BSP_RELEASE_TAG="\${tag}" bash "install-\${tag}.sh" ${flags.join(' ')}`
  ].join('\n')
}

export interface NasDownloadRelease {
  version: string
  nasComposeAsset: string
  nasComposeSha256: string
  githubProxy: string
}

export function buildNasDownloadCommand(release: NasDownloadRelease, network: 'cn' | 'global'): string {
  if (!/^v\d+\.\d+\.\d+$/.test(release.version)) throw new Error('Unsupported release tag')
  if (!/^[a-f0-9]{64}$/.test(release.nasComposeSha256)) throw new Error('Invalid NAS compose checksum')
  if (!['cn', 'global'].includes(network)) throw new Error('Unsupported network option')
  const asset = new URL(release.nasComposeAsset)
  const proxy = new URL(release.githubProxy)
  if (asset.protocol !== 'https:' || asset.hostname !== 'github.com' || proxy.protocol !== 'https:') throw new Error('Invalid NAS compose source')
  const url = network === 'cn' ? `${proxy.href.replace(/\/$/, '')}/${asset.href}` : asset.href
  if (/["'$`\s\\]/.test(url)) throw new Error('Unsafe download URL')
  return [
    `curl -fL --retry 3 -o "docker-compose.nas.yml" "${url}" &&`,
    `printf '%s\\n' "${release.nasComposeSha256}  docker-compose.nas.yml" | sha256sum -c - &&`,
    `mkdir -p ./data &&`,
    `docker compose -f docker-compose.nas.yml up -d`
  ].join('\n')
}

export interface WindowsDownloadRelease {
  version: string
  githubProxy: string
  windows: {
    setupAsset: string
    portableAsset: string
    checksumsAsset: string
  }
}

export interface WindowsDownloadUrls {
  setupUrl: string
  portableUrl: string
  checksumsUrl: string
  setupFileName: string
  portableFileName: string
}

function resolveGithubAssetUrl(rawAssetUrl: string, proxyHref: string, network: 'cn' | 'global'): string {
  const asset = new URL(rawAssetUrl)
  if (asset.protocol !== 'https:' || asset.hostname !== 'github.com') {
    throw new Error('Invalid Windows release asset source')
  }
  const url = network === 'cn' ? `${proxyHref}/${asset.href}` : asset.href
  if (/["'$`\s\\]/.test(url)) throw new Error('Unsafe download URL')
  return url
}

/**
 * 构建 Windows 桌面端下载直链或国内加速链接。
 */
export function buildWindowsDownloadUrls(
  release: WindowsDownloadRelease,
  network: 'cn' | 'global'
): WindowsDownloadUrls {
  if (!/^v\d+\.\d+\.\d+$/.test(release.version)) throw new Error('Unsupported release tag')
  if (!['cn', 'global'].includes(network)) throw new Error('Unsupported network option')
  const proxy = new URL(release.githubProxy)
  if (proxy.protocol !== 'https:') throw new Error('Invalid GitHub proxy URL')
  const proxyHref = proxy.href.replace(/\/$/, '')
  const plainVersion = release.version.slice(1)
  return {
    setupUrl: resolveGithubAssetUrl(release.windows.setupAsset, proxyHref, network),
    portableUrl: resolveGithubAssetUrl(release.windows.portableAsset, proxyHref, network),
    checksumsUrl: resolveGithubAssetUrl(release.windows.checksumsAsset, proxyHref, network),
    setupFileName: `BubbleSharkPanel-Setup-${plainVersion}-x64.exe`,
    portableFileName: `BubbleSharkPanel-Portable-${plainVersion}-x64.zip`
  }
}

/**
 * 生成 Windows 安装版 PowerShell SHA-256 核验命令。
 */
export function buildWindowsVerifyCommand(release: { version: string }): string {
  if (!/^v\d+\.\d+\.\d+$/.test(release.version)) throw new Error('Unsupported release tag')
  const plainVersion = release.version.slice(1)
  return [
    `Get-FileHash .\\BubbleSharkPanel-Setup-${plainVersion}-x64.exe -Algorithm SHA256`,
    '# 与 SHA256SUMS-windows.txt 中对应条目比对一致后安装'
  ].join('\n')
}
