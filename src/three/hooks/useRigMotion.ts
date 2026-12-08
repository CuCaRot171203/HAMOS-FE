import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils } from 'three'
import type { Group } from 'three'
import { sceneConfig } from '../config/scene'

export function useRigMotion(reduced: boolean, mobile: boolean) {
  const root = useRef<Group>(null)
  const layers = useRef<Group>(null)
  const target = useRef({ ...sceneConfig.stages[0], rotation: [...sceneConfig.stages[0].rotation] })
  const spread = useRef(sceneConfig.stages[0].spread)
  const pointer = useRef({ x: 0, y: 0 })
  const compact = useRef(1)
  const { invalidate, viewport } = useThree()
  const fit = Math.min(1, viewport.width / 5.9)
  useEffect(() => {
    if (reduced) {
      invalidate()
      return
    }
    let positions: number[] = []
    let mounted = true
    const stages = sceneConfig.stages
    const update = () => {
      const introHeight = document.getElementById('introduction')?.clientHeight ?? innerHeight
      const progress = MathUtils.clamp(scrollY / Math.max(1, introHeight * 0.3), 0, 1)
      compact.current = 1 - 0.5 * MathUtils.smoothstep(progress, 0, 1)
      const point = scrollY + innerHeight * 0.25
      let index = positions.findLastIndex((position) => point >= position)
      index = Math.max(0, Math.min(index, stages.length - 1))
      const next = Math.min(index + 1, stages.length - 1)
      const amount = MathUtils.clamp(
        (point - positions[index]) / Math.max(1, positions[next] - positions[index]),
        0,
        1,
      )
      const a = stages[index],
        b = stages[next]
      target.current = {
        id: a.id,
        rotation: a.rotation.map((value, axis) => MathUtils.lerp(value, b.rotation[axis], amount)),
        spread: MathUtils.lerp(a.spread, b.spread, amount),
        scale: MathUtils.lerp(a.scale, b.scale, amount),
        x: MathUtils.lerp(a.x, b.x, amount),
      }
      invalidate()
    }
    const measure = () => {
      positions = stages.map(
        (stage) => (document.getElementById(stage.id)?.getBoundingClientRect().top ?? 0) + scrollY,
      )
      update()
    }
    const move = (event: PointerEvent) => {
      pointer.current = {
        x: event.clientX / innerWidth - 0.5,
        y: event.clientY / innerHeight - 0.5,
      }
      invalidate()
    }
    const reset = () => {
      pointer.current = { x: 0, y: 0 }
      invalidate()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.getElementById('main')!)
    document.fonts.ready.then(() => {
      if (mounted) measure()
    })
    measure()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', measure)
    if (!mobile) {
      window.addEventListener('pointermove', move, { passive: true })
      document.documentElement.addEventListener('pointerleave', reset)
    }
    return () => {
      mounted = false
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', measure)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
    }
  }, [reduced, mobile, invalidate])
  useFrame((_, delta) => {
    if (!root.current || !layers.current) return
    const desired = reduced ? sceneConfig.stages[0] : target.current
    const alpha = reduced ? 1 : 1 - Math.exp(-sceneConfig.damping * Math.min(delta, 0.1))
    const object = root.current
    const px = reduced || mobile ? 0 : pointer.current.x * 0.1
    const py = reduced || mobile ? 0 : pointer.current.y * 0.07
    object.rotation.x = MathUtils.lerp(object.rotation.x, desired.rotation[0] + py, alpha)
    object.rotation.y = MathUtils.lerp(object.rotation.y, desired.rotation[1] + px, alpha)
    object.rotation.z = MathUtils.lerp(object.rotation.z, desired.rotation[2], alpha)
    object.position.x = MathUtils.lerp(object.position.x, desired.x * fit, alpha)
    object.scale.setScalar(
      MathUtils.lerp(object.scale.x, desired.scale * fit * (reduced ? 1 : compact.current), alpha),
    )
    spread.current = MathUtils.lerp(spread.current, desired.spread, alpha)
    layers.current.children.forEach((layer, index) => {
      layer.position.z = (index - 1) * spread.current
    })
  })
  return { root, layers }
}
