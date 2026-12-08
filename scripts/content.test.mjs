import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import ts from 'typescript'

async function loadTypeScript(relativePath) {
  const source = await readFile(new URL(relativePath, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext },
  })
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
}
const { vi } = await loadTypeScript('../src/i18n/locales/vi.ts')
const { en } = await loadTypeScript('../src/i18n/locales/en.ts')
const { projects } = await loadTypeScript('../src/features/projects/data.ts')

function leaves(value, prefix = '') {
  return Object.entries(value).flatMap(([key, item]) => {
    const path = `${prefix}${key}`
    return typeof item === 'object' ? leaves(item, `${path}.`) : [[path, item]]
  })
}
test('Every Vietnamese content key has nonempty English content, including list items', () => {
  assert.deepEqual(
    leaves(vi)
      .map(([key]) => key)
      .sort(),
    leaves(en)
      .map(([key]) => key)
      .sort(),
  )
  for (const locale of [vi, en])
    for (const [key, value] of leaves(locale)) {
      assert.equal(typeof value, 'string', key)
      assert.ok(value.trim().length > 0, key)
    }
})
test('Every project has localized detail content and a unique stable ID', () => {
  assert.equal(new Set(projects.map((project) => project.id)).size, projects.length)
  assert.equal(projects.filter((project) => project.featured).length, 1)
  for (const project of projects) {
    assert.equal(project.kind, 'concept')
    assert.ok(project.technologies.length > 0)
    for (const locale of [vi, en]) {
      assert.ok(locale.projects[project.id]?.title)
      assert.ok(locale.projects[project.id]?.description)
      assert.ok(locale.projects[project.id]?.scope)
    }
  }
})
function luminance(hex) {
  const expanded =
    hex.length === 4 ? `#${[...hex.slice(1)].map((char) => char + char).join('')}` : hex
  const channels = expanded
    .slice(1)
    .match(/../g)
    .map((channel) => parseInt(channel, 16) / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}
test('Every skill has localized details and each film has bundled video and poster assets', async () => {
  const source = await readFile(new URL('../src/config/technologies.ts', import.meta.url), 'utf8')
  const names = [...source.matchAll(/name: '([^']+)'/g)].map((match) => match[1])
  assert.ok(names.length > 0)
  for (const name of names) {
    const key = name.replace(/[^a-z0-9]/gi, '').toLowerCase()
    for (const locale of [vi, en]) assert.ok(locale.technologyDetails[key]?.trim(), name)
  }
  for (const chapter of ['frontend', 'backend', 'cloud']) {
    const video = await readFile(new URL(`../public/media/skills/${chapter}.mp4`, import.meta.url))
    const poster = await readFile(new URL(`../public/media/skills/${chapter}.jpg`, import.meta.url))
    assert.equal(video.subarray(4, 8).toString(), 'ftyp', chapter)
    assert.equal(poster.subarray(0, 2).toString('hex'), 'ffd8', chapter)
  }
})
test('Semantic text/background pairs meet WCAG AA for normal text in both themes', async () => {
  const css = await readFile(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
  const blocks = [...css.matchAll(/:root[^{}]*\{([^}]+)\}/g)].map((match) =>
    Object.fromEntries(
      [...match[1].matchAll(/(--[\w-]+):\s*(#[\da-f]+)/gi)].map((entry) => [entry[1], entry[2]]),
    ),
  )
  assert.equal(blocks.length, 2)
  for (const tokens of [blocks[0], { ...blocks[0], ...blocks[1] }]) {
    for (const [foreground, background] of [
      ['--text', '--bg'],
      ['--muted', '--bg'],
      ['--muted', '--surface'],
      ['--brand-emphasis', '--bg'],
      ['--on-brand', '--brand'],
      ['--on-accent', '--accent'],
    ]) {
      const values = [luminance(tokens[foreground]), luminance(tokens[background])].sort(
        (a, b) => b - a,
      )
      assert.ok((values[0] + 0.05) / (values[1] + 0.05) >= 4.5, `${foreground} / ${background}`)
    }
  }
})
