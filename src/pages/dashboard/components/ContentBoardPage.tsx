import { useEffect, useMemo, useState } from 'react'
import { HMAlert, HMButton, HMConfirmDrawer, HMEmpty, HMIcon, HMInput, HMSelect, HMTag } from '../../../common'
import { DESIGN_PREVIEW } from '../../../config/designPreview'
import type { ContentItem, ContentPriority, ContentStage } from '../../../lib/api'
import { contentActions, deleteContentItem, fetchContentItems, saveContentItem, updateContentStage } from '../../../store/contentSlice'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { fetchMmoData } from '../../../store/mmoSlice'
import { dateLabel, dayKey, timeLabel } from '../utils'
import { ContentDrawer } from './ContentDrawer'

// #region Types & Constants

const STAGES: { key: ContentStage; title: string }[] = [
  { key: 'idea', title: 'Ý tưởng' },
  { key: 'sourcing', title: 'Kéo / Nguồn' },
  { key: 'editing', title: 'Edit / Render' },
  { key: 'scheduled', title: 'Chờ đăng' },
  { key: 'published', title: 'Đã đăng' },
]

const PRIORITY_LABELS: Record<ContentPriority, string> = {
  low: 'Thấp',
  medium: 'Vừa',
  high: 'Cao',
}

// #endregion

// #region Component

/**
 * Trang Content Pipeline Board (Kanban 5 cột cho sản xuất video MMO).
 */
export function ContentBoardPage() {
  const dispatch = useAppDispatch()
  const { items, status, mutating, error } = useAppSelector((state) => state.content)
  const { channels, campaigns, status: mmoStatus } = useAppSelector((state) => state.mmo)
  const [query, setQuery] = useState('')
  const [channelFilter, setChannelFilter] = useState<string>('all')
  const [campaignFilter, setCampaignFilter] = useState<string>('all')
  const [editor, setEditor] = useState<{ entry?: ContentItem; defaultStage: ContentStage } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ContentItem | null>(null)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    if (!DESIGN_PREVIEW && status === 'idle') void dispatch(fetchContentItems())
    if (!DESIGN_PREVIEW && mmoStatus === 'idle') void dispatch(fetchMmoData())
  }, [DESIGN_PREVIEW, status, mmoStatus, dispatch])

  const channelMap = useMemo(() => new Map(channels.map((ch) => [ch.id, ch.name])), [channels])
  const campaignMap = useMemo(() => new Map(campaigns.map((cp) => [cp.id, cp.name])), [campaigns])

  const filteredItems = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('vi')
    return items.filter((item) => {
      if (channelFilter !== 'all' && item.channelId !== channelFilter) return false
      if (campaignFilter !== 'all' && item.campaignId !== campaignFilter) return false
      if (!q) return true
      return `${item.title} ${item.hook} ${item.tags.join(' ')}`.toLocaleLowerCase('vi').includes(q)
    })
  }, [items, query, channelFilter, campaignFilter])

  /**
   * Lưu thêm mới hoặc cập nhật ContentItem.
   */
  async function handleSave(content: object, id?: string) {
    if (DESIGN_PREVIEW) {
      dispatch(contentActions.previewUpsert({ ...(content as Omit<ContentItem, 'id'>), id: id || crypto.randomUUID() }))
      setEditor(null)
      return
    }
    await dispatch(saveContentItem({ content, id })).unwrap()
    setEditor(null)
  }

  /**
   * Đổi nhanh giai đoạn Kanban của một video.
   */
  function handleStageChange(item: ContentItem, nextStage: ContentStage) {
    if (DESIGN_PREVIEW) {
      dispatch(contentActions.previewUpsert({ ...item, stage: nextStage }))
      return
    }
    void dispatch(updateContentStage({ id: item.id, stage: nextStage }))
  }

  /**
   * Xóa ContentItem sau khi xác nhận qua HMConfirmDrawer.
   */
  async function handleDelete() {
    if (!deleteTarget) return
    setDeleteError('')
    if (DESIGN_PREVIEW) {
      dispatch(contentActions.previewRemove(deleteTarget.id))
      setDeleteTarget(null)
      return
    }
    try {
      await dispatch(deleteContentItem(deleteTarget.id)).unwrap()
      setDeleteTarget(null)
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : 'Không thể xóa video.')
    }
  }

  return (
    <div className="dash-content-page">
      {error && <HMAlert type="error" title={error.message} />}

      <div className="dash-toolbar">
        <HMInput
          className="dash-search-input"
          prefix={<HMIcon name="focus" />}
          allowClear
          aria-label="Tìm video trên Content Board"
          placeholder="Tìm tiêu đề, hook, tag…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <HMSelect
          aria-label="Lọc theo kênh"
          value={channelFilter}
          onChange={setChannelFilter}
          options={[{ value: 'all', label: 'Tất cả kênh' }, ...channels.map((ch) => ({ value: ch.id, label: ch.name }))]}
        />
        <HMSelect
          aria-label="Lọc theo chiến dịch"
          value={campaignFilter}
          onChange={setCampaignFilter}
          options={[{ value: 'all', label: 'Tất cả chiến dịch' }, ...campaigns.map((cp) => ({ value: cp.id, label: cp.name }))]}
        />
        <HMButton type="primary" disabled={mutating} onClick={() => setEditor({ defaultStage: 'idea' })}>
          <HMIcon name="plus" />Thêm video
        </HMButton>
      </div>

      <div className="dash-content-board">
        {STAGES.map((col) => {
          const colItems = filteredItems.filter((item) => item.stage === col.key)
          return (
            <section className={`dash-column dash-stage-${col.key}`} key={col.key}>
              <header>
                <h2>{col.title}</h2>
                <span>{colItems.length}</span>
              </header>

              {colItems.length === 0 ? (
                <HMEmpty title="Chưa có video." text="Thêm video mới vào cột này." />
              ) : (
                colItems.map((item) => (
                  <article className="dash-task" key={item.id}>
                    <div className="dash-task-top">
                      <HMTag className={`dash-priority ${item.priority}`}>Ưu tiên {PRIORITY_LABELS[item.priority].toLowerCase()}</HMTag>
                      <div className="dash-row-actions">
                        <HMButton type="text" disabled={mutating} onClick={() => setEditor({ entry: item, defaultStage: item.stage })}>Sửa</HMButton>
                        <HMButton type="text" disabled={mutating} className="dash-delete" onClick={() => { setDeleteError(''); setDeleteTarget(item) }}>Xóa</HMButton>
                      </div>
                    </div>

                    <h3>{item.title}</h3>
                    {item.hook && <p>{item.hook}</p>}

                    <div className="dash-content-tags">
                      {item.channelId && channelMap.get(item.channelId) && <HMTag>{channelMap.get(item.channelId)}</HMTag>}
                      {item.campaignId && campaignMap.get(item.campaignId) && <HMTag>{campaignMap.get(item.campaignId)}</HMTag>}
                    </div>

                    <div className="dash-task-bottom">
                      <span>{item.scheduledAt ? `${dateLabel(dayKey(new Date(item.scheduledAt)))} ${timeLabel(item.scheduledAt)}` : 'Chưa lên lịch'}</span>
                      <HMSelect<ContentStage>
                        aria-label={`Giai đoạn ${item.title}`}
                        value={item.stage}
                        disabled={mutating}
                        onChange={(next) => handleStageChange(item, next)}
                        options={STAGES.map((s) => ({ value: s.key, label: s.title }))}
                      />
                    </div>
                  </article>
                ))
              )}

              <HMButton className="dash-add-task" onClick={() => setEditor({ defaultStage: col.key })}>
                + Thêm vào {col.title}
              </HMButton>
            </section>
          )
        })}
      </div>

      {editor && (
        <ContentDrawer
          entry={editor.entry}
          defaultStage={editor.defaultStage}
          channels={channels}
          campaigns={campaigns}
          saving={mutating}
          onClose={() => setEditor(null)}
          onSave={handleSave}
        />
      )}

      <HMConfirmDrawer
        open={Boolean(deleteTarget)}
        title="Xóa video"
        busy={mutating}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      >
        <p>Bạn muốn xóa video <strong>{deleteTarget?.title}</strong>? Thao tác này không thể hoàn tác.</p>
      </HMConfirmDrawer>
    </div>
  )
}

// #endregion
