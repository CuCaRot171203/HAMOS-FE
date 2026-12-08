import { useSyncExternalStore } from 'react'
function subscribe(callback: () => void) {
  window.addEventListener('scroll', callback, { passive: true })
  window.addEventListener('resize', callback)
  const observer = new ResizeObserver(callback)
  const main = document.getElementById('main')
  if (main) observer.observe(main)
  return () => {
    window.removeEventListener('scroll', callback)
    window.removeEventListener('resize', callback)
    observer.disconnect()
  }
}
export function useCharacterVisible() {
  return useSyncExternalStore(
    subscribe,
    () => {
      const experience = document.getElementById('experience')
      return !!experience && experience.getBoundingClientRect().top <= 120
    },
    () => false,
  )
}
