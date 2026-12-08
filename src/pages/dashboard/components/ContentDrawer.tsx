import { useId, useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { HMAlert, HMButton, HMDatePicker, HMDrawer, HMForm, HMInput, HMSelect, HMTextArea } from '../../../common'
import type { ContentItem, ContentPriority, ContentStage, MmoCampaign, MmoChannel } from '../../../lib/api'

// #region Types & Constants

type ContentFormValues = {
  title: string
  stage: ContentStage
  priority: ContentPriority
  channelId?: string
  campaignId?: string
  hook?: string
  script?: string
  sourceUrl?: string
  outputUrl?: string
  scheduledAt?: Dayjs
  publishedUrl?: string
  tagsText?: string
}

const STAGE_OPTIONS: { value: ContentStage; label: string }[] = [
  { value: 'idea', label: 'Ý tưởng' },
  { value: 'sourcing', label: 'Kéo / Nguồn' },
  { value: 'editing', label: 'Edit / Render' },
  { value: 'scheduled', label: 'Chờ đăng' },
  { value: 'published', label: 'Đã đăng' },
]

const PRIORITY_OPTIONS: { value: ContentPriority; label: string }[] = [
  { value: 'low', label: 'Thấp' },
  { value: 'medium', label: 'Vừa' },
  { value: 'high', label: 'Cao' },
]

// #endregion

// #region Base Helpers

/**
 * Tạo giá trị khởi tạo cho ContentDrawer từ ContentItem hiện có hoặc stage mặc định.
 * @param entry Bản ghi ContentItem (nếu đang sửa).
 * @param defaultStage Stage mặc định khi tạo mới từ cột Kanban.
 * @returns Initial form values.
 */
function buildInitialValues(entry?: Partial<ContentItem>, defaultStage: ContentStage = 'idea'): ContentFormValues {
  return {
    title: entry?.title || '',
    stage: entry?.stage || defaultStage,
    priority: entry?.priority || 'medium',
    channelId: entry?.channelId || undefined,
    campaignId: entry?.campaignId || undefined,
    hook: entry?.hook || '',
    script: entry?.script || '',
    sourceUrl: entry?.sourceUrl || '',
    outputUrl: entry?.outputUrl || '',
    scheduledAt: entry?.scheduledAt ? dayjs(entry.scheduledAt) : undefined,
    publishedUrl: entry?.publishedUrl || '',
    tagsText: Array.isArray(entry?.tags) ? entry.tags.join(', ') : '',
  }
}

/**
 * Chuyển giá trị form thành payload gửi lên /api/content.
 * @param values Giá trị form đã validate.
 * @returns Payload JSON hợp lệ.
 */
function buildContentPayload(values: ContentFormValues): object {
  const tags = (values.tagsText || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 12)
  return {
    title: values.title.trim(),
    stage: values.stage,
    priority: values.priority,
    channelId: values.channelId || null,
    campaignId: values.campaignId || null,
    hook: values.hook?.trim() || '',
    script: values.script?.trim() || '',
    sourceUrl: values.sourceUrl?.trim() || '',
    outputUrl: values.outputUrl?.trim() || '',
    scheduledAt: values.scheduledAt ? values.scheduledAt.toISOString() : '',
    publishedUrl: values.publishedUrl?.trim() || '',
    tags,
  }
}

// #endregion

// #region Component

/**
 * Drawer thêm/sửa chi tiết video trên Content Pipeline Board.
 */
export function ContentDrawer({ entry, defaultStage = 'idea', channels, campaigns, saving, onClose, onSave }: {
  entry?: ContentItem
  defaultStage?: ContentStage
  channels: MmoChannel[]
  campaigns: MmoCampaign[]
  saving: boolean
  onClose: () => void
  onSave: (content: object, id?: string) => Promise<void>
}) {
  const formId = useId()
  const [form] = HMForm.useForm<ContentFormValues>()
  const [error, setError] = useState('')

  /**
   * Xử lý submit form và giữ lại input nếu server báo lỗi.
   */
  async function handleSubmit(values: ContentFormValues) {
    if (saving) return
    setError('')
    try {
      await onSave(buildContentPayload(values), entry?.id)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể lưu video.')
    }
  }

  return (
    <HMDrawer
      open
      title={entry?.id ? 'Chi tiết video' : 'Thêm video mới'}
      size={540}
      keyboard={!saving}
      mask={{ closable: !saving }}
      closable={{ placement: 'end', disabled: saving }}
      onClose={() => { if (!saving) onClose() }}
      footer={
        <div className="hm-drawer-actions">
          <HMButton disabled={saving} onClick={onClose}>Hủy</HMButton>
          <HMButton type="primary" htmlType="submit" form={formId} loading={saving}>Lưu thay đổi</HMButton>
        </div>
      }
    >
      <p className="hm-drawer-subtitle">Theo dõi ý tưởng, kịch bản, nguồn video và lịch đăng đa kênh.</p>
      <HMForm<ContentFormValues>
        id={formId}
        form={form}
        layout="vertical"
        initialValues={buildInitialValues(entry, defaultStage)}
        disabled={saving}
        requiredMark={false}
        onFinish={(values) => void handleSubmit(values)}
      >
        <HMForm.Item name="title" label="Tiêu đề video" rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tiêu đề video.' }, { max: 200 }]}>
          <HMInput autoFocus maxLength={200} placeholder="Ví dụ: Top 3 công cụ AI edit video 2026" />
        </HMForm.Item>

        <div className="hm-form-row">
          <HMForm.Item name="stage" label="Giai đoạn" rules={[{ required: true }]}>
            <HMSelect options={STAGE_OPTIONS} />
          </HMForm.Item>
          <HMForm.Item name="priority" label="Ưu tiên" rules={[{ required: true }]}>
            <HMSelect options={PRIORITY_OPTIONS} />
          </HMForm.Item>
        </div>

        <div className="hm-form-row">
          <HMForm.Item name="channelId" label="Kênh đích">
            <HMSelect allowClear placeholder="Chọn kênh" options={channels.map((ch) => ({ value: ch.id, label: `${ch.name} (${ch.platform})` }))} />
          </HMForm.Item>
          <HMForm.Item name="campaignId" label="Chiến dịch">
            <HMSelect allowClear placeholder="Chọn chiến dịch" options={campaigns.map((cp) => ({ value: cp.id, label: cp.name }))} />
          </HMForm.Item>
        </div>

        <HMForm.Item name="hook" label="Hook 3 giây đầu" rules={[{ max: 500 }]}>
          <HMInput maxLength={500} placeholder="Câu mở đầu giữ chân người xem…" />
        </HMForm.Item>

        <HMForm.Item name="script" label="Kịch bản / Ghi chú dựng" rules={[{ max: 10000 }]}>
          <HMTextArea rows={4} maxLength={10000} placeholder="Nội dung chi tiết, góc quay, CTA…" />
        </HMForm.Item>

        <div className="hm-form-row">
          <HMForm.Item name="sourceUrl" label="Link nguồn kéo (nếu có)" rules={[{ max: 1000 }]}>
            <HMInput maxLength={1000} placeholder="https://…" />
          </HMForm.Item>
          <HMForm.Item name="outputUrl" label="Link file thành phẩm" rules={[{ max: 1000 }]}>
            <HMInput maxLength={1000} placeholder="Đường dẫn Drive / output…" />
          </HMForm.Item>
        </div>

        <div className="hm-form-row">
          <HMForm.Item name="scheduledAt" label="Lịch dự kiến đăng (đồng bộ Timeline)">
            <HMDatePicker showTime={{ format: 'HH:mm' }} format="DD/MM/YYYY HH:mm" />
          </HMForm.Item>
          <HMForm.Item name="publishedUrl" label="Link đã đăng" rules={[{ max: 1000 }]}>
            <HMInput maxLength={1000} placeholder="https://tiktok.com/…" />
          </HMForm.Item>
        </div>

        <HMForm.Item name="tagsText" label="Tags (phân cách bằng dấu phẩy)">
          <HMInput placeholder="ai, shorts, affiliate" />
        </HMForm.Item>

        {error && <HMAlert type="error" title={error} />}
      </HMForm>
    </HMDrawer>
  )
}

// #endregion
