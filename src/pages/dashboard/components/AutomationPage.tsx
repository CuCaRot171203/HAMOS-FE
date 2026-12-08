import { useEffect, useMemo, useState } from 'react'
import { HMAlert, HMButton, HMCard, HMConfirmDrawer, HMEmpty, HMIcon, HMTable, HMTag, type HMTableColumns } from '../../../common'
import { DESIGN_PREVIEW } from '../../../config/designPreview'
import { api, type AutomationRule } from '../../../lib/api'
import { automationActions, deleteAutomationRule, fetchAutomationData, saveAutomationRule, toggleAutomationRule } from '../../../store/automationSlice'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { AutomationLogsDrawer, AutomationRuleDrawer } from './AutomationDrawers'

// #region Types & Constants

const TRIGGER_LABELS: Record<AutomationRule['triggerType'], string> = {
  rss_feed: 'RSS / Nguồn mới',
  schedule: 'Định kỳ',
  video_job_done: 'Video xong',
  webhook: 'Webhook',
}

const ACTION_LABELS: Record<AutomationRule['actionType'], string> = {
  create_video_job: 'Tạo Video Job',
  create_content_card: 'Tạo thẻ Content',
  create_task: 'Tạo Công việc',
  notify_telegram: 'Báo Telegram',
  notify_discord: 'Báo Discord',
}

// #endregion

// #region Component

/**
 * Trang Tự động hóa (Mini Automation Hub): quản lý Rule Khi -> Thì, chạy thử và xem logs.
 */
export function AutomationPage() {
  const dispatch = useAppDispatch()
  const { rules, logs, status, mutating, error } = useAppSelector((state) => state.automation)
  const [editor, setEditor] = useState<{ open: boolean; rule?: AutomationRule }>({ open: false })
  const [logsOpen, setLogsOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AutomationRule | null>(null)
  const [notice, setNotice] = useState('')
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    if (!DESIGN_PREVIEW && status === 'idle') void dispatch(fetchAutomationData())
  }, [DESIGN_PREVIEW, status, dispatch])

  const rulesById = useMemo(() => new Map(rules.map((r) => [r.id, r.name])), [rules])

  /**
   * Lưu thêm mới hoặc cập nhật Automation Rule.
   */
  async function handleSave(content: object, id?: string) {
    if (DESIGN_PREVIEW) {
      dispatch(automationActions.previewUpsert({ ...(content as Omit<AutomationRule, 'id' | 'lastRunAt'>), id: id || crypto.randomUUID(), lastRunAt: null }))
      setEditor({ open: false })
      return
    }
    await dispatch(saveAutomationRule({ content, id })).unwrap()
    setEditor({ open: false })
  }

  /**
   * Chạy thử ngay lập tức một Rule và làm mới log.
   */
  async function handleRunNow(rule: AutomationRule) {
    setNotice('')
    setLocalError('')
    if (DESIGN_PREVIEW) {
      setNotice(`Đã mô phỏng chạy thử "${rule.name}".`)
      return
    }
    try {
      const res = await api<{ status: string; summary: string }>(`/automation/rules/${rule.id}/run`, { method: 'POST', body: '{}' })
      if (res.status === 'error') setLocalError(res.summary)
      else setNotice(res.summary)
      void dispatch(fetchAutomationData())
    } catch (cause) {
      setLocalError(cause instanceof Error ? cause.message : 'Không thể chạy thử rule.')
    }
  }

  const columns: HMTableColumns<AutomationRule> = [
    {
      title: 'Tên Rule',
      dataIndex: 'name',
      render: (_, row) => (
        <>
          <strong>{row.name}</strong>
          <small className="hm-table-note">
            {row.lastRunAt ? `Chạy gần nhất: ${new Date(row.lastRunAt).toLocaleString('vi-VN')}` : 'Chưa chạy lần nào'}
          </small>
        </>
      ),
    },
    { title: 'Khi (Trigger)', dataIndex: 'triggerType', render: (v: AutomationRule['triggerType']) => <HMTag>{TRIGGER_LABELS[v]}</HMTag> },
    { title: 'Thì (Action)', dataIndex: 'actionType', render: (v: AutomationRule['actionType']) => <HMTag>{ACTION_LABELS[v]}</HMTag> },
    {
      title: 'Trạng thái',
      dataIndex: 'enabled',
      render: (enabled: boolean, row) => (
        <HMButton
          type="text"
          onClick={() => {
            if (DESIGN_PREVIEW) dispatch(automationActions.previewUpsert({ ...row, enabled: !enabled }))
            else void dispatch(toggleAutomationRule({ id: row.id, enabled: !enabled }))
          }}
        >
          <HMTag>{enabled ? 'Đang bật' : 'Đang tắt'}</HMTag>
        </HMButton>
      ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, row) => (
        <div className="dash-row-actions">
          <HMButton type="text" onClick={() => void handleRunNow(row)}>Chạy thử</HMButton>
          <HMButton type="text" onClick={() => setEditor({ open: true, rule: row })}>Sửa</HMButton>
          <HMButton type="text" className="dash-delete" onClick={() => setDeleteTarget(row)}>Xóa</HMButton>
        </div>
      ),
    },
  ]

  return (
    <div className="dash-automation-page">
      {(error || localError) && <HMAlert type="error" title={localError || error?.message || ''} />}
      {notice && <HMAlert type="success" title={notice} />}

      <div className="dash-toolbar">
        <HMButton type="primary" disabled={mutating} onClick={() => setEditor({ open: true })}>
          <HMIcon name="plus" />Tạo Rule mới
        </HMButton>
        <HMButton onClick={() => setLogsOpen(true)}>
          <HMIcon name="events" />Lịch sử chạy ({logs.length})
        </HMButton>
      </div>

      <HMCard className="dash-panel">
        {rules.length ? (
          <HMTable<AutomationRule> rowKey="id" dataSource={rules} columns={columns} />
        ) : (
          <HMEmpty
            title="Chưa có Automation Rule nào."
            text="Tạo rule đầu tiên để tự động báo Telegram khi render xong video hoặc quét RSS tạo thẻ Content."
            action="Tạo Rule mới"
            onClick={() => setEditor({ open: true })}
          />
        )}
      </HMCard>

      {editor.open && (
        <AutomationRuleDrawer
          rule={editor.rule}
          saving={mutating}
          onClose={() => setEditor({ open: false })}
          onSave={handleSave}
        />
      )}

      {logsOpen && (
        <AutomationLogsDrawer
          logs={logs}
          rulesById={rulesById}
          onClose={() => setLogsOpen(false)}
        />
      )}

      <HMConfirmDrawer
        open={Boolean(deleteTarget)}
        title="Xóa Automation Rule"
        busy={mutating}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          if (DESIGN_PREVIEW) dispatch(automationActions.previewRemove(deleteTarget.id))
          else void dispatch(deleteAutomationRule(deleteTarget.id))
          setDeleteTarget(null)
        }}
      >
        <p>Bạn muốn xóa rule <strong>{deleteTarget?.name}</strong>?</p>
      </HMConfirmDrawer>
    </div>
  )
}

// #endregion
