import { lazy, Suspense } from 'react'
import type { Theme } from '../features/theme/useTheme'
import { SceneBoundary, SceneFallback } from './SceneBoundary'
import { useCharacterVisible } from '../hooks/useCharacterVisible'
const CraftScene = lazy(() => import('./scene/CraftScene'))

export function SceneStage({ theme }: { theme: Theme }) {
  const visible = useCharacterVisible()
  return (
    <div
      className={`scene-shell scene-overlay character-dock ${visible ? 'is-visible' : ''}`}
      aria-hidden="true"
    >
      <SceneBoundary>
        <Suspense fallback={<SceneFallback />}>
          <CraftScene theme={theme} active={visible} />
        </Suspense>
      </SceneBoundary>
    </div>
  )
}
