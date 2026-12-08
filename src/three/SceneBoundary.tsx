import { Component } from 'react'
import type { ReactNode } from 'react'
export function SceneFallback() {
  return (
    <div className="scene-fallback developer-fallback">
      <div className="fallback-editor">
        <span>src / App.tsx</span>
        <pre>{'export function Developer() {\n  return <Experience />\n}'}</pre>
      </div>
      <div className="fallback-terminal">
        <span>terminal</span>
        <pre>{'$ npm run build\n✓ compiled successfully'}</pre>
      </div>
      <div className="fallback-board">
        <span>{'</>'}</span>
      </div>
    </div>
  )
}
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <SceneFallback /> : this.props.children
  }
}
