import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

export type GsapInstance = typeof gsap
export type ScrollTriggerConstructor = typeof ScrollTrigger
export type RefreshScrollTriggerFn = () => void

export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

  let refreshTimer: ReturnType<typeof setTimeout> | null = null
  let refreshRaf = 0

  const refreshScrollTrigger: RefreshScrollTriggerFn = () => {
    if (refreshTimer) clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      refreshTimer = null
      if (refreshRaf) cancelAnimationFrame(refreshRaf)
      refreshRaf = requestAnimationFrame(() => {
        refreshRaf = 0
        ScrollTrigger.refresh()
      })
    }, 120)
  }

  document.fonts?.ready.then(() => {
    refreshScrollTrigger()
  })

  if (document.readyState === 'complete') {
    refreshScrollTrigger()
  } else {
    window.addEventListener('load', refreshScrollTrigger, { once: true })
  }

  return {
    provide: {
      gsap,
      ScrollTrigger,
      refreshScrollTrigger
    }
  }
})
