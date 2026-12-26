import type { gsap } from 'gsap'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'

interface GsapNuxtApp {
  $gsap?: typeof gsap
  $ScrollTrigger?: typeof ScrollTrigger
  $refreshScrollTrigger?: () => void
}

let activeScrollTween: gsap.core.Tween | null = null
let removeInterruptListeners: (() => void) | null = null

function cancelActiveScroll() {
  if (activeScrollTween) {
    activeScrollTween.kill()
    activeScrollTween = null
  }
  if (removeInterruptListeners) {
    removeInterruptListeners()
    removeInterruptListeners = null
  }
}

/**
 * 跨 Pin 区域安全锚点跳转与防抖 ScrollTrigger 刷新工具。
 * 使用 behavior: 'instant' 逐帧推进，避免 html { scroll-behavior: smooth } 干扰 GSAP 缓动与定位。
 */
export function useSmoothAnchor() {
  const nuxtApp = useNuxtApp() as unknown as GsapNuxtApp

  function scheduleScrollTriggerRefresh() {
    if (!import.meta.client) return
    nuxtApp.$refreshScrollTrigger?.()
  }

  function scrollToY(targetY: number, duration = 0.65) {
    if (!import.meta.client) return
    const clampedTarget = Math.max(0, Math.round(targetY))
    cancelActiveScroll()

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !nuxtApp.$gsap) {
      window.scrollTo({ top: clampedTarget, behavior: reduced ? 'auto' : 'smooth' })
      return
    }

    const startY = window.scrollY
    if (Math.abs(clampedTarget - startY) < 2) {
      window.scrollTo({ top: clampedTarget, behavior: 'instant' })
      return
    }

    const onInterrupt = () => cancelActiveScroll()
    const onKeyInterrupt = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        cancelActiveScroll()
      }
    }
    window.addEventListener('wheel', onInterrupt, { passive: true, once: true })
    window.addEventListener('touchstart', onInterrupt, { passive: true, once: true })
    window.addEventListener('keydown', onKeyInterrupt, { passive: true })
    removeInterruptListeners = () => {
      window.removeEventListener('wheel', onInterrupt)
      window.removeEventListener('touchstart', onInterrupt)
      window.removeEventListener('keydown', onKeyInterrupt)
    }

    const state = { y: startY }
    activeScrollTween = nuxtApp.$gsap.to(state, {
      y: clampedTarget,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        window.scrollTo({ top: state.y, behavior: 'instant' })
      },
      onComplete: () => {
        window.scrollTo({ top: clampedTarget, behavior: 'instant' })
        cancelActiveScroll()
      }
    })
  }

  function scrollToAnchor(targetSelector: string, offsetY = 64) {
    if (!import.meta.client) return
    const id = targetSelector.startsWith('#') ? targetSelector.slice(1) : targetSelector
    if (!id) return

    nuxtApp.$ScrollTrigger?.refresh()

    const el = document.getElementById(id)
    if (!el) return

    const targetY = el.getBoundingClientRect().top + window.scrollY - offsetY
    scrollToY(targetY, 0.72)
  }

  return {
    scrollToAnchor,
    scrollToY,
    scheduleScrollTriggerRefresh
  }
}
