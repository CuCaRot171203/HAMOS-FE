import { useEffect, useMemo, useState, type MouseEvent } from 'react'
import dayjs from 'dayjs'
import type { Kind, Entry, Task, Transaction } from '../../lib/api'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { checkSession, sessionExpired } from '../../store/authSlice'
import { fetchWorkspace, saveWorkspaceEntry, deleteWorkspaceEntry } from '../../store/workspaceSlice'
import { uiActions } from '../../store/uiSlice'
import { toStoreError } from '../../store/errors'
import { DESIGN_PREVIEW, designPreviewUser } from '../../config/designPreview'
import { previewActions } from '../../store/previewSlice'
import { HMButton, HMCard, HMInput, HMSelect, HMDatePicker, HMTable, HMTag, HMConfirmDrawer, HMSidebar, HMTopbar, HMIcon as DashboardIcon, HMEmpty as Empty, HMStatCard as Stat, HMSectionHeader as PanelTitle } from '../../common'
import { ResourceDrawer } from './components/ResourceDrawer'
import { Cashflow } from './components/Cashflow'
import { AccountDrawer } from './components/AccountDrawer'
import { WeatherWidget } from './components/WeatherWidget'
import { MmoPage } from './components/MmoPage'
import { ContentBoardPage } from './components/ContentBoardPage'
import { VideoStudioPage } from './components/VideoStudioPage'
import { AutomationPage } from './components/AutomationPage'
import { fetchMmoData } from '../../store/mmoSlice'
import { fetchContentItems } from '../../store/contentSlice'
import { canonicalDashboardUrl, dashboardPaths, resolveDashboardView, type DashboardView } from './routes'
import { dayKey, money, dateLabel, timeLabel } from './utils'
import type { Theme } from '../../features/theme/useTheme'
import logo from '../../assets/images/LOGO.png'
import './dashboard.css'
import './apple-glass.css'

type View = DashboardView
const views: { id: View; title: string; caption: string }[] = [
  { id: 'overview', title: 'Tổng quan', caption: 'Một góc nhìn rõ ràng cho ngày của bạn.' },
  { id: 'tasks', title: 'Công việc', caption: 'Từng việc nhỏ, một bước tiến xa.' },
  { id: 'events', title: 'Timeline', caption: 'Dành thời gian cho những điều quan trọng.' },
  { id: 'transactions', title: 'Tài chính', caption: 'Theo dõi dòng tiền, chủ động với kế hoạch.' },
  { id: 'mmo', title: 'Kênh & MMO', caption: 'Quản lý kênh, chiến dịch, tài nguyên và P&L.' },
  { id: 'content', title: 'Content Board', caption: 'Quản lý vòng đời sản xuất và lịch đăng video.' },
  { id: 'video', title: 'Video Pipeline', caption: 'Kéo, cắt ghép và render video hàng loạt theo hàng đợi.' },
  { id: 'automation', title: 'Tự động hóa', caption: 'Kết nối Trigger & Action chạy nền 24/24.' },
]
const names: Record<Kind, string> = { tasks: 'công việc', events: 'lịch hẹn', transactions: 'giao dịch' }
const statuses = { todo: 'Cần làm', doing: 'Đang làm', done: 'Hoàn thành' }
const priorities = { low: 'Thấp', medium: 'Vừa', high: 'Cao' }
function currentView(): View { return resolveDashboardView(window.location.pathname, window.location.hash) || 'overview' }
function withoutId(entry: Entry) { const { id: _id, ...content } = entry; return content }

export function Dashboard({ theme, toggleTheme }: { theme: Theme; toggleTheme: () => void }) {
  const [view, setView] = useState<View>(currentView)
  const dispatch = useAppDispatch()
  const auth = useAppSelector((state) => state.auth)
  const workspace = useAppSelector((state) => state.workspace)
  const previewData = useAppSelector((state) => state.previewWorkspace)
  const sidebarCollapsed = useAppSelector((state) => state.ui.sidebarCollapsed)
  const user = DESIGN_PREVIEW ? designPreviewUser : auth.user
  const data = DESIGN_PREVIEW ? previewData : workspace.data
  const loading = !DESIGN_PREVIEW && (auth.status === 'idle' || auth.status === 'loading' || (auth.status === 'authenticated' && ['idle', 'loading'].includes(workspace.status)))
  const saving = !DESIGN_PREVIEW && (workspace.mutating || auth.signingOut)
  const [actionError, setError] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const error = actionError || (DESIGN_PREVIEW ? '' : auth.error?.message || workspace.error?.message || '')
  const [query, setQuery] = useState('')
  const [month, setMonth] = useState(() => dayKey().slice(0, 7))
  const [type, setType] = useState('all')
  const [editor, setEditor] = useState<{ kind: Kind; entry?: Entry } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ kind: Kind; entry: Entry } | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const selected = views.find((item) => item.id === view)!
  const today = dayKey()

  useEffect(() => {
    const change = () => {
      const canonical = canonicalDashboardUrl(window.location.pathname, window.location.search, window.location.hash)
      if (canonical && canonical !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.replaceState(null, '', canonical)
      setView(currentView()); setQuery(''); setEditor(null); setDeleteTarget(null); setAccountOpen(false)
    }
    change()
    window.addEventListener('hashchange', change)
    window.addEventListener('popstate', change)
    return () => { window.removeEventListener('hashchange', change); window.removeEventListener('popstate', change) }
  }, [])
  useEffect(() => { document.title = `${selected.title} — HAMO$ Dashboard` }, [selected.title])
  useEffect(() => {
    if (!DESIGN_PREVIEW && auth.status === 'idle') void dispatch(checkSession())
  }, [auth.status, dispatch])
  const mmoStatus = useAppSelector((state) => state.mmo.status)
  const contentState = useAppSelector((state) => state.content)
  useEffect(() => {
    if (!DESIGN_PREVIEW && auth.status === 'authenticated' && workspace.status === 'idle') void dispatch(fetchWorkspace())
  }, [auth.status, workspace.status, dispatch])
  useEffect(() => {
    if (!DESIGN_PREVIEW && auth.status === 'authenticated' && mmoStatus === 'idle' && (view === 'mmo' || view === 'transactions' || view === 'content')) {
      void dispatch(fetchMmoData({ month }))
    }
  }, [auth.status, mmoStatus, view, month, dispatch])
  useEffect(() => {
    if (!DESIGN_PREVIEW && auth.status === 'authenticated' && contentState.status === 'idle' && (view === 'content' || view === 'events' || view === 'overview')) {
      void dispatch(fetchContentItems())
    }
  }, [auth.status, contentState.status, view, dispatch])
  useEffect(() => {
    if (DESIGN_PREVIEW) return
    if (auth.status === 'anonymous') window.location.replace('/login')
    if (workspace.error?.status === 401) dispatch(sessionExpired())
  }, [auth.status, workspace.error?.status, dispatch])
  async function reload() {
    setError('')
    if (DESIGN_PREVIEW) return
    const action = await dispatch(checkSession())
    if (checkSession.fulfilled.match(action)) void dispatch(fetchWorkspace())
  }
  function handleError(cause: unknown) {
    const failure = toStoreError(cause)
    if (failure.status === 401) dispatch(sessionExpired())
    setError(failure.message)
    return failure.message
  }
  async function save(kind: Kind, content: object, id?: string) {
    if (DESIGN_PREVIEW) {
      dispatch(previewActions.upsert({ kind, entry: { ...content, id: id || crypto.randomUUID() } as Entry }))
      setError(''); setEditor(null)
      return
    }
    try {
      await dispatch(saveWorkspaceEntry({ kind, content, id })).unwrap()
      setError(''); setEditor(null)
    } catch (cause) { throw new Error(handleError(cause)) }
  }
  async function remove(kind: Kind, entry: Entry) {
    if (DESIGN_PREVIEW) {
      dispatch(previewActions.remove({ kind, id: entry.id }))
      setError(''); setDeleteTarget(null)
      return
    }
    try {
      await dispatch(deleteWorkspaceEntry({ kind, id: entry.id })).unwrap()
      setError(''); setDeleteTarget(null)
    } catch (cause) { setDeleteError(handleError(cause)) }
  }

  const transactions = data.transactions.filter((item) => item.date.startsWith(month))
  const income = transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
  const expense = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
  const balance = data.transactions.reduce((sum, item) => sum + (item.type === 'income' ? item.amount : -item.amount), 0)
  const pending = data.tasks.filter((item) => item.status !== 'done')
  const overdue = pending.filter((item) => item.dueDate && item.dueDate < today)
  const matches = (item: Entry) => `${item.title} ${item.notes} ${'category' in item ? item.category : ''}`.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi'))
  const tasks = data.tasks.filter(matches)
  const timeline = useMemo(() => [
    ...data.events.map((item) => ({ id: item.id, title: item.title, date: dayKey(new Date(item.startsAt)), time: `${timeLabel(item.startsAt)} – ${timeLabel(item.endsAt)}`, notes: item.notes, kind: 'events' as Kind, entry: item as Entry | null, isContent: false })),
    ...data.tasks.filter((item) => item.dueDate).map((item) => ({ id: item.id, title: item.title, date: item.dueDate, time: statuses[item.status], notes: item.notes, kind: 'tasks' as Kind, entry: item as Entry | null, isContent: false })),
    ...contentState.items.filter((item) => item.stage === 'scheduled' && item.scheduledAt).map((item) => ({ id: `content-${item.id}`, title: item.title, date: dayKey(new Date(item.scheduledAt)), time: `${timeLabel(item.scheduledAt)} · Video`, notes: item.hook, kind: 'events' as Kind, entry: null as Entry | null, isContent: true })),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)), [data.events, data.tasks, contentState.items])

  const actions = (kind: Kind, entry: Entry) => <div className="dash-row-actions">
    <HMButton type="text" disabled={saving} onClick={() => setEditor({ kind, entry })} aria-label={`Sửa ${entry.title}`}>Sửa</HMButton>
    <HMButton type="text" disabled={saving} className="dash-delete" onClick={() => { setDeleteError(''); setDeleteTarget({ kind, entry }) }} aria-label={`Xóa ${entry.title}`}>Xóa</HMButton>
  </div>
  const taskCard = (task: Task) => <article className="dash-task" key={task.id}>
    <div className="dash-task-top"><HMTag className={`dash-priority ${task.priority}`}>Ưu tiên {priorities[task.priority].toLowerCase()}</HMTag>{actions('tasks', task)}</div>
    <h3>{task.title}</h3>{task.notes && <p>{task.notes}</p>}
    <div className="dash-task-bottom"><span className={task.dueDate && task.dueDate < today && task.status !== 'done' ? 'dash-danger' : ''}>{task.dueDate ? dateLabel(task.dueDate) : 'Chưa có hạn'}</span>
      <HMSelect<Task['status']> aria-label={`Trạng thái ${task.title}`} value={task.status} disabled={saving}
        onChange={(status) => void save('tasks', { ...withoutId(task), status }, task.id).catch(() => {})}
        options={Object.entries(statuses).map(([value, label]) => ({ value: value as Task['status'], label }))} />
    </div>
  </article>

  function navigate(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return
    const link = event.target.closest<HTMLAnchorElement>('a[href]')
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
    const url = new URL(link.href)
    const next = resolveDashboardView(url.pathname)
    if (url.origin !== window.location.origin || !next || url.hash) return
    event.preventDefault()
    if (window.location.pathname !== dashboardPaths[next]) window.history.pushState(null, '', dashboardPaths[next])
    setView(next); setQuery(''); setEditor(null); setDeleteTarget(null); setAccountOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('dashboard-main')?.focus({ preventScroll: true })
  }
  return <div className={`dashboard ${sidebarCollapsed ? 'is-sidebar-collapsed' : ''}`} onClick={navigate}>
    <a className="skip-link" href="#dashboard-main">Chuyển đến nội dung</a>
    <HMSidebar items={views.map((item) => ({ ...item, href: dashboardPaths[item.id], count: item.id === 'tasks' ? pending.length : undefined }))} active={view} collapsed={sidebarCollapsed} logo={logo}
      onToggle={() => dispatch(uiActions.toggleSidebar())} />
    <div className="dash-body">
      <HMTopbar name={user?.name} theme={theme} onToggleTheme={toggleTheme} onAccountClick={() => setAccountOpen(true)} accountOpen={accountOpen} />
      {accountOpen && <AccountDrawer onClose={() => setAccountOpen(false)} />}
      <main id="dashboard-main" tabIndex={-1} className="dash-content">
        <div className={`dash-page-heading ${view !== 'overview' ? 'compact' : ''}`}><div><p className="dash-eyebrow"><DashboardIcon name="events" />{new Intl.DateTimeFormat('vi-VN', { dateStyle: 'full', timeZone: 'Asia/Bangkok' }).format(new Date())}</p><h1>{view === 'overview' ? `Chào ${user?.name || 'bạn'}, chúc bạn một ngày hiệu quả.` : selected.title}</h1><p>{view === 'overview' ? 'Một nơi để sắp xếp công việc, dành thời gian và chăm sóc tài chính của bạn.' : selected.caption}</p></div>
          {view !== 'mmo' && view !== 'content' && view !== 'video' && view !== 'automation' && <HMButton type="primary" className="dash-primary" disabled={loading || !user || saving} onClick={() => setEditor({ kind: view === 'overview' ? 'tasks' : view })}><DashboardIcon name="plus" />Thêm {view === 'overview' ? 'công việc' : names[view]}</HMButton>}
        </div>
        {error && <div className="dash-alert" role="alert">{error}<HMButton onClick={() => void reload()}>Tải lại</HMButton></div>}
        {loading ? <div className="dash-loading" role="status">Đang tải không gian cá nhân…</div> : !user ? <div className="dash-empty">Chưa tải được tài khoản. Kiểm tra kết nối và chọn tải lại.</div> : <>
          {view === 'overview' && <WeatherWidget />}
          {(view === 'overview' || view === 'transactions') && <>
            <div className="dash-period"><span><DashboardIcon name="transactions" /><strong>Tổng quan tài chính</strong></span><label>Tháng <HMDatePicker picker="month" format="MM/YYYY" allowClear={false} value={dayjs(`${month}-01`)} onChange={(value) => { if (value) setMonth(value.format('YYYY-MM')) }} /></label></div>
            <div className="dash-stats">
              <Stat icon={<DashboardIcon name="transactions" />} label="Số dư đã ghi nhận" value={money(balance)} note="Tổng thu − tổng chi từ trước đến nay" prominent />
              <Stat icon={<DashboardIcon name="income" />} label="Thu nhập trong tháng" value={money(income)} note={`${transactions.filter((item) => item.type === 'income').length} khoản thu đã ghi nhận`} />
              <Stat icon={<DashboardIcon name="expense" />} label="Chi tiêu trong tháng" value={money(expense)} note={`${transactions.filter((item) => item.type === 'expense').length} khoản chi đã ghi nhận`} />
              <Stat icon={<DashboardIcon name={view === 'overview' ? 'tasks' : 'income'} />} label={view === 'overview' ? 'Công việc đang mở' : 'Chênh lệch tháng'} value={view === 'overview' ? String(pending.length).padStart(2, '0') : money(income - expense)} note={view === 'overview' ? `${overdue.length} quá hạn · ${data.tasks.filter((item) => item.status === 'done').length} hoàn thành` : 'Thu nhập − chi tiêu trong tháng'} />
            </div>
          </>}

          {view === 'overview' && <>
            <div className="dash-overview-grid"><HMCard className="dash-panel"><PanelTitle title="Việc cần tập trung" subtitle={`${pending.length} công việc chưa hoàn thành`} href={dashboardPaths.tasks} />
              {pending.length ? <div className="dash-focus-list">{[...pending].sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999')).slice(0, 4).map(taskCard)}</div> : <Empty title="Một khởi đầu rõ ràng." text="Thêm công việc đầu tiên và chia nhỏ những điều bạn muốn làm." onClick={() => setEditor({ kind: 'tasks' })} action="Thêm công việc" />}
            </HMCard><HMCard className="dash-panel"><PanelTitle title="Sắp tới trong lịch" subtitle="Lịch hẹn và hạn hoàn thành công việc" href={dashboardPaths.events} />
              {timeline.filter((item) => item.date >= today && !(item.entry && 'status' in item.entry && item.entry.status === 'done')).length ? <div className="dash-agenda">{timeline.filter((item) => item.date >= today && !(item.entry && 'status' in item.entry && item.entry.status === 'done')).slice(0, 5).map((item) => <HMButton key={item.id} className="dash-agenda-item" onClick={() => { if (item.entry) setEditor({ kind: item.kind, entry: item.entry }); else { if (window.location.pathname !== dashboardPaths.content) window.history.pushState(null, '', dashboardPaths.content); setView('content') } }}><span className="dash-agenda-date">{dateLabel(item.date).slice(0, 5)}</span><span><strong>{item.title}</strong><small>{item.time}{item.isContent ? '' : ` · ${names[item.kind]}`}</small></span></HMButton>)}</div> : <Empty title="Lịch của bạn đang trống." text="Dành một khoảng thời gian cho kế hoạch tiếp theo." onClick={() => setEditor({ kind: 'events' })} action="Thêm lịch hẹn" />}
            </HMCard></div>
            <div className="dash-overview-grid"><HMCard className="dash-panel"><PanelTitle title="Dòng tiền 6 tháng" subtitle="Thu nhập và chi tiêu theo tháng · VNĐ" /><Cashflow transactions={data.transactions} month={month} /></HMCard>
              <HMCard className="dash-panel"><PanelTitle title="Giao dịch gần đây" subtitle="Các khoản thu, chi vừa ghi nhận" href={dashboardPaths.transactions} />{data.transactions.length ? <div className="dash-recent">{[...data.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((item) => <div key={item.id}><span className={`dash-money-icon ${item.type}`}>{item.type === 'income' ? '+' : '−'}</span><span><strong>{item.title}</strong><small>{item.category} · {dateLabel(item.date)}</small></span><b className={item.type === 'income' ? 'dash-positive' : ''}>{item.type === 'income' ? '+' : '−'}{money(item.amount)}</b></div>)}</div> : <Empty title="Bắt đầu từ khoản đầu tiên." text="Ghi lại thu nhập hoặc chi tiêu để nhìn rõ dòng tiền của bạn." onClick={() => setEditor({ kind: 'transactions' })} action="Thêm giao dịch" />}</HMCard></div>
          </>}

          {view !== 'overview' && view !== 'mmo' && view !== 'content' && view !== 'video' && view !== 'automation' && <div className="dash-toolbar"><HMInput className="dash-search-input" prefix={<DashboardIcon name="focus" />} allowClear aria-label={`Tìm ${selected.title}`} placeholder={`Tìm ${selected.title.toLowerCase()}…`} value={query} onChange={(event) => setQuery(event.target.value)} /><span>{data[view].length} {names[view]}</span>{view === 'transactions' && <HMSelect aria-label="Lọc loại giao dịch" value={type} onChange={setType} options={[{ value: 'all', label: 'Tất cả thu / chi' }, { value: 'income', label: 'Thu nhập' }, { value: 'expense', label: 'Chi tiêu' }]} />}</div>}

          {view === 'mmo' && <MmoPage />}

          {view === 'content' && <ContentBoardPage />}

          {view === 'video' && <VideoStudioPage />}

          {view === 'automation' && <AutomationPage />}

          {view === 'tasks' && <div className="dash-board">{Object.entries(statuses).map(([key, title]) => <section className={`dash-column ${key}`} key={key}><header><h2>{title}</h2><span>{tasks.filter((item) => item.status === key).length}</span></header>{tasks.filter((item) => item.status === key).map(taskCard)}<HMButton className="dash-add-task" onClick={() => setEditor({ kind: 'tasks', entry: { id: '', title: '', notes: '', status: key as Task['status'], priority: 'medium', dueDate: '' } })}>+ Thêm công việc</HMButton></section>)}</div>}

          {view === 'events' && <HMCard className="dash-panel"><PanelTitle title="Dòng thời gian của bạn" subtitle="Lịch hẹn và công việc có hạn · Giờ Việt Nam (UTC+7)" />
            {timeline.filter((item) => !item.entry || matches(item.entry)).length ? <div className="dash-timeline">{timeline.filter((item) => !item.entry || matches(item.entry)).map((item, index, all) => <div key={item.id}>{(index === 0 || all[index - 1].date !== item.date) && <h3 className="dash-timeline-day">{item.date === today ? 'Hôm nay · ' : ''}{dateLabel(item.date)}</h3>}<article className={`dash-timeline-item ${item.date < today ? 'past' : ''}`}><span className="dash-timeline-mark" aria-hidden="true" /><div><span className="dash-timeline-time">{item.time}{item.isContent ? '' : ` · ${names[item.kind]}`}</span><h3>{item.title}</h3>{item.notes && <p>{item.notes}</p>}</div>{item.entry ? actions(item.kind, item.entry) : <HMButton type="text" onClick={() => { if (window.location.pathname !== dashboardPaths.content) window.history.pushState(null, '', dashboardPaths.content); setView('content') }}>Mở Board</HMButton>}</article></div>)}</div> : <Empty title={query ? 'Không có kết quả phù hợp.' : 'Chưa có kế hoạch trong lịch.'} text="Lịch hẹn và công việc có hạn sẽ xuất hiện ở đây." onClick={() => setEditor({ kind: 'events' })} action="Thêm lịch hẹn" />}
          </HMCard>}

          {view === 'transactions' && <><HMCard className="dash-panel"><PanelTitle title="Sổ thu chi" subtitle={`Tháng ${month.slice(5)}/${month.slice(0, 4)} · Đơn vị VNĐ`} />
            {transactions.filter((item) => matches(item) && (type === 'all' || item.type === type)).length ? <HMTable<Transaction> rowKey="id" dataSource={[...transactions].filter((item) => matches(item) && (type === 'all' || item.type === type)).sort((a, b) => b.date.localeCompare(a.date))} columns={[
              { title: 'Giao dịch', dataIndex: 'title', render: (_, item) => <><strong>{item.title}</strong><small className="hm-table-note">{item.type === 'income' ? 'Thu nhập' : 'Chi tiêu'}{item.notes && ` · ${item.notes}`}</small></> },
              { title: 'Danh mục', dataIndex: 'category', render: (category: string) => <HMTag>{category}</HMTag> },
              { title: 'Ngày', dataIndex: 'date', render: (date: string) => dateLabel(date) },
              { title: 'Số tiền', dataIndex: 'amount', render: (_, item) => <strong className={item.type === 'income' ? 'dash-positive' : ''}>{item.type === 'income' ? '+' : '−'}{money(item.amount)}</strong> },
              { title: 'Thao tác', key: 'actions', render: (_, item) => actions('transactions', item) },
            ]} />: <Empty title="Chưa có giao dịch phù hợp." text="Thêm khoản thu, chi hoặc chọn một tháng khác. Bạn có thể ghi số dư ban đầu bằng một giao dịch thu." onClick={() => setEditor({ kind: 'transactions' })} action="Thêm giao dịch" />}
          </HMCard><HMCard className="dash-panel dash-finance-chart"><PanelTitle title="Dòng tiền 6 tháng" subtitle="Tổng hợp từ các giao dịch đã lưu" /><Cashflow transactions={data.transactions} month={month} /></HMCard></>}
        </>}
        <footer className="dash-footer"><span>© {new Date().getFullYear()} HAMO$</span><span>Không gian riêng. Từng bước tiến xa.</span></footer>
      </main>
    </div>
    <HMConfirmDrawer open={Boolean(deleteTarget)} title="Xóa dữ liệu" busy={saving} error={deleteError} onCancel={() => setDeleteTarget(null)} onConfirm={() => { if (deleteTarget) void remove(deleteTarget.kind, deleteTarget.entry) }}>
      <p>Bạn muốn xóa <strong>{deleteTarget?.entry.title}</strong> khỏi tài khoản? Thao tác này không thể hoàn tác.</p>
    </HMConfirmDrawer>
    {editor && <ResourceDrawer editor={editor} saving={saving} onClose={() => setEditor(null)} onSave={save} />}
  </div>
}
