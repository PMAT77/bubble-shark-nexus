export type NexusTheme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'bsp-nexus-theme'
const THEME_COLOR_MAP: Record<NexusTheme, string> = {
  light: '#f4f8fa',
  dark: '#07131c'
}

export function useTheme() {
  const theme = useState<NexusTheme>('bsp-theme', () => 'light')

  function applyTheme(next: NexusTheme, persist = true) {
    theme.value = next
    if (!import.meta.client) return
    if (next === 'dark') {
      document.documentElement.dataset.theme = 'dark'
    } else {
      delete document.documentElement.dataset.theme
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', THEME_COLOR_MAP[next])
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next)
      } catch {
        // Ignore storage restrictions in private mode
      }
    }
  }

  onMounted(() => {
    const initial: NexusTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
    if (theme.value !== initial) {
      theme.value = initial
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', THEME_COLOR_MAP[initial])
  })

  function toggleTheme() {
    applyTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  return {
    theme: readonly(theme),
    setTheme: applyTheme,
    toggleTheme
  }
}
