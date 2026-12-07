export function useAssetUrl(path: string): string {
  const config = useRuntimeConfig()
  const base = config.app.baseURL || '/'
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  const cleanPath = path.replace(/^\/+/, '')
  return `${normalizedBase}${cleanPath}`
}
