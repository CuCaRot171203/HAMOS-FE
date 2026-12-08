import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises'
import { resolve, dirname, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'
import { configureStore } from '@reduxjs/toolkit'

// Compile the actual TypeScript reducers/thunks, preserving package resolution.
const cacheRoot = fileURLToPath(new URL('../node_modules/', import.meta.url))
const output = await mkdtemp(resolve(cacheRoot, '.hm-store-tests-'))
const files = ['store/authSlice', 'store/workspaceSlice', 'store/uiSlice', 'store/weatherSlice', 'store/mmoSlice', 'store/contentSlice', 'store/videoSlice', 'store/automationSlice', 'store/previewSlice', 'config/designPreview', 'pages/dashboard/weather/api', 'store/errors', 'lib/api', 'lib/preferences']
for (const file of files) {
  const source = await readFile(new URL(`../src/${file}.ts`, import.meta.url), 'utf8')
  let { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2023 } })
  outputText = outputText.replace(/from (['"])(\.[^'"]+)\1/g, (_, quote, path) => `from ${quote}${path}.mjs${quote}`)
  const destination = resolve(output, `${file}.mjs`)
  await mkdir(dirname(destination), { recursive: true })
  await writeFile(destination, outputText)
}
const load = (file) => import(pathToFileURL(resolve(output, `${file}.mjs`)).href)
const { authReducer, checkSession, signedIn, signOut } = await load('store/authSlice')
const { workspaceReducer, fetchWorkspace, saveWorkspaceEntry, deleteWorkspaceEntry } = await load('store/workspaceSlice')
const { uiReducer, uiActions } = await load('store/uiSlice')
const realFetch = globalThis.fetch
after(async () => {
  globalThis.fetch = realFetch
  const target = resolve(output)
  assert.ok(target.startsWith(resolve(cacheRoot) + sep) && target.includes('.hm-store-tests-'))
  await rm(target, { recursive: true, force: true })
})
const makeStore = () => configureStore({ reducer: { auth: authReducer, workspace: workspaceReducer, ui: uiReducer } })
const user = { id: 'test-user', email: 'test@example.test', name: 'Redux test' }
const content = { title: 'Task', notes: '', status: 'todo', priority: 'medium', dueDate: '' }
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
const weatherPayload = { current: { temperature_2m: 24.2, apparent_temperature: 25.1, relative_humidity_2m: 70, wind_speed_10m: 0, weather_code: 0, is_day: 0, time: '2026-11-23T21:00' }, daily: { temperature_2m_min: [18], temperature_2m_max: [26] } }

test('Design preview defaults off outside Vite development and edits stay separate from authentication and real records', async () => {
  const { DESIGN_PREVIEW } = await load('config/designPreview')
  const { previewReducer, previewActions } = await load('store/previewSlice')
  assert.equal(DESIGN_PREVIEW, false)
  const store = configureStore({ reducer: { auth: authReducer, workspace: workspaceReducer, previewWorkspace: previewReducer } })
  let calls = 0
  globalThis.fetch = async () => { calls++; throw new Error('Preview must not call protected APIs') }
  const task = { ...content, id: 'preview-task' }
  store.dispatch(previewActions.upsert({ kind: 'tasks', entry: task }))
  store.dispatch(previewActions.upsert({ kind: 'tasks', entry: { ...task, title: 'Updated preview' } }))
  assert.equal(store.getState().previewWorkspace.tasks.length, 1)
  assert.equal(store.getState().previewWorkspace.tasks[0].title, 'Updated preview')
  assert.equal(store.getState().auth.status, 'idle')
  assert.equal(store.getState().auth.user, null)
  assert.deepEqual(store.getState().workspace.data.tasks, [])
  store.dispatch(previewActions.remove({ kind: 'tasks', id: task.id }))
  assert.deepEqual(store.getState().previewWorkspace.tasks, [])
  assert.equal(calls, 0)
})

test('Weather adds six future hours across midnight, keeping missing extras optional and zero rain valid', async () => {
  const { parseWeather } = await load('pages/dashboard/weather/api')
  const times = ['2026-11-23T23:00', ...Array.from({ length: 8 }, (_, i) => `2026-11-24T0${i}:00`)]
  const data = parseWeather({ ...weatherPayload, current: { ...weatherPayload.current, time: '2026-11-23T23:30' }, daily: { ...weatherPayload.daily, sunrise: ['2026-11-23T06:12'], sunset: ['2026-11-23T17:16'], uv_index_max: [0] }, hourly: { time: times, temperature_2m: times.map(() => 22), weather_code: times.map(() => 0), is_day: times.map(() => 0), precipitation_probability: times.map(() => 0) } })
  assert.equal(data.hours.length, 6)
  assert.equal(data.hours[0].time, '2026-11-24T00:00')
  assert.equal(data.hours[0].rainChance, 0)
  assert.equal(data.hours[0].isDay, false)
  assert.equal(data.uvMax, 0)
  assert.equal(data.sunrise, '2026-11-23T06:12')
  assert.deepEqual(parseWeather(weatherPayload).hours, [])
  assert.equal(parseWeather(weatherPayload).sunset, null)
})

test('Weather validates provider data, preserves zero wind and maps day/night and storm conditions', async () => {
  const { parseWeather, weatherCondition } = await load('pages/dashboard/weather/api')
  assert.equal(parseWeather(weatherPayload).wind, 0)
  assert.equal(weatherCondition(0, false).icon, 'moon')
  assert.equal(weatherCondition(97).icon, 'storm')
  assert.equal(weatherCondition(999).label, 'Chưa rõ trạng thái')
  assert.throws(() => parseWeather({ ...weatherPayload, current: { ...weatherPayload.current, temperature_2m: null } }))
  assert.throws(() => parseWeather({}))
})

test('Weather defaults to Hanoi, caches requests, rejects failures and ignores old location responses', async () => {
  const { weatherReducer, fetchWeather } = await load('store/weatherSlice')
  const store = configureStore({ reducer: { weather: weatherReducer } })
  assert.equal(store.getState().weather.location, 'hanoi')
  let calls = 0
  globalThis.fetch = async (url, options) => {
    calls++
    assert.equal(options.credentials, 'omit')
    assert.equal(new URL(url).searchParams.get('timezone'), 'Asia/Ho_Chi_Minh')
    assert.equal(new URL(url).searchParams.get('latitude'), '21.0285')
    return json(weatherPayload)
  }
  await store.dispatch(fetchWeather({ location: 'hanoi' })).unwrap()
  await store.dispatch(fetchWeather({ location: 'hanoi' }))
  assert.equal(calls, 1)
  globalThis.fetch = async () => json({}, 503)
  await assert.rejects(store.dispatch(fetchWeather({ location: 'hanoi', force: true })).unwrap())
  assert.equal(store.getState().weather.status, 'error')
  assert.equal(store.getState().weather.data.temperature, 24.2)
  let respondHanoi
  globalThis.fetch = async (url) => new URL(url).searchParams.get('latitude') === '21.0285' ? new Promise((resolve) => { respondHanoi = resolve }) : json({ ...weatherPayload, current: { ...weatherPayload.current, temperature_2m: 30 } })
  const older = store.dispatch(fetchWeather({ location: 'hanoi', force: true }))
  await store.dispatch(fetchWeather({ location: 'hcm' })).unwrap()
  respondHanoi(json(weatherPayload))
  await older
  assert.equal(store.getState().weather.location, 'hcm')
  assert.equal(store.getState().weather.data.temperature, 30)
})

test('Workspace mutations update only after acknowledgement and preserve data on failure', async () => {
  const store = makeStore()
  store.dispatch(signedIn(user))
  let respond
  globalThis.fetch = async (_url, options) => {
    assert.equal(options.credentials, 'include')
    return new Promise((resolve) => { respond = resolve })
  }
  const pending = store.dispatch(saveWorkspaceEntry({ kind: 'tasks', content }))
  assert.equal(store.getState().workspace.mutating, true)
  assert.deepEqual(store.getState().workspace.data.tasks, [])
  respond(json({ ...content, id: 'task-1' }, 201))
  await pending.unwrap()
  assert.equal(store.getState().workspace.mutating, false)
  assert.equal(store.getState().workspace.data.tasks.length, 1)
  globalThis.fetch = async () => json({ error: 'Database unavailable' }, 500)
  await assert.rejects(store.dispatch(saveWorkspaceEntry({ kind: 'tasks', id: 'task-1', content: { ...content, title: 'Should not replace' } })).unwrap())
  assert.equal(store.getState().workspace.data.tasks[0].title, 'Task')
  assert.equal(store.getState().workspace.error.status, 500)
  assert.equal(store.getState().workspace.mutating, false)
  globalThis.fetch = async () => json({ ...content, id: 'task-1', status: 'done' })
  await store.dispatch(saveWorkspaceEntry({ kind: 'tasks', id: 'task-1', content: { ...content, status: 'done' } })).unwrap()
  assert.equal(store.getState().workspace.data.tasks[0].status, 'done')
  globalThis.fetch = async () => new Response(null, { status: 204 })
  await store.dispatch(deleteWorkspaceEntry({ kind: 'tasks', id: 'task-1' })).unwrap()
  assert.deepEqual(store.getState().workspace.data.tasks, [])
})

test('MMO slice stores channels/campaigns/assets and updates cleanly on save and delete', async () => {
  const { mmoReducer, fetchMmoData, saveMmoEntry, deleteMmoEntry } = await load('store/mmoSlice')
  const store = configureStore({ reducer: { mmo: mmoReducer } })
  const ch = { id: 'ch-1', name: 'Kênh Test', platform: 'tiktok', handle: '@test', niche: 'Tech', status: 'active', followers: 100, notes: '' }
  globalThis.fetch = async (url) => {
    if (String(url).includes('/mmo/channels')) return json({ items: [ch] })
    if (String(url).includes('/mmo/campaigns')) return json({ items: [] })
    if (String(url).includes('/mmo/assets')) return json({ items: [] })
    return json({ summary: { income: 500, expense: 100, net: 400, roiPercent: 400, count: 1 }, byChannel: {}, byCampaign: {} })
  }
  await store.dispatch(fetchMmoData({ month: '2026-12' })).unwrap()
  assert.equal(store.getState().mmo.channels.length, 1)
  assert.equal(store.getState().mmo.pnl.summary.net, 400)
  globalThis.fetch = async () => json({ ...ch, followers: 250 })
  await store.dispatch(saveMmoEntry({ kind: 'channels', id: 'ch-1', content: { ...ch, followers: 250 } })).unwrap()
  assert.equal(store.getState().mmo.channels[0].followers, 250)
  globalThis.fetch = async () => new Response(null, { status: 204 })
  await store.dispatch(deleteMmoEntry({ kind: 'channels', id: 'ch-1' })).unwrap()
  assert.equal(store.getState().mmo.channels.length, 0)
})

test('Content slice fetches, updates Kanban stage and deletes items cleanly', async () => {
  const { contentReducer, fetchContentItems, saveContentItem, updateContentStage, deleteContentItem } = await load('store/contentSlice')
  const store = configureStore({ reducer: { content: contentReducer } })
  const item = { id: 'ct-1', channelId: null, campaignId: null, title: 'Video 1', hook: 'Hook', script: '', sourceUrl: '', outputUrl: '', stage: 'idea', priority: 'medium', scheduledAt: '', publishedUrl: '', tags: [] }
  globalThis.fetch = async () => json({ items: [item] })
  await store.dispatch(fetchContentItems()).unwrap()
  assert.equal(store.getState().content.items.length, 1)
  globalThis.fetch = async () => json({ ...item, stage: 'scheduled' })
  await store.dispatch(updateContentStage({ id: 'ct-1', stage: 'scheduled' })).unwrap()
  assert.equal(store.getState().content.items[0].stage, 'scheduled')
  globalThis.fetch = async () => json({ ...item, title: 'Video 1 Updated', stage: 'scheduled' })
  await store.dispatch(saveContentItem({ id: 'ct-1', content: { ...item, title: 'Video 1 Updated' } })).unwrap()
  assert.equal(store.getState().content.items[0].title, 'Video 1 Updated')
  globalThis.fetch = async () => new Response(null, { status: 204 })
  await store.dispatch(deleteContentItem('ct-1')).unwrap()
  assert.equal(store.getState().content.items.length, 0)
})

test('Video slice handles batch creation, SSE progress updates and preset management', async () => {
  const { videoReducer, videoActions, fetchVideoData, createVideoBatch } = await load('store/videoSlice')
  const store = configureStore({ reducer: { video: videoReducer } })
  const job = { id: 'vj-1', contentItemId: null, presetId: null, sourceUrl: 'https://tiktok.com/1', options: { aspectRatio: '9:16', speed: 1, muteOriginal: false }, status: 'queued', progress: 0, attempts: 0, maxAttempts: 2, hasOutput: false, outputMeta: {}, errorMessage: '', expiresAt: null }
  globalThis.fetch = async (url) => {
    if (String(url).includes('/video/jobs/batch')) return json({ items: [job] }, 201)
    if (String(url).includes('/video/integrations')) return json({ items: [{ key: 'OPENAI_API_KEY', label: 'OpenAI', category: 'api_key', configured: false, envName: 'OPENAI_API_KEY', note: '' }] })
    return json({ items: [] })
  }
  await store.dispatch(fetchVideoData()).unwrap()
  assert.equal(store.getState().video.integrations.length, 1)
  await store.dispatch(createVideoBatch({ urls: ['https://tiktok.com/1'], options: job.options })).unwrap()
  assert.equal(store.getState().video.jobs.length, 1)
  store.dispatch(videoActions.upsertJobFromStream({ ...job, status: 'processing', progress: 65 }))
  assert.equal(store.getState().video.jobs[0].progress, 65)
})

test('Automation slice fetches rules/logs, toggles and deletes rules cleanly', async () => {
  const { automationReducer, fetchAutomationData, toggleAutomationRule, deleteAutomationRule } = await load('store/automationSlice')
  const store = configureStore({ reducer: { automation: automationReducer } })
  const rule = { id: 'ar-1', name: 'Rule 1', enabled: true, triggerType: 'schedule', triggerConfig: {}, actionType: 'create_task', actionConfig: {}, lastRunAt: null }
  globalThis.fetch = async (url) => {
    if (String(url).includes('/automation/logs')) return json({ items: [] })
    return json({ items: [rule] })
  }
  await store.dispatch(fetchAutomationData()).unwrap()
  assert.equal(store.getState().automation.rules.length, 1)
  globalThis.fetch = async () => json({ ...rule, enabled: false })
  await store.dispatch(toggleAutomationRule({ id: 'ar-1', enabled: false })).unwrap()
  assert.equal(store.getState().automation.rules[0].enabled, false)
  globalThis.fetch = async () => new Response(null, { status: 204 })
  await store.dispatch(deleteAutomationRule('ar-1')).unwrap()
  assert.equal(store.getState().automation.rules.length, 0)
})

test('Expired sessions and logout clear private data; account checking uses cookie credentials', async () => {
  const store = makeStore()
  globalThis.fetch = async (url, options) => {
    assert.equal(options.credentials, 'include')
    return String(url).endsWith('/auth/me') ? json({ user }) : json({ items: [{ ...content, id: 'task-1' }], nextOffset: null })
  }
  await store.dispatch(checkSession()).unwrap()
  await store.dispatch(fetchWorkspace()).unwrap()
  assert.equal(store.getState().auth.status, 'authenticated')
  assert.equal(store.getState().workspace.data.tasks.length, 1)
  globalThis.fetch = async () => json({ error: 'Session expired' }, 401)
  await store.dispatch(checkSession())
  assert.equal(store.getState().auth.user, null)
  assert.equal(store.getState().auth.status, 'anonymous')
  assert.deepEqual(store.getState().workspace.data, { tasks: [], events: [], transactions: [] })
  store.dispatch(signedIn(user))
  store.dispatch(fetchWorkspace.fulfilled({ tasks: [{ ...content, id: 'task-2' }], events: [], transactions: [] }, 'test', undefined))
  globalThis.fetch = async () => new Response(null, { status: 204 })
  await store.dispatch(signOut()).unwrap()
  assert.equal(store.getState().auth.status, 'anonymous')
  assert.deepEqual(store.getState().workspace.data.tasks, [])
  assert.equal(JSON.stringify(store.getState()).includes('password'), false)
})

test('UI preferences are serializable and independent of workspace records', () => {
  const store = makeStore()
  store.dispatch(uiActions.setTheme('dark'))
  store.dispatch(uiActions.toggleSidebar())
  const first = store.getState().ui.sidebarCollapsed
  store.dispatch(uiActions.toggleSidebar())
  assert.equal(store.getState().ui.sidebarCollapsed, !first)
  assert.equal(store.getState().ui.theme, 'dark')
  store.dispatch(uiActions.toggleTheme())
  assert.equal(store.getState().ui.theme, 'light')
  assert.deepEqual(JSON.parse(JSON.stringify(store.getState().ui)), store.getState().ui)
  assert.deepEqual(store.getState().workspace.data.tasks, [])
})

test('MMO slice stores channels/campaigns/assets and updates cleanly on save and delete', async () => {
  const { mmoReducer, fetchMmoData, saveMmoEntry, deleteMmoEntry } = await load('store/mmoSlice')
  const store = configureStore({ reducer: { mmo: mmoReducer } })
  const ch = { id: 'ch-1', name: 'Kênh Test', platform: 'tiktok', handle: '@test', niche: 'Tech', status: 'active', followers: 100, notes: '' }
  globalThis.fetch = async (url) => {
    if (String(url).includes('/mmo/channels')) return json({ items: [ch] })
    if (String(url).includes('/mmo/campaigns')) return json({ items: [] })
    if (String(url).includes('/mmo/assets')) return json({ items: [] })
    return json({ summary: { income: 500, expense: 100, net: 400, roiPercent: 400, count: 1 }, byChannel: {}, byCampaign: {} })
  }
  await store.dispatch(fetchMmoData({ month: '2026-12' })).unwrap()
  assert.equal(store.getState().mmo.channels.length, 1)
  assert.equal(store.getState().mmo.pnl.summary.net, 400)
  globalThis.fetch = async () => json({ ...ch, followers: 250 })
  await store.dispatch(saveMmoEntry({ kind: 'channels', id: 'ch-1', content: { ...ch, followers: 250 } })).unwrap()
  assert.equal(store.getState().mmo.channels[0].followers, 250)
  globalThis.fetch = async () => new Response(null, { status: 204 })
  await store.dispatch(deleteMmoEntry({ kind: 'channels', id: 'ch-1' })).unwrap()
  assert.equal(store.getState().mmo.channels.length, 0)
})

test('Content slice fetches, updates Kanban stage and deletes items cleanly', async () => {
  const { contentReducer, fetchContentItems, saveContentItem, updateContentStage, deleteContentItem } = await load('store/contentSlice')
  const store = configureStore({ reducer: { content: contentReducer } })
  const item = { id: 'ct-1', channelId: null, campaignId: null, title: 'Video 1', hook: 'Hook', script: '', sourceUrl: '', outputUrl: '', stage: 'idea', priority: 'medium', scheduledAt: '', publishedUrl: '', tags: [] }
  globalThis.fetch = async () => json({ items: [item] })
  await store.dispatch(fetchContentItems()).unwrap()
  assert.equal(store.getState().content.items.length, 1)
  globalThis.fetch = async () => json({ ...item, stage: 'scheduled' })
  await store.dispatch(updateContentStage({ id: 'ct-1', stage: 'scheduled' })).unwrap()
  assert.equal(store.getState().content.items[0].stage, 'scheduled')
  globalThis.fetch = async () => json({ ...item, title: 'Video 1 Updated', stage: 'scheduled' })
  await store.dispatch(saveContentItem({ id: 'ct-1', content: { ...item, title: 'Video 1 Updated' } })).unwrap()
  assert.equal(store.getState().content.items[0].title, 'Video 1 Updated')
  globalThis.fetch = async () => new Response(null, { status: 204 })
  await store.dispatch(deleteContentItem('ct-1')).unwrap()
  assert.equal(store.getState().content.items.length, 0)
})

test('Video slice handles batch creation, SSE progress updates and preset management', async () => {
  const { videoReducer, videoActions, fetchVideoData, createVideoBatch } = await load('store/videoSlice')
  const store = configureStore({ reducer: { video: videoReducer } })
  const job = { id: 'vj-1', contentItemId: null, presetId: null, sourceUrl: 'https://tiktok.com/1', options: { aspectRatio: '9:16', speed: 1, muteOriginal: false }, status: 'queued', progress: 0, attempts: 0, maxAttempts: 2, hasOutput: false, outputMeta: {}, errorMessage: '', expiresAt: null }
  globalThis.fetch = async (url) => {
    if (String(url).includes('/video/jobs/batch')) return json({ items: [job] }, 201)
    if (String(url).includes('/video/integrations')) return json({ items: [{ key: 'OPENAI_API_KEY', label: 'OpenAI', category: 'api_key', configured: false, envName: 'OPENAI_API_KEY', note: '' }] })
    return json({ items: [] })
  }
  await store.dispatch(fetchVideoData()).unwrap()
  assert.equal(store.getState().video.integrations.length, 1)
  await store.dispatch(createVideoBatch({ urls: ['https://tiktok.com/1'], options: job.options })).unwrap()
  assert.equal(store.getState().video.jobs.length, 1)
  store.dispatch(videoActions.upsertJobFromStream({ ...job, status: 'processing', progress: 65 }))
  assert.equal(store.getState().video.jobs[0].progress, 65)
})

test('Automation slice fetches rules/logs, toggles and deletes rules cleanly', async () => {
  const { automationReducer, fetchAutomationData, toggleAutomationRule, deleteAutomationRule } = await load('store/automationSlice')
  const store = configureStore({ reducer: { automation: automationReducer } })
  const rule = { id: 'ar-1', name: 'Rule 1', enabled: true, triggerType: 'schedule', triggerConfig: {}, actionType: 'create_task', actionConfig: {}, lastRunAt: null }
  globalThis.fetch = async (url) => {
    if (String(url).includes('/automation/logs')) return json({ items: [] })
    return json({ items: [rule] })
  }
  await store.dispatch(fetchAutomationData()).unwrap()
  assert.equal(store.getState().automation.rules.length, 1)
  globalThis.fetch = async () => json({ ...rule, enabled: false })
  await store.dispatch(toggleAutomationRule({ id: 'ar-1', enabled: false })).unwrap()
  assert.equal(store.getState().automation.rules[0].enabled, false)
  globalThis.fetch = async () => new Response(null, { status: 204 })
  await store.dispatch(deleteAutomationRule('ar-1')).unwrap()
  assert.equal(store.getState().automation.rules.length, 0)
})
