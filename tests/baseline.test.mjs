import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { buildInstallCommand, buildNasDownloadCommand, buildWindowsDownloadUrls, buildWindowsVerifyCommand } from '../shared/utils/install-command.ts'
import { buildNasCompose, buildNasStartCommand, NAS_PLATFORMS } from '../shared/utils/nas-compose.ts'
import { parseChangelog } from '../shared/utils/changelog.ts'
import { createBaseline, sectionText, sourcePaths } from '../scripts/panel-baseline.mjs'

const release = JSON.parse(await readFile(new URL('../data/release.json', import.meta.url), 'utf8'))
const files = Object.fromEntries(await Promise.all(sourcePaths.map(async path => [path, await readFile(new URL(`../data/panel/${path}`, import.meta.url))])))
const changelogMd = await readFile(new URL('../data/panel/CHANGELOG.md', import.meta.url), 'utf8')
const metadata = {
  tag_name: release.version,
  published_at: release.releasedAt,
  draft: false,
  prerelease: false,
  assets: [
    release.nativeAsset,
    release.dockerAsset,
    release.nasComposeAsset,
    release.windows.setupAsset,
    release.windows.portableAsset,
    release.windows.checksumsAsset
  ].map(url => ({
    name: url.split('/').at(-1),
    browser_download_url: url
  }))
}

test('baseline aligns with the current Panel Stable release and 16 upstream sources', () => {
  assert.match(release.version, /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/)
  assert.equal(release.channel, 'Stable')
  assert.equal(release.sources.length, 16)
  assert.equal(sourcePaths.length, 16)
  assert.ok(release.requirements.windows.includes('Windows 10'))
  assert.ok(release.requirements.nas.includes('x86_64'))
  assert.ok(release.windows.setupAsset.endsWith(`BubbleSharkPanel-Setup-${release.version.slice(1)}-x64.exe`))
  assert.ok(release.windows.portableAsset.endsWith(`BubbleSharkPanel-Portable-${release.version.slice(1)}-x64.zip`))
  assert.ok(release.windows.checksumsAsset.endsWith('SHA256SUMS-windows.txt'))
  assert.ok(release.previewImage.startsWith('https://'))
  assert.ok(!release.previewImage.includes('desktop/build/logo.png'))
  assert.equal(release.sponsor.wechatId, 'PMAT77')
  assert.ok(release.sponsor.wechatSponsorQr.startsWith('https://'))
  assert.ok(release.sponsor.wechatContactQr.startsWith('https://'))
})

test('all mode/network/firewall/check combinations are pinned and supported', () => {
  for (const mode of ['docker', 'native']) for (const network of ['cn', 'global']) for (const openPanelPort of [false, true]) for (const openDstPorts of [false, true]) for (const checkOnly of [false, true]) {
    const command = buildInstallCommand(release, { mode, network, openPanelPort, openDstPorts, checkOnly })
    assert.ok(command.includes(release.sourceRef))
    assert.ok(command.includes(`--mode ${mode} --network ${network}`))
    assert.ok(command.includes(`tag=${release.version}`))
    assert.ok(command.includes(' &&\n'), 'failed download must stop installation')
    assert.ok(command.includes(`${release.installerSha256}  install-\${tag}.sh`))
    assert.ok(command.indexOf('sha256sum -c - &&') < command.indexOf('sudo env'), 'checksum verification must precede execution')
    assert.equal(command.includes(`${release.githubProxy.replace(/\/$/, '')}/https://`), network === 'cn')
    assert.equal(command.includes('--open-panel-port'), openPanelPort && !checkOnly)
    assert.equal(command.includes('--open-dst-ports'), openDstPorts && !checkOnly)
    assert.equal(command.includes('--check'), checkOnly)
  }
})

test('NAS download command verifies SHA-256 before compose up across cn and global profiles', () => {
  for (const network of ['cn', 'global']) {
    const cmd = buildNasDownloadCommand(release, network)
    assert.ok(cmd.includes('docker-compose.nas.yml'))
    assert.ok(cmd.includes(`${release.nasComposeSha256}  docker-compose.nas.yml`))
    assert.ok(cmd.indexOf('sha256sum -c - &&') < cmd.indexOf('docker compose -f docker-compose.nas.yml up -d'))
    assert.equal(cmd.includes(`${release.githubProxy.replace(/\/$/, '')}/https://`), network === 'cn')
  }
  assert.throws(() => buildNasDownloadCommand({ ...release, nasComposeSha256: 'bad' }, 'cn'))
  assert.throws(() => buildNasDownloadCommand({ ...release, githubProxy: 'https://example.com/$oops' }, 'cn'))
})

test('NAS compose generator handles all 6 platform presets, host/bridge modes and rejects unsafe inputs', () => {
  assert.equal(NAS_PLATFORMS.length, 6)
  for (const preset of NAS_PLATFORMS) {
    for (const networkMode of ['host', 'bridge']) {
      for (const networkProfile of ['cn', 'global']) {
        const yaml = buildNasCompose(release, {
          platform: preset.id,
          networkMode,
          networkProfile
        })
        assert.ok(yaml.includes(`image: ${release.dockerImage}`))
        assert.ok(yaml.includes('stop_grace_period: 30s'))
        assert.ok(yaml.includes('BSP_RUNTIME_MODE: embedded'))
        assert.ok(yaml.includes(`BSP_NETWORK_PROFILE: ${networkProfile}`))
        assert.ok(yaml.includes(`PUID: "${preset.puid}"`))
        assert.ok(yaml.includes(`PGID: "${preset.pgid}"`))
        assert.ok(yaml.includes(`- ${preset.dataPath}:/data`))
        if (networkMode === 'host') {
          assert.ok(yaml.includes('    network_mode: host'))
        } else {
          assert.ok(yaml.includes('    ports:'))
          assert.ok(yaml.includes('"10999-11004:10999-11004/udp"'))
        }
      }
    }
  }
  assert.ok(buildNasStartCommand('/vol1/1000/docker/bubbleshark').includes('mkdir -p "/vol1/1000/docker/bubbleshark" &&'))
  assert.throws(() => buildNasCompose(release, { platform: 'fnos', networkMode: 'host', networkProfile: 'cn', puid: 'abc' }))
  assert.throws(() => buildNasCompose(release, { platform: 'fnos', networkMode: 'host', networkProfile: 'cn', dataPath: '/data; rm -rf /' }))
  assert.throws(() => buildNasStartCommand('/bad path'))
})

test('Windows desktop download URLs and PowerShell verify command support cn and global profiles', () => {
  const plainVersion = release.version.slice(1)
  const cnUrls = buildWindowsDownloadUrls(release, 'cn')
  const globalUrls = buildWindowsDownloadUrls(release, 'global')
  const proxyPrefix = `${release.githubProxy.replace(/\/$/, '')}/https://`
  assert.equal(cnUrls.setupFileName, `BubbleSharkPanel-Setup-${plainVersion}-x64.exe`)
  assert.equal(cnUrls.portableFileName, `BubbleSharkPanel-Portable-${plainVersion}-x64.zip`)
  assert.ok(cnUrls.setupUrl.startsWith(proxyPrefix))
  assert.ok(cnUrls.portableUrl.startsWith(proxyPrefix))
  assert.ok(cnUrls.checksumsUrl.startsWith(proxyPrefix))
  assert.equal(globalUrls.setupUrl, release.windows.setupAsset)
  assert.equal(globalUrls.portableUrl, release.windows.portableAsset)
  assert.equal(globalUrls.checksumsUrl, release.windows.checksumsAsset)

  const verifyCmd = buildWindowsVerifyCommand(release)
  assert.ok(verifyCmd.includes(`Get-FileHash .\\BubbleSharkPanel-Setup-${plainVersion}-x64.exe -Algorithm SHA256`))
  assert.ok(verifyCmd.includes('SHA256SUMS-windows.txt'))

  assert.throws(() => buildWindowsDownloadUrls({
    ...release,
    windows: { ...release.windows, setupAsset: 'https://evil.example.com/setup.exe' }
  }, 'cn'))
  assert.throws(() => buildWindowsDownloadUrls({ ...release, githubProxy: 'https://example.com/$oops' }, 'cn'))
  assert.throws(() => buildWindowsVerifyCommand({ version: 'v1.0.0; calc' }))
})

test('parseChangelog extracts v1.3.0, v1.2.0, v1.1.0, v1.0.0 and v0.24.5 with accurate sections', () => {
  const entries = parseChangelog(changelogMd)
  const v130 = entries.find(item => item.version === 'v1.3.0')
  const v120 = entries.find(item => item.version === 'v1.2.0')
  const v110 = entries.find(item => item.version === 'v1.1.0')
  const v100 = entries.find(item => item.version === 'v1.0.0')
  const v0245 = entries.find(item => item.version === 'v0.24.5')
  assert.ok(v130 && v130.isStable && v130.sections.added.length >= 4)
  assert.ok(v120 && v120.isStable && v120.sections.added.length >= 3)
  assert.ok(v110 && v110.isStable && v110.sections.added.length >= 3 && v110.sections.changed.length >= 2)
  assert.ok(v100 && v100.isStable && v100.intro.length >= 2 && v100.sections.fixed.length >= 2)
  assert.ok(v0245 && !v0245.isStable && v0245.sections.changed.length >= 3 && v0245.sections.fixed.length >= 3)
})

test('createBaseline skips README logo img, requires Windows assets and fails on drifted defaults', () => {
  const htmlReadme = [
    '<p><img src="desktop/build/logo.png" alt="Logo" width="84" /></p>',
    '<p><img src="docs/assets/hero-desktop-workbench.png" alt="Preview" width="100%" /></p>',
    files['README.md'].toString('utf8')
  ].join('\n')
  const parsed = createBaseline(metadata, release.sourceRef, { ...files, 'README.md': Buffer.from(htmlReadme) })
  assert.ok(parsed.release.previewImage.endsWith('docs/assets/hero-desktop-workbench.png'))

  const missingWin = { ...metadata, assets: metadata.assets.filter(item => !item.name.endsWith('.exe')) }
  assert.throws(() => createBaseline(missingWin, release.sourceRef, files), /Release asset missing/)
  assert.throws(() => createBaseline({ ...metadata, prerelease: true }, release.sourceRef, files))
  const changed = { ...files, 'scripts/install.linux.sh': Buffer.from(files['scripts/install.linux.sh'].toString().replace(`PANEL_IMAGE_TAG:-${release.version}`, 'PANEL_IMAGE_TAG:-v0.0.0')) }
  assert.throws(() => createBaseline(metadata, release.sourceRef, changed), /differs from Release/)
  assert.throws(() => sectionText('# Docs\n\n## New name', 'Missing'), /section missing/)
})

test('command input rejects shell metacharacters and unavailable flags', () => {
  const options = { mode: 'docker', network: 'cn', openPanelPort: false, openDstPorts: false }
  assert.throws(() => buildInstallCommand({ ...release, version: 'v1.0.0; id' }, options))
  assert.throws(() => buildInstallCommand({ ...release, githubProxy: 'https://example.com/$oops' }, options))
  assert.throws(() => buildInstallCommand({ ...release, installerFlags: [] }, options), /does not support/)
})

test('Markdown code comments do not truncate generated FAQ sections', () => {
  const text = '# Docs\n\n## Install\n\n```bash\n# A shell comment\necho done\n```\n\nFollow-up.\n\n## Next\nOther'
  assert.equal(sectionText(text, 'Install'), '```bash\n# A shell comment\necho done\n```\n\nFollow-up.')
})
