import { useEffect, useRef } from 'react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import './CursorGlow.css'

export function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null)
  const enabled = useMediaQuery(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
  )

  useEffect(() => {
    const glow = glowRef.current
    if (!enabled || !glow) return

    let frame = 0
    let x = 0
    let y = 0

    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      x = event.clientX
      y = event.clientY
      if (frame) return
      frame = requestAnimationFrame(() => {
        glow.style.transform = `translate3d(${x}px, ${y}px, 0)`
        glow.dataset.visible = 'true'
        frame = 0
      })
    }

    const hide = () => {
      cancelAnimationFrame(frame)
      frame = 0
      delete glow.dataset.visible
    }

    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', hide)
      hide()
    }
  }, [enabled])

  return enabled ? <div ref={glowRef} className="cursor-glow" aria-hidden="true" /> : null
}
