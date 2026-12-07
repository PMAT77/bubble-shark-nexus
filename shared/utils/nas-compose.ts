export type NasPlatformId = 'fnos' | 'synology' | 'ugreen' | 'zspace' | 'unraid' | 'generic'

export interface NasPlatformPreset {
  id: NasPlatformId
  name: string
  shortName: string
  puid: string
  pgid: string
  defaultNetwork: 'host' | 'bridge'
  dataPath: string
  hint: string
}

export interface NasComposeOptions {
  platform: NasPlatformId
  networkMode: 'host' | 'bridge'
  networkProfile: 'cn' | 'global'
  puid?: string
  pgid?: string
  dataPath?: string
  panelPort?: number
}

export const NAS_PLATFORMS: readonly NasPlatformPreset[] = [
  {
    id: 'fnos',
    name: '飞牛 fnOS',
    shortName: '飞牛',
    puid: '1000',
    pgid: '1001',
    defaultNetwork: 'host',
    dataPath: '/vol1/1000/docker/bubbleshark',
    hint: '首个管理员常为 PUID=1000、PGID=1001（Users 组，可用 SSH id 确认）；支持 host 模式并直接挂载 /vol1 本地存储池。'
  },
  {
    id: 'synology',
    name: '群晖 DSM 7.x',
    shortName: '群晖',
    puid: '1026',
    pgid: '100',
    defaultNetwork: 'host',
    dataPath: './data',
    hint: 'Container Manager 项目支持 host 模式；执行 id <用户名> 核对 uid/gid，并在 File Station 为挂载目录授权读写。'
  },
  {
    id: 'ugreen',
    name: '绿联 UGOS Pro',
    shortName: '绿联',
    puid: '1000',
    pgid: '1000',
    defaultNetwork: 'host',
    dataPath: './data',
    hint: '支持 network_mode: host；确保防火墙放行面板 TCP 端口与 DST UDP 端口（默认 10999 起）。'
  },
  {
    id: 'zspace',
    name: '极空间 ZOS',
    shortName: '极空间',
    puid: '1000',
    pgid: '1000',
    defaultNetwork: 'bridge',
    dataPath: './data',
    hint: '图形界面通常使用 bridge 端口映射，请提前映射连续 UDP 端口段（如 10999-11004）并保持容器内外端口一致。'
  },
  {
    id: 'unraid',
    name: 'Unraid',
    shortName: 'Unraid',
    puid: '99',
    pgid: '100',
    defaultNetwork: 'host',
    dataPath: '/mnt/user/appdata/bubbleshark',
    hint: '默认以 nobody:users（PUID=99、PGID=100）运行；建议挂载本地 SSD/HDD appdata 存储池目录。'
  },
  {
    id: 'generic',
    name: '通用 Linux NAS',
    shortName: '通用 NAS',
    puid: '1000',
    pgid: '1000',
    defaultNetwork: 'host',
    dataPath: './data',
    hint: '适用于支持 Docker Compose 的 x86_64 Linux NAS；请挂载本地 ext4 / btrfs / ZFS 目录，勿用 NFS / SMB。'
  }
]

const presetMap = new Map<NasPlatformId, NasPlatformPreset>(NAS_PLATFORMS.map(item => [item.id, item]))

export function getNasPlatform(id: NasPlatformId): NasPlatformPreset {
  const preset = presetMap.get(id)
  if (!preset) throw new Error(`Unsupported NAS platform: ${id}`)
  return preset
}

function validateDataPath(value: string): string {
  const trimmed = value.trim()
  if (!trimmed || /[\r\n"'`$\\;&|<>]/.test(trimmed) || /\s/.test(trimmed) || trimmed.includes(':')) {
    throw new Error('Invalid NAS data path')
  }
  return trimmed
}

function validateNumericId(value: string, label: string): string {
  const trimmed = value.trim()
  if (!/^\d{1,6}$/.test(trimmed)) throw new Error(`Invalid ${label}`)
  return trimmed
}

export function buildNasCompose(
  release: { dockerImage: string; adminUsername: string },
  options: NasComposeOptions
): string {
  if (!/^ghcr\.io\/[a-z0-9/_-]+:v\d+\.\d+\.\d+$/.test(release.dockerImage)) {
    throw new Error('Invalid Docker image reference')
  }
  if (!/^[a-zA-Z0-9_-]{2,32}$/.test(release.adminUsername)) {
    throw new Error('Invalid admin username')
  }
  if (!['host', 'bridge'].includes(options.networkMode)) {
    throw new Error('Unsupported NAS network mode')
  }
  if (!['cn', 'global'].includes(options.networkProfile)) {
    throw new Error('Unsupported network profile')
  }
  const preset = getNasPlatform(options.platform)
  const puid = validateNumericId(options.puid ?? preset.puid, 'PUID')
  const pgid = validateNumericId(options.pgid ?? preset.pgid, 'PGID')
  const dataPath = validateDataPath(options.dataPath ?? preset.dataPath)
  const port = options.panelPort ?? 9527
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid panel port')
  }

  const networkLines = options.networkMode === 'host'
    ? [
        `    network_mode: host              # ${preset.name} 推荐模式，无需逐条映射 DST UDP 端口`,
        `    # ports:`,
        `    #   - "${port}:${port}"`,
        `    #   - "10999-11004:10999-11004/udp"`
      ]
    : [
        `    # network_mode: host`,
        `    ports:`,
        `      - "${port}:${port}"               # 面板 Web 端口`,
        `      - "10999-11004:10999-11004/udp"  # DST 游戏与分片通信 UDP 端口（内外端口须一致）`
      ]

  return [
    `# BubbleSharkPanel · ${preset.name}（单容器 embedded 模式）`,
    `services:`,
    `  bubbleshark:`,
    `    image: ${release.dockerImage}`,
    `    container_name: bubblesharkpanel`,
    `    restart: unless-stopped`,
    ...networkLines,
    `    stop_grace_period: 30s          # 必须保留：停止容器时发送 c_shutdown(true) 存盘`,
    `    environment:`,
    `      TZ: Asia/Shanghai`,
    `      PUID: "${puid}"`,
    `      PGID: "${pgid}"`,
    `      BSP_RUNTIME_MODE: embedded    # 单容器直管进程，不挂载 docker.sock`,
    `      BSP_DATA_ROOT: /data          # 必须挂载 NAS 本地存储池，禁挂 NFS/SMB`,
    `      BSP_NETWORK_PROFILE: ${options.networkProfile}`,
    `      SERVER_PORT: "${port}"`,
    `      ADMIN_USERNAME: ${release.adminUsername}`,
    `      ADMIN_PASSWORD: ""            # 留空首启自动生成强密码并写入 /data/panel/admin-credentials.txt`,
    `      FORCE_PASSWORD_CHANGE: "0"`,
    `    volumes:`,
    `      - ${dataPath}:/data`
  ].join('\n')
}

export function buildNasStartCommand(dataPath: string): string {
  const safePath = validateDataPath(dataPath)
  return `mkdir -p "${safePath}" && docker compose -f docker-compose.nas.yml up -d`
}
