import { useTranslation } from 'react-i18next'
import type { ProjectId } from './types'

const code = [
  'import { useState } from "react"',
  'import { Canvas } from "@react-three/fiber"',
  '',
  'export function Experience() {',
  '  const [ready, setReady] = useState(true)',
  '  return (',
  '    <main className="crafted">',
  '      <Canvas><DeveloperRig /></Canvas>',
  '      <Interface accessible />',
  '    </main>',
  '  )',
  '}',
]

export function ProjectArtwork({ id, title }: { id: ProjectId; title?: string }) {
  const { t } = useTranslation()
  return (
    <div className={`project-art developer-art dev-art-${id}`} aria-hidden="true">
      <div className="dev-window">
        <div className="dev-titlebar">
          <span className="dev-window-dots">
            <i />
            <i />
            <i />
          </span>
          <span>{title ?? t(`projects.${id}.title`)}</span>
          <span className="dev-file-type">
            {id === 'form' ? 'App.tsx' : id === 'matcha' ? 'api.client.ts' : 'workspace.tsx'}
          </span>
        </div>
        {id === 'form' ? (
          <div className="dev-editor-layout">
            <aside className="dev-explorer">
              <strong>HAMO$</strong>
              <span>src</span>
              <span>components</span>
              <span className="dev-active-file">App.tsx</span>
              <span>scene.tsx</span>
              <span>styles.css</span>
              <span>package.json</span>
              <b>TS</b>
            </aside>
            <div className="dev-code-pane">
              <div className="dev-editor-tab">
                App.tsx <span>×</span>
              </div>
              <pre>
                {code.map((line, index) => (
                  <div key={index}>
                    <span className="dev-line-number">{index + 1}</span>
                    <code>{line}</code>
                  </div>
                ))}
              </pre>
              <div className="dev-terminal">
                <span>~/hamos $ npm run build</span>
                <strong>✓ compiled successfully</strong>
              </div>
            </div>
            <div className="dev-live-preview">
              <span>localhost:8080</span>
              <div className="dev-preview-mark">{'</>'}</div>
              <b>
                Build.
                <br />
                Refine.
                <br />
                Ship.
              </b>
              <div className="dev-preview-lines">
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
        ) : id === 'matcha' ? (
          <div className="api-art-layout">
            <div className="api-route">
              <span>GET</span>
              <code>/api/v1/projects</code>
              <b>200 OK</b>
            </div>
            <div className="api-art-columns">
              <div className="api-response">
                <span>JSON</span>
                <pre>
                  {
                    '{\n  "status": "ready",\n  "data": {\n    "type": "project",\n    "stack": [\n      "React",\n      "TypeScript"\n    ]\n  }\n}'
                  }
                </pre>
              </div>
              <div className="api-graph">
                <span>REQUEST / RESPONSE</span>
                <svg viewBox="0 0 240 160" fill="none">
                  <path
                    className="api-grid"
                    d="M0 40h240M0 80h240M0 120h240M40 0v160M100 0v160M160 0v160M220 0v160"
                  />
                  <path
                    className="api-path"
                    d="M0 120h25l15-70 18 95 22-55 18 20h35l17-85 20 110 17-55h53"
                  />
                </svg>
                <div className="api-endpoints">
                  <code>/projects</code>
                  <code>/modules</code>
                  <code>/health</code>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="workspace-art-layout">
            <aside>
              <b>{'⌘'}</b>
              <span>main</span>
              <span>src</span>
              <span>ui</span>
              <span>lib</span>
            </aside>
            <div className="workspace-art-main">
              <div className="workspace-art-header">
                <strong>orbit / workspace</strong>
                <code>git:main</code>
              </div>
              <div className="workspace-art-board">
                {['backlog', 'in progress', 'ready'].map((column, index) => (
                  <div key={column}>
                    <span>{column}</span>
                    {['interface.tsx', 'useProject.ts', 'tokens.css']
                      .slice(0, 3 - index)
                      .map((file, row) => (
                        <div className="workspace-art-task" key={file}>
                          <code>{file}</code>
                          <i style={{ width: `${45 + row * 15}%` }} />
                          <b>{index === 2 ? '✓' : '{ }'}</b>
                        </div>
                      ))}
                  </div>
                ))}
              </div>
              <div className="workspace-art-footer">{'<ProjectProvider>   →   <Workspace />'}</div>
            </div>
          </div>
        )}
        <div className="dev-art-status">
          <span>main</span>
          <span>{t('preview')}</span>
          <span>TypeScript</span>
        </div>
      </div>
    </div>
  )
}
