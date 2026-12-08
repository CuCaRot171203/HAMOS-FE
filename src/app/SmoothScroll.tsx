import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useMediaQuery } from '../hooks/useMediaQuery'

export function SmoothScroll() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      anchors: { force: true },
      prevent: (node) => !!node.closest('dialog'),
    })
    const updateDialogs = () => {
      if (document.querySelector('dialog[open]')) lenis.stop()
      else lenis.start()
    }
    const observer = new MutationObserver(updateDialogs)
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
    const updateVisibility = () => {
      if (document.hidden) lenis.stop()
      else updateDialogs()
    }
    document.addEventListener('visibilitychange', updateVisibility)
    const resumeBeforeMenuNavigation = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest('.mobile-menu[open] a[href^="#"]')
      )
        lenis.start()
    }
    document.addEventListener('click', resumeBeforeMenuNavigation, true)
    const jumpTo = (event: Event) => {
      const target = (event as CustomEvent<number>).detail
      if (Number.isFinite(target)) lenis.scrollTo(target, { immediate: true, force: true })
    }
    document.addEventListener('hamos:scroll-to', jumpTo)
    updateDialogs()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', updateVisibility)
      document.removeEventListener('click', resumeBeforeMenuNavigation, true)
      document.removeEventListener('hamos:scroll-to', jumpTo)
      lenis.destroy()
    }
  }, [reduced])
  return null
}
