import { useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import type { Theme } from '../../features/theme/useTheme'
import { SceneFallback } from '../SceneBoundary'
import { sceneConfig } from '../config/scene'
import { DeveloperRig } from '../objects/DeveloperRig'

function SceneLifecycle({
  theme,
  running,
  reduced,
  mobile,
  onLost,
}: {
  theme: Theme
  running: boolean
  reduced: boolean
  mobile: boolean
  onLost: () => void
}) {
  const { gl, invalidate } = useThree()
  useEffect(() => {
    gl.setClearColor(sceneConfig.palettes[theme].background, 0)
    invalidate()
  }, [gl, invalidate, theme])
  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault()
      onLost()
    }
    gl.domElement.addEventListener('webglcontextlost', handler)
    return () => gl.domElement.removeEventListener('webglcontextlost', handler)
  }, [gl, onLost])
  useEffect(() => {
    if (!running || reduced) {
      invalidate()
      return
    }
    // Smooth typing and scroll transforms; lower the render budget on mobile.
    const timer = window.setInterval(invalidate, mobile ? 33 : 16)
    return () => clearInterval(timer)
  }, [running, reduced, mobile, invalidate])
  return null
}

export default function CraftScene({ theme, active }: { theme: Theme; active: boolean }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const mobile = useMediaQuery('(max-width: 767px)')
  const [visible, setVisible] = useState(!document.hidden)
  const [lost, setLost] = useState(false)
  const palette = sceneConfig.palettes[theme]
  useEffect(() => {
    const handler = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', handler)
    return () => document.removeEventListener('visibilitychange', handler)
  }, [])
  if (lost) return <SceneFallback />
  return (
    <Canvas
      shadows={!mobile}
      camera={mobile ? sceneConfig.mobileCamera : sceneConfig.camera}
      dpr={mobile ? 1 : sceneConfig.dpr}
      frameloop={visible && active ? 'demand' : 'never'}
      gl={{ alpha: true, antialias: !mobile, powerPreference: 'low-power' }}
      fallback={<SceneFallback />}
    >
      <SceneLifecycle
        theme={theme}
        running={visible && active}
        reduced={reduced}
        mobile={mobile}
        onLost={() => setLost(true)}
      />
      <ambientLight intensity={palette.light * 0.6} />
      <directionalLight
        position={[3, 7, 5]}
        intensity={palette.light}
        castShadow={!mobile}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.001}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[-4, -1, 3]} intensity={0.9} color={palette.detail} />
      <DeveloperRig theme={theme} reduced={reduced} mobile={mobile} />
    </Canvas>
  )
}
