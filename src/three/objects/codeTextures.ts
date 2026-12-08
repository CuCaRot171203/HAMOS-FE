import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Theme } from '../../features/theme/useTheme'
import { sceneConfig } from '../config/scene'

export function createCodeTexture(theme: Theme, kind: 'editor' | 'terminal' | 'modules') {
  const palette = sceneConfig.palettes[theme]
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = kind === 'editor' ? 680 : 620
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = palette.screen
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = palette.matcha
  ctx.fillRect(0, 0, canvas.width, 82)
  ctx.fillStyle = palette.yellow
  for (let index = 0; index < 3; index++) {
    ctx.beginPath()
    ctx.arc(36 + index * 28, 41, 7, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.font = '24px "IBM Plex Mono", monospace'
  ctx.fillStyle = palette.code
  ctx.fillText(
    kind === 'editor' ? 'src / App.tsx' : kind === 'terminal' ? 'terminal' : 'module graph',
    150,
    49,
  )
  if (kind === 'editor') {
    ctx.fillStyle = palette.matcha
    ctx.fillRect(0, 82, 64, 598)
    ctx.font = '26px "IBM Plex Mono", monospace'
    const lines = [
      ['import', ' { createRoot } from "react-dom"'],
      ['import', ' { Canvas } from "@react-three/fiber"'],
      ['', ''],
      ['export default function', ' Developer() {'],
      ['  const', ' ideas = useCraft()'],
      ['  return', ' ('],
      ['', '    <Experience>'],
      ['', '      <Code quality="considered" />'],
      ['', '      <Interaction accessible />'],
      ['', '      <Build from={ideas} />'],
      ['', '    </Experience>'],
      ['', '  )'],
      ['', '}'],
    ]
    lines.forEach(([keyword, rest], index) => {
      const y = 133 + index * 36
      ctx.fillStyle = palette.comment
      ctx.font = '20px "IBM Plex Mono", monospace'
      ctx.fillText(String(index + 1).padStart(2, '0'), 17, y)
      ctx.font = '26px "IBM Plex Mono", monospace'
      ctx.fillStyle = palette.yellow
      ctx.fillText(keyword, 93, y)
      ctx.fillStyle = palette.code
      ctx.fillText(rest, 93 + ctx.measureText(keyword).width, y)
    })
    ctx.fillStyle = palette.matcha
    ctx.fillRect(0, 632, 1024, 48)
    ctx.fillStyle = palette.code
    ctx.font = '21px "IBM Plex Mono", monospace'
    ctx.fillText('main   ◇   TypeScript                           UTF-8', 28, 663)
  } else if (kind === 'terminal') {
    const lines = [
      '$ npm run build',
      '',
      '> compile interfaces',
      '> connect modules',
      '> refine interactions',
      '',
      '✓ build complete',
      '  ready for the next idea.',
    ]
    ctx.font = '32px "IBM Plex Mono", monospace'
    lines.forEach((line, index) => {
      ctx.fillStyle = index === 0 ? palette.yellow : index === 6 ? palette.detail : palette.code
      ctx.fillText(line, 44, 146 + index * 51)
    })
  } else {
    ctx.strokeStyle = palette.detail
    ctx.lineWidth = 3
    const positions = [
      [510, 178],
      [260, 320],
      [760, 320],
      [510, 470],
    ]
    for (const [from, to] of [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ]) {
      ctx.beginPath()
      ctx.moveTo(...(positions[from] as [number, number]))
      ctx.lineTo(...(positions[to] as [number, number]))
      ctx.stroke()
    }
    positions.forEach(([x, y], index) => {
      ctx.fillStyle = palette.matcha
      ctx.fillRect(x - 105, y - 39, 210, 78)
      ctx.strokeStyle = palette.detail
      ctx.strokeRect(x - 105, y - 39, 210, 78)
      ctx.fillStyle = index === 3 ? palette.yellow : palette.code
      ctx.font = '27px "IBM Plex Mono", monospace'
      ctx.textAlign = 'center'
      ctx.fillText(['<App />', 'state', 'view', 'build'][index], x, y + 10)
    })
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
