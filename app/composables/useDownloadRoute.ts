export type DownloadRoute = 'cn' | 'global'
export type DeployMode = 'windows' | 'nas' | 'docker' | 'native'

/**
 * 全站共享下载网络线路（国内加速 / GitHub 直连）。
 */
export function useDownloadRoute() {
  return useState<DownloadRoute>('bsp-download-route', () => 'cn')
}

/**
 * 全站共享安装形态页签状态（用于 CTA 下拉跳转、安装台与收尾区联动）。
 */
export function useInstallMode() {
  return useState<DeployMode>('bsp-install-mode', () => 'windows')
}
