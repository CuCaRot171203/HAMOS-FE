import { useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { HMAlert, HMButton, HMCard, HMConfirmDrawer, HMDatePicker, HMDrawer, HMEmpty, HMIcon, HMInput, HMStatCard, HMTable, HMTabs, HMTag, type HMTableColumns } from '../../../common'
import { DESIGN_PREVIEW } from '../../../config/designPreview'
import { api, type MmoAsset, type MmoCampaign, type MmoChannel } from '../../../lib/api'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { deleteMmoEntry, fetchMmoData, fetchMmoPnl, mmoActions, saveMmoEntry, type MmoEntry, type MmoResourceKind } from '../../../store/mmoSlice'
import { dayKey, money } from '../utils'
import { MmoEditorDrawer } from './MmoDrawers'

// #region Types & Constants

const PLATFORM_LABELS: Record<MmoChannel['platform'], string> = {
  tiktok: 'TikTok',
  youtube: 'YouTube',
  facebook: 'Facebook',
  shopee: 'Shopee Video',
  other: 'Khác',
}

const STATUS_LABELS: Record<string, string> = {
  active: 'Hoạt động',
  warming: 'Đang nuôi',
  shadowban: 'Bóp tương tác',
  dead: 'Ngưng',
  planning: 'Kế hoạch',
  running: 'Đang chạy',
  paused: 'Tạm dừng',
  ended: 'Kết thúc',
  live: 'Sẵn sàng',
  expired: 'Hết hạn',
  banned: 'Bị khóa',
}

const ASSET_KIND_LABELS: Record<MmoAsset['kind'], string> = {
  proxy: 'Proxy',
  account: 'Tài khoản',
  affiliate_link: 'Link Affiliate',
  prompt: 'Prompt / Hook',
  api_key: 'API Key',
}

// #endregion

// #region Base Helpers

/**
 * Định dạng tỷ lệ ROI% an toàn.
 * @param roi Số phần trăm ROI hoặc null.
 * @returns Chuỗi hiển thị ROI%.
 */
function formatRoi(roi: number | null | undefined): string {
  if (roi === null || roi === undefined) return '—'
  return `${roi > 0 ? '+' : ''}${roi}%`
}

// #endregion

// #region Component

/**
 * Trang quản lý Kênh MMO, Chiến dịch & P&L và Kho tài nguyên/Prompt.
 */
export function MmoPage() {
  const dispatch = useAppDispatch()
  const { channels, campaigns, assets, pnl, status, mutating, error } = useAppSelector((state) => state.mmo)
  const previewTransactions = useAppSelector((state) => state.previewWorkspace.transactions)
  const [tab, setTab] = useState<MmoResourceKind>('channels')
  const [month, setMonth] = useState(() => dayKey().slice(0, 7))
  const [query, setQuery] = useState('')
  const [editor, setEditor] = useState<{ kind: MmoResourceKind; entry?: MmoEntry } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ kind: MmoResourceKind; id: string; label: string } | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [secretViewer, setSecretViewer] = useState<{ label: string; secret: string; loading: boolean; error: string } | null>(null)

  useEffect(() => {
    if (!DESIGN_PREVIEW && status === 'idle') {
      void dispatch(fetchMmoData({ month }))
    }
  }, [DESIGN_PREVIEW, status, dispatch, month])

  /**
   * Đổi tháng lọc P&L và đồng bộ lại số liệu từ BE.
   */
  function handleMonthChange(nextMonth: string) {
    setMonth(nextMonth)
    if (!DESIGN_PREVIEW) void dispatch(fetchMmoPnl({ month: nextMonth }))
  }

  /**
   * Lưu bản ghi MMO (hỗ trợ cả chế độ preview cục bộ và API thật).
   */
  async function handleSave(kind: MmoResourceKind, content: object, id?: string) {
    if (DESIGN_PREVIEW) {
      dispatch(mmoActions.previewUpsert({ kind, item: { ...content, id: id || crypto.randomUUID() } as MmoEntry }))
      setEditor(null)
      return
    }
    await dispatch(saveMmoEntry({ kind, content, id })).unwrap()
    setEditor(null)
  }

  /**
   * Xóa bản ghi MMO sau khi xác nhận qua HMConfirmDrawer.
   */
  async function handleDelete() {
    if (!deleteTarget) return
    setDeleteError('')
    if (DESIGN_PREVIEW) {
      dispatch(mmoActions.previewRemove({ kind: deleteTarget.kind, id: deleteTarget.id }))
      setDeleteTarget(null)
      return
    }
    try {
      await dispatch(deleteMmoEntry({ kind: deleteTarget.kind, id: deleteTarget.id })).unwrap()
      setDeleteTarget(null)
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : 'Không thể xóa dữ liệu.')
    }
  }

  /**
   * Giải mã và hiển thị bí mật của tài nguyên trong Drawer cục bộ (không lưu vào Redux).
   */
  async function handleRevealSecret(asset: MmoAsset) {
    if (DESIGN_PREVIEW) {
      setSecretViewer({ label: asset.label, secret: 'Chế độ preview không kết nối khóa giải mã BE.', loading: false, error: '' })
      return
    }
    setSecretViewer({ label: asset.label, secret: '', loading: true, error: '' })
    try {
      const res = await api<{ secret: string }>(`/mmo/assets/${asset.id}/secret`)
      setSecretViewer({ label: asset.label, secret: res.secret || '(Trống)', loading: false, error: '' })
    } catch (cause) {
      setSecretViewer({ label: asset.label, secret: '', loading: false, error: cause instanceof Error ? cause.message : 'Không thể giải mã.' })
    }
  }

  const effectivePnl = useMemo(() => {
    if (!DESIGN_PREVIEW) return pnl
    const byCampaign: Record<string, { income: number; expense: number; net: number; roiPercent: number | null; count: number }> = {}
    let income = 0
    let expense = 0
    for (const tx of previewTransactions) {
      if (!tx.date.startsWith(month)) continue
      if (tx.type === 'income') income += tx.amount
      else expense += tx.amount
      if (tx.campaignId) {
        const b = byCampaign[tx.campaignId] || { income: 0, expense: 0, net: 0, roiPercent: null, count: 0 }
        if (tx.type === 'income') b.income += tx.amount
        else b.expense += tx.amount
        b.net = b.income - b.expense
        b.roiPercent = b.expense > 0 ? Math.round(((b.net / b.expense) * 100) * 10) / 10 : null
        b.count += 1
        byCampaign[tx.campaignId] = b
      }
    }
    const net = income - expense
    return { summary: { income, expense, net, roiPercent: expense > 0 ? Math.round(((net / expense) * 100) * 10) / 10 : null, count: previewTransactions.length }, byChannel: {}, byCampaign }
  }, [pnl, previewTransactions, month])

  const normalizedQuery = query.trim().toLocaleLowerCase('vi')
  const filteredChannels = channels.filter((item) => !normalizedQuery || `${item.name} ${item.handle} ${item.niche}`.toLocaleLowerCase('vi').includes(normalizedQuery))
  const filteredCampaigns = campaigns.filter((item) => !normalizedQuery || `${item.name} ${item.type}`.toLocaleLowerCase('vi').includes(normalizedQuery))
  const filteredAssets = assets.filter((item) => !normalizedQuery || `${item.label} ${item.kind} ${item.notes}`.toLocaleLowerCase('vi').includes(normalizedQuery))

  const channelMap = useMemo(() => new Map(channels.map((c) => [c.id, c.name])), [channels])

  const channelColumns: HMTableColumns<MmoChannel> = [
    { title: 'Kênh', dataIndex: 'name', render: (_, row) => <><strong>{row.name}</strong><small className="hm-table-note">{row.handle || 'Chưa gắn handle'}{row.niche ? ` · ${row.niche}` : ''}</small></> },
    { title: 'Nền tảng', dataIndex: 'platform', render: (v: MmoChannel['platform']) => <HMTag>{PLATFORM_LABELS[v]}</HMTag> },
    { title: 'Trạng thái', dataIndex: 'status', render: (v: string) => <HMTag>{STATUS_LABELS[v] || v}</HMTag> },
    { title: 'Followers', dataIndex: 'followers', render: (v: number) => v.toLocaleString('vi-VN') },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, row) => (
        <div className="dash-row-actions">
          <HMButton type="text" disabled={mutating} onClick={() => setEditor({ kind: 'channels', entry: row })}>Sửa</HMButton>
          <HMButton type="text" disabled={mutating} className="dash-delete" onClick={() => { setDeleteError(''); setDeleteTarget({ kind: 'channels', id: row.id, label: row.name }) }}>Xóa</HMButton>
        </div>
      ),
    },
  ]

  const campaignColumns: HMTableColumns<MmoCampaign> = [
    { title: 'Chiến dịch', dataIndex: 'name', render: (_, row) => <><strong>{row.name}</strong><small className="hm-table-note">{row.type} · Ngân sách {money(row.budgetVnd)}</small></> },
    { title: 'Trạng thái', dataIndex: 'status', render: (v: string) => <HMTag>{STATUS_LABELS[v] || v}</HMTag> },
    { title: 'Thu tháng', key: 'income', render: (_, row) => money(effectivePnl.byCampaign[row.id]?.income || 0) },
    { title: 'Chi tháng', key: 'expense', render: (_, row) => money(effectivePnl.byCampaign[row.id]?.expense || 0) },
    {
      title: 'Lãi ròng / ROI',
      key: 'net',
      render: (_, row) => {
        const b = effectivePnl.byCampaign[row.id]
        return <strong className={b && b.net > 0 ? 'dash-positive' : ''}>{money(b?.net || 0)} ({formatRoi(b?.roiPercent)})</strong>
      },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, row) => (
        <div className="dash-row-actions">
          <HMButton type="text" disabled={mutating} onClick={() => setEditor({ kind: 'campaigns', entry: row })}>Sửa</HMButton>
          <HMButton type="text" disabled={mutating} className="dash-delete" onClick={() => { setDeleteError(''); setDeleteTarget({ kind: 'campaigns', id: row.id, label: row.name }) }}>Xóa</HMButton>
        </div>
      ),
    },
  ]

  const assetColumns: HMTableColumns<MmoAsset> = [
    { title: 'Tài nguyên', dataIndex: 'label', render: (_, row) => <><strong>{row.label}</strong><small className="hm-table-note">{row.channelId ? (channelMap.get(row.channelId) || 'Kênh') : 'Dùng chung'}{typeof row.publicMeta?.url === 'string' ? ` · ${row.publicMeta.url}` : ''}</small></> },
    { title: 'Loại', dataIndex: 'kind', render: (v: MmoAsset['kind']) => <HMTag>{ASSET_KIND_LABELS[v]}</HMTag> },
    { title: 'Trạng thái', dataIndex: 'status', render: (v: string) => <HMTag>{STATUS_LABELS[v] || v}</HMTag> },
    {
      title: 'Bảo mật',
      key: 'secret',
      render: (_, row) => row.hasSecret
        ? <HMButton type="text" onClick={() => void handleRevealSecret(row)}>Xem bí mật</HMButton>
        : <span className="hm-table-note">Không có</span>,
    },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, row) => (
        <div className="dash-row-actions">
          <HMButton type="text" disabled={mutating} onClick={() => setEditor({ kind: 'assets', entry: row })}>Sửa</HMButton>
          <HMButton type="text" disabled={mutating} className="dash-delete" onClick={() => { setDeleteError(''); setDeleteTarget({ kind: 'assets', id: row.id, label: row.label }) }}>Xóa</HMButton>
        </div>
      ),
    },
  ]

  const addLabels: Record<MmoResourceKind, string> = {
    channels: 'Thêm kênh MMO',
    campaigns: 'Thêm chiến dịch',
    assets: 'Thêm tài nguyên',
  }

  return (
    <div className="dash-mmo-page">
      {error && <HMAlert type="error" title={error.message} />}

      <div className="dash-toolbar">
        <HMInput
          className="dash-search-input"
          prefix={<HMIcon name="focus" />}
          allowClear
          aria-label="Tìm kiếm MMO"
          placeholder="Tìm kênh, chiến dịch, tài nguyên…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <HMButton type="primary" disabled={mutating} onClick={() => setEditor({ kind: tab })}>
          <HMIcon name="plus" />{addLabels[tab]}
        </HMButton>
      </div>

      <HMCard className="dash-panel">
        <HMTabs
          activeKey={tab}
          onChange={(key) => setTab(key as MmoResourceKind)}
          items={[
            {
              key: 'channels',
              label: `Kênh (${channels.length})`,
              children: filteredChannels.length
                ? <HMTable<MmoChannel> rowKey="id" dataSource={filteredChannels} columns={channelColumns} />
                : <HMEmpty title="Chưa có kênh MMO nào." text="Thêm kênh TikTok, YouTube hoặc Shopee để bắt đầu theo dõi." action="Thêm kênh MMO" onClick={() => setEditor({ kind: 'channels' })} />,
            },
            {
              key: 'campaigns',
              label: `Chiến dịch & P&L (${campaigns.length})`,
              children: (
                <div className="dash-mmo-pnl">
                  <div className="dash-period">
                    <span><HMIcon name="transactions" /><strong>Tổng hợp P&L theo tháng</strong></span>
                    <label>Tháng <HMDatePicker picker="month" format="MM/YYYY" allowClear={false} value={dayjs(`${month}-01`)} onChange={(v) => { if (v) handleMonthChange(v.format('YYYY-MM')) }} /></label>
                  </div>
                  <div className="dash-stats">
                    <HMStatCard icon={<HMIcon name="income" />} label="Doanh thu tháng" value={money(effectivePnl.summary.income)} note="Tổng thu gắn/không gắn chiến dịch" />
                    <HMStatCard icon={<HMIcon name="expense" />} label="Chi phí tháng" value={money(effectivePnl.summary.expense)} note="Proxy, tool, ads, thuê edit" />
                    <HMStatCard icon={<HMIcon name="transactions" />} label="Lãi ròng" value={money(effectivePnl.summary.net)} note="Doanh thu − Chi phí" prominent />
                    <HMStatCard icon={<HMIcon name="mmo" />} label="ROI tháng" value={formatRoi(effectivePnl.summary.roiPercent)} note={`${effectivePnl.summary.count} giao dịch trong tháng`} />
                  </div>
                  {filteredCampaigns.length
                    ? <HMTable<MmoCampaign> rowKey="id" dataSource={filteredCampaigns} columns={campaignColumns} />
                    : <HMEmpty title="Chưa có chiến dịch nào." text="Tạo chiến dịch và gắn giao dịch thu/chi ở mục Tài chính để tự tính ROI." action="Thêm chiến dịch" onClick={() => setEditor({ kind: 'campaigns' })} />}
                </div>
              ),
            },
            {
              key: 'assets',
              label: `Tài nguyên & Prompt (${assets.length})`,
              children: filteredAssets.length
                ? <HMTable<MmoAsset> rowKey="id" dataSource={filteredAssets} columns={assetColumns} />
                : <HMEmpty title="Kho tài nguyên đang trống." text="Lưu Proxy, Link Affiliate hoặc Prompt AI tại đây (secret được mã hóa AES-256)." action="Thêm tài nguyên" onClick={() => setEditor({ kind: 'assets' })} />,
            },
          ]}
        />
      </HMCard>

      {editor && (
        <MmoEditorDrawer
          editor={editor}
          channels={channels}
          saving={mutating}
          onClose={() => setEditor(null)}
          onSave={handleSave}
        />
      )}

      <HMConfirmDrawer
        open={Boolean(deleteTarget)}
        title="Xóa dữ liệu MMO"
        busy={mutating}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      >
        <p>Bạn muốn xóa <strong>{deleteTarget?.label}</strong>? Thao tác này không thể hoàn tác.</p>
      </HMConfirmDrawer>

      <HMDrawer
        open={Boolean(secretViewer)}
        title={`Bí mật: ${secretViewer?.label || ''}`}
        size={460}
        onClose={() => setSecretViewer(null)}
        footer={<div className="hm-drawer-actions"><HMButton onClick={() => setSecretViewer(null)}>Đóng</HMButton></div>}
      >
        {secretViewer?.loading && <p>Đang giải mã…</p>}
        {secretViewer?.error && <HMAlert type="error" title={secretViewer.error} />}
        {!secretViewer?.loading && !secretViewer?.error && (
          <pre className="dash-secret-box">{secretViewer?.secret}</pre>
        )}
      </HMDrawer>
    </div>
  )
}

// #endregion
