import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'
const source = await readFile(new URL('../src/pages/dashboard/routes.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const { isDashboardPath, resolveDashboardView, canonicalDashboardUrl } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`)

test('Direct dashboard URLs resolve to the correct section and reject unrelated routes', () => {
  for (const [path, view] of [['/dashboard', 'overview'], ['/work', 'tasks'], ['/timeline', 'events'], ['/finance', 'transactions'], ['/mmo', 'mmo'], ['/content', 'content'], ['/video-studio', 'video'], ['/automation', 'automation']]) {
    assert.equal(isDashboardPath(path), true)
    assert.equal(resolveDashboardView(path), view)
    assert.equal(resolveDashboardView(`${path}/`), view)
  }
  assert.equal(isDashboardPath('/login'), false)
  assert.equal(resolveDashboardView('/work-other'), null)
})

test('Old hash links migrate without breaking query strings or the skip-to-content anchor', () => {
  assert.equal(canonicalDashboardUrl('/dashboard', '', '#overview'), '/dashboard')
  assert.equal(canonicalDashboardUrl('/dashboard', '?filter=today', '#tasks'), '/work?filter=today')
  assert.equal(canonicalDashboardUrl('/dashboard', '', '#events'), '/timeline')
  assert.equal(canonicalDashboardUrl('/dashboard', '', '#transactions'), '/finance')
  assert.equal(canonicalDashboardUrl('/work/', '', '#dashboard-main'), '/work#dashboard-main')
  assert.equal(resolveDashboardView('/finance', '#events'), 'transactions')
})
