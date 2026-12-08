import { useId, useState } from 'react'
import { HMAlert, HMButton, HMDrawer, HMForm, HMInput, HMInputNumber, HMSelect, HMTable, HMTag, type HMTableColumns } from '../../../common'
import type { AutomationActionType, AutomationLog, AutomationRule, AutomationTriggerType } from '../../../lib/api'

// #region Types & Constants

type RuleFormValues = {
  name: string
  triggerType: AutomationTriggerType
  feedUrl?: string
  intervalMinutes?: number
  actionType: AutomationActionType
  title?: string
  sourceUrl?: string
  webhookUrl?: string
  chatId?: string
  botToken?: string
}

const TRIGGER_OPTIONS: { value: AutomationTriggerType; label: string }[] = [
  { value: 'rss_feed', label: 'Khi có bài mới từ RSS / Kênh nguồn' },
  { value: 'schedule', label: 'Chạy định kỳ theo phút' },
  { value: 'video_job_done', label: 'Khi Video Pipeline xử lý xong' },
]

const ACTION_OPTIONS: { value: AutomationActionType; label: string }[] = [
  { value: 'create_video_job', label: 'Tạo Video Job vào hàng đợi' },
  { value: 'create_content_card', label: 'Tạo thẻ trên Content Board' },
  { value: 'create_task', label: 'Tạo Công việc mới' },
  { value: 'notify_telegram', label: 'Gửi thông báo Telegram' },
  { value: 'notify_discord', label: 'Gửi thông báo Discord' },
]

// #endregion

// #region Base Helpers

/**
 * Tạo giá trị khởi tạo cho form Rule từ bản ghi hiện có.
 * @param rule Rule đang sửa (nếu có).
 * @returns Initial form values.
 */
function buildInitialValues(rule?: AutomationRule): RuleFormValues {
  return {
    name: rule?.name || '',
    triggerType: rule?.triggerType || 'video_job_done',
    feedUrl: typeof rule?.triggerConfig?.feedUrl === 'string' ? rule.triggerConfig.feedUrl : '',
    intervalMinutes: typeof rule?.triggerConfig?.intervalMinutes === 'number' ? rule.triggerConfig.intervalMinutes : 60,
    actionType: rule?.actionType || 'notify_telegram',
    title: typeof rule?.actionConfig?.title === 'string' ? rule.actionConfig.title : '',
    sourceUrl: typeof rule?.actionConfig?.sourceUrl === 'string' ? rule.actionConfig.sourceUrl : '',
    webhookUrl: typeof rule?.actionConfig?.webhookUrl === 'string' ? rule.actionConfig.webhookUrl : '',
    chatId: typeof rule?.actionConfig?.chatId === 'string' ? rule.actionConfig.chatId : '',
    botToken: '',
  }
}

/**
 * Chuyển giá trị form thành payload gửi lên /api/automation/rules.
 * @param values Giá trị form.
 * @param enabled Trạng thái bật/tắt hiện tại.
 * @returns Payload JSON hợp lệ.
 */
function buildRulePayload(values: RuleFormValues, enabled = true): object {
  const triggerConfig: Record<string, string | number> = {}
  if (values.triggerType === 'rss_feed' && values.feedUrl?.trim()) triggerConfig.feedUrl = values.feedUrl.trim()
  if (values.triggerType === 'schedule' || values.triggerType === 'rss_feed') {
    triggerConfig.intervalMinutes = Math.max(5, Number(values.intervalMinutes || 60))
  }

  const actionConfig: Record<string, string> = {}
  if (values.title?.trim()) actionConfig.title = values.title.trim()
  if (values.sourceUrl?.trim()) actionConfig.sourceUrl = values.sourceUrl.trim()
  if (values.webhookUrl?.trim()) actionConfig.webhookUrl = values.webhookUrl.trim()
  if (values.chatId?.trim()) actionConfig.chatId = values.chatId.trim()
  if (values.botToken?.trim()) actionConfig.botToken = values.botToken.trim()

  return {
    name: values.name.trim(),
    enabled,
    triggerType: values.triggerType,
    triggerConfig,
    actionType: values.actionType,
    actionConfig,
  }
}

// #endregion

// #region Components

/**
 * Drawer tạo/sửa Automation Rule theo mô hình Khi (Trigger) -> Thì (Action).
 */
export function AutomationRuleDrawer({ rule, saving, onClose, onSave }: {
  rule?: AutomationRule
  saving: boolean
  onClose: () => void
  onSave: (content: object, id?: string) => Promise<void>
}) {
  const formId = useId()
  const [form] = HMForm.useForm<RuleFormValues>()
  const [error, setError] = useState('')
  const triggerType = HMForm.useWatch('triggerType', form) || rule?.triggerType || 'video_job_done'
  const actionType = HMForm.useWatch('actionType', form) || rule?.actionType || 'notify_telegram'

  /**
   * Submit form tạo hoặc cập nhật Rule.
   */
  async function handleSubmit(values: RuleFormValues) {
    if (saving) return
    setError('')
    try {
      await onSave(buildRulePayload(values, rule ? rule.enabled : true), rule?.id)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể lưu rule.')
    }
  }

  return (
    <HMDrawer
      open
      title={rule ? 'Sửa Automation Rule' : 'Tạo Automation Rule'}
      size={520}
      keyboard={!saving}
      mask={{ closable: !saving }}
      closable={{ placement: 'end', disabled: saving }}
      onClose={() => { if (!saving) onClose() }}
      footer={
        <div className="hm-drawer-actions">
          <HMButton disabled={saving} onClick={onClose}>Hủy</HMButton>
          <HMButton type="primary" htmlType="submit" form={formId} loading={saving}>Lưu Rule</HMButton>
        </div>
      }
    >
      <p className="hm-drawer-subtitle">Thiết lập luồng tự động chạy nền trên VPS mà không tốn thêm RAM.</p>
      <HMForm<RuleFormValues>
        id={formId}
        form={form}
        layout="vertical"
        initialValues={buildInitialValues(rule)}
        disabled={saving}
        requiredMark={false}
        onFinish={(values) => void handleSubmit(values)}
      >
        <HMForm.Item name="name" label="Tên Rule" rules={[{ required: true, whitespace: true, message: 'Nhập tên rule.' }, { max: 160 }]}>
          <HMInput autoFocus maxLength={160} placeholder="Ví dụ: Video xong -> Báo Telegram" />
        </HMForm.Item>

        <HMForm.Item name="triggerType" label="Khi (Trigger)" rules={[{ required: true }]}>
          <HMSelect options={TRIGGER_OPTIONS} />
        </HMForm.Item>

        {triggerType === 'rss_feed' && (
          <HMForm.Item name="feedUrl" label="URL RSS / Atom Feed" rules={[{ required: true, whitespace: true, message: 'Nhập URL RSS hợp lệ.' }]}>
            <HMInput placeholder="https://www.youtube.com/feeds/videos.xml?channel_id=..." />
          </HMForm.Item>
        )}

        {(triggerType === 'rss_feed' || triggerType === 'schedule') && (
          <HMForm.Item name="intervalMinutes" label="Chu kỳ kiểm tra (phút, tối thiểu 5)">
            <HMInputNumber min={5} max={1440} precision={0} />
          </HMForm.Item>
        )}

        <HMForm.Item name="actionType" label="Thì (Action)" rules={[{ required: true }]}>
          <HMSelect options={ACTION_OPTIONS} />
        </HMForm.Item>

        {(actionType === 'create_task' || actionType === 'create_content_card') && (
          <HMForm.Item name="title" label="Tiêu đề mặc định (tùy chọn)">
            <HMInput maxLength={200} placeholder="Để trống sẽ tự lấy theo tên rule hoặc nguồn" />
          </HMForm.Item>
        )}

        {actionType === 'create_video_job' && (
          <HMForm.Item name="sourceUrl" label="URL video mặc định (nếu không lấy từ RSS)">
            <HMInput maxLength={1000} placeholder="https://…" />
          </HMForm.Item>
        )}

        {actionType === 'notify_discord' && (
          <HMForm.Item name="webhookUrl" label="Discord Webhook URL" rules={[{ required: true, whitespace: true, message: 'Nhập Discord Webhook URL.' }]}>
            <HMInput maxLength={1000} placeholder="https://discord.com/api/webhooks/..." />
          </HMForm.Item>
        )}

        {actionType === 'notify_telegram' && <>
          <HMForm.Item name="chatId" label="Telegram Chat ID" rules={[{ required: true, whitespace: true, message: 'Nhập Telegram Chat ID.' }]}>
            <HMInput maxLength={80} placeholder="-1001234567890 hoặc ID cá nhân" />
          </HMForm.Item>
          <HMForm.Item name="botToken" label="Telegram Bot Token (để trống nếu dùng TELEGRAM_BOT_TOKEN trong .env)">
            <HMInput maxLength={200} placeholder="123456:ABC-DEF..." />
          </HMForm.Item>
        </>}

        {error && <HMAlert type="error" title={error} />}
      </HMForm>
    </HMDrawer>
  )
}

/**
 * Drawer xem lịch sử chạy của các Automation Rule.
 */
export function AutomationLogsDrawer({ logs, rulesById, onClose }: {
  logs: AutomationLog[]
  rulesById: Map<string, string>
  onClose: () => void
}) {
  const columns: HMTableColumns<AutomationLog> = [
    { title: 'Rule', dataIndex: 'ruleId', render: (id: string) => rulesById.get(id) || 'Rule đã xóa' },
    { title: 'Trạng thái', dataIndex: 'status', render: (s: string) => <HMTag>{s === 'success' ? 'Thành công' : 'Lỗi'}</HMTag> },
    { title: 'Chi tiết', dataIndex: 'summary' },
    { title: 'Thời gian', dataIndex: 'createdAt', render: (d: string) => new Date(d).toLocaleString('vi-VN') },
  ]

  return (
    <HMDrawer
      open
      title="Lịch sử chạy Automation"
      size={640}
      onClose={onClose}
      footer={<div className="hm-drawer-actions"><HMButton onClick={onClose}>Đóng</HMButton></div>}
    >
      <HMTable<AutomationLog> rowKey="id" dataSource={logs} columns={columns} />
    </HMDrawer>
  )
}

// #endregion
