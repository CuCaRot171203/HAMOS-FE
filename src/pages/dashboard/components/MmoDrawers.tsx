import { useId, useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { HMAlert, HMButton, HMDatePicker, HMDrawer, HMForm, HMInput, HMInputNumber, HMSelect, HMTextArea } from '../../../common'
import type { MmoAsset, MmoCampaign, MmoChannel } from '../../../lib/api'
import type { MmoEntry, MmoResourceKind } from '../../../store/mmoSlice'

// #region Types & Constants

type FormValues = {
  name?: string
  platform?: MmoChannel['platform']
  handle?: string
  niche?: string
  status?: string
  followers?: number
  type?: MmoCampaign['type']
  budgetVnd?: number
  targetRevenueVnd?: number
  startDate?: Dayjs
  endDate?: Dayjs
  label?: string
  kind?: MmoAsset['kind']
  channelId?: string
  metaUrl?: string
  metaTag?: string
  secret?: string
  expiresAt?: Dayjs
  notes?: string
}

const KIND_TITLES: Record<MmoResourceKind, string> = {
  channels: 'kênh MMO',
  campaigns: 'chiến dịch',
  assets: 'tài nguyên',
}

const PLATFORM_OPTIONS = [
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'shopee', label: 'Shopee Video' },
  { value: 'other', label: 'Khác' },
]

const CHANNEL_STATUS_OPTIONS = [
  { value: 'active', label: 'Hoạt động' },
  { value: 'warming', label: 'Đang nuôi' },
  { value: 'shadowban', label: 'Bóp tương tác' },
  { value: 'dead', label: 'Ngưng / Die' },
]

const CAMPAIGN_TYPE_OPTIONS = [
  { value: 'affiliate', label: 'Affiliate' },
  { value: 'adsense', label: 'AdSense' },
  { value: 'creator_fund', label: 'Creator Fund' },
  { value: 'booking', label: 'Booking' },
  { value: 'other', label: 'Khác' },
]

const CAMPAIGN_STATUS_OPTIONS = [
  { value: 'planning', label: 'Kế hoạch' },
  { value: 'running', label: 'Đang chạy' },
  { value: 'paused', label: 'Tạm dừng' },
  { value: 'ended', label: 'Kết thúc' },
]

const ASSET_KIND_OPTIONS = [
  { value: 'proxy', label: 'Proxy' },
  { value: 'account', label: 'Tài khoản' },
  { value: 'affiliate_link', label: 'Link Affiliate' },
  { value: 'prompt', label: 'Prompt / Hook' },
  { value: 'api_key', label: 'API Key' },
]

const ASSET_STATUS_OPTIONS = [
  { value: 'live', label: 'Sẵn sàng' },
  { value: 'expired', label: 'Hết hạn' },
  { value: 'banned', label: 'Bị khóa' },
]

// #endregion

// #region Base Helpers

/**
 * Tạo giá trị khởi tạo cho form MMO dựa trên kind và entry hiện có.
 * @param kind Loại tài nguyên MMO.
 * @param entry Bản ghi đang sửa (nếu có).
 * @returns Object initialValues cho HMForm.
 */
function buildInitialValues(kind: MmoResourceKind, entry?: MmoEntry): FormValues {
  if (kind === 'channels') {
    const ch = entry as MmoChannel | undefined
    return {
      name: ch?.name || '',
      platform: ch?.platform || 'tiktok',
      handle: ch?.handle || '',
      niche: ch?.niche || '',
      status: ch?.status || 'active',
      followers: ch?.followers ?? 0,
      notes: ch?.notes || '',
    }
  }
  if (kind === 'campaigns') {
    const cp = entry as MmoCampaign | undefined
    return {
      name: cp?.name || '',
      type: cp?.type || 'affiliate',
      status: cp?.status || 'planning',
      budgetVnd: cp?.budgetVnd ?? 0,
      targetRevenueVnd: cp?.targetRevenueVnd ?? 0,
      startDate: cp?.startDate ? dayjs(cp.startDate) : undefined,
      endDate: cp?.endDate ? dayjs(cp.endDate) : undefined,
      notes: cp?.notes || '',
    }
  }
  const as = entry as MmoAsset | undefined
  return {
    label: as?.label || '',
    kind: as?.kind || 'affiliate_link',
    status: as?.status || 'live',
    channelId: as?.channelId || undefined,
    metaUrl: typeof as?.publicMeta?.url === 'string' ? as.publicMeta.url : '',
    metaTag: typeof as?.publicMeta?.tag === 'string' ? as.publicMeta.tag : '',
    secret: '',
    expiresAt: as?.expiresAt ? dayjs(as.expiresAt) : undefined,
    notes: as?.notes || '',
  }
}

/**
 * Chuyển đổi giá trị form đã validate thành payload gửi API Backend.
 * @param kind Loại tài nguyên MMO.
 * @param values Giá trị form.
 * @returns Payload JSON hợp lệ.
 */
function buildPayload(kind: MmoResourceKind, values: FormValues): object {
  const notes = values.notes?.trim() || ''
  if (kind === 'channels') {
    return {
      name: values.name?.trim() || '',
      platform: values.platform || 'tiktok',
      handle: values.handle?.trim() || '',
      niche: values.niche?.trim() || '',
      status: values.status || 'active',
      followers: values.followers ?? 0,
      notes,
    }
  }
  if (kind === 'campaigns') {
    return {
      name: values.name?.trim() || '',
      type: values.type || 'affiliate',
      status: values.status || 'planning',
      budgetVnd: values.budgetVnd ?? 0,
      targetRevenueVnd: values.targetRevenueVnd ?? 0,
      startDate: values.startDate ? values.startDate.format('YYYY-MM-DD') : '',
      endDate: values.endDate ? values.endDate.format('YYYY-MM-DD') : '',
      notes,
    }
  }
  const publicMeta: Record<string, string> = {}
  if (values.metaUrl?.trim()) publicMeta.url = values.metaUrl.trim()
  if (values.metaTag?.trim()) publicMeta.tag = values.metaTag.trim()
  const payload: Record<string, unknown> = {
    label: values.label?.trim() || '',
    kind: values.kind || 'affiliate_link',
    status: values.status || 'live',
    channelId: values.channelId || null,
    publicMeta,
    expiresAt: values.expiresAt ? values.expiresAt.format('YYYY-MM-DD') : '',
    notes,
  }
  if (values.secret && values.secret.length > 0) payload.secret = values.secret
  return payload
}

// #endregion

// #region Component

/**
 * Drawer thêm/sửa Kênh, Chiến dịch hoặc Tài nguyên MMO.
 */
export function MmoEditorDrawer({ editor, channels, saving, onClose, onSave }: {
  editor: { kind: MmoResourceKind; entry?: MmoEntry }
  channels: MmoChannel[]
  saving: boolean
  onClose: () => void
  onSave: (kind: MmoResourceKind, content: object, id?: string) => Promise<void>
}) {
  const formId = useId()
  const [form] = HMForm.useForm<FormValues>()
  const [error, setError] = useState('')
  const { kind, entry } = editor

  /**
   * Xử lý submit form và giữ nguyên giá trị nếu lưu thất bại.
   */
  async function handleSubmit(values: FormValues) {
    if (saving) return
    setError('')
    try {
      await onSave(kind, buildPayload(kind, values), entry?.id)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể lưu dữ liệu MMO.')
    }
  }

  return (
    <HMDrawer
      open
      title={`${entry?.id ? 'Sửa' : 'Thêm'} ${KIND_TITLES[kind]}`}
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
      <p className="hm-drawer-subtitle">Quản lý tài sản MMO đồng bộ và bảo mật.</p>
      <HMForm<FormValues>
        id={formId}
        form={form}
        layout="vertical"
        initialValues={buildInitialValues(kind, entry)}
        disabled={saving}
        requiredMark={false}
        onFinish={(values) => void handleSubmit(values)}
      >
        {kind === 'channels' && <>
          <HMForm.Item name="name" label="Tên kênh" rules={[{ required: true, whitespace: true, message: 'Nhập tên kênh.' }, { max: 120 }]}>
            <HMInput autoFocus maxLength={120} placeholder="Ví dụ: Review Công Nghệ 24h" />
          </HMForm.Item>
          <div className="hm-form-row">
            <HMForm.Item name="platform" label="Nền tảng" rules={[{ required: true }]}><HMSelect options={PLATFORM_OPTIONS} /></HMForm.Item>
            <HMForm.Item name="status" label="Trạng thái" rules={[{ required: true }]}><HMSelect options={CHANNEL_STATUS_OPTIONS} /></HMForm.Item>
          </div>
          <div className="hm-form-row">
            <HMForm.Item name="handle" label="Handle / ID kênh"><HMInput maxLength={120} placeholder="@tenkenh" /></HMForm.Item>
            <HMForm.Item name="niche" label="Ngách (Niche)"><HMInput maxLength={120} placeholder="Review, AI, Tài chính…" /></HMForm.Item>
          </div>
          <HMForm.Item name="followers" label="Số người theo dõi"><HMInputNumber min={0} max={2000000000} precision={0} /></HMForm.Item>
        </>}

        {kind === 'campaigns' && <>
          <HMForm.Item name="name" label="Tên chiến dịch" rules={[{ required: true, whitespace: true, message: 'Nhập tên chiến dịch.' }, { max: 160 }]}>
            <HMInput autoFocus maxLength={160} placeholder="Ví dụ: Shopee Affiliate 12.12" />
          </HMForm.Item>
          <div className="hm-form-row">
            <HMForm.Item name="type" label="Loại hình" rules={[{ required: true }]}><HMSelect options={CAMPAIGN_TYPE_OPTIONS} /></HMForm.Item>
            <HMForm.Item name="status" label="Trạng thái" rules={[{ required: true }]}><HMSelect options={CAMPAIGN_STATUS_OPTIONS} /></HMForm.Item>
          </div>
          <div className="hm-form-row">
            <HMForm.Item name="budgetVnd" label="Ngân sách dự kiến (VNĐ)"><HMInputNumber min={0} max={1000000000000} precision={0} step={50000} /></HMForm.Item>
            <HMForm.Item name="targetRevenueVnd" label="Mục tiêu doanh thu (VNĐ)"><HMInputNumber min={0} max={1000000000000} precision={0} step={100000} /></HMForm.Item>
          </div>
          <div className="hm-form-row">
            <HMForm.Item name="startDate" label="Ngày bắt đầu"><HMDatePicker /></HMForm.Item>
            <HMForm.Item name="endDate" label="Ngày kết thúc"><HMDatePicker /></HMForm.Item>
          </div>
        </>}

        {kind === 'assets' && <>
          <HMForm.Item name="label" label="Tên tài nguyên" rules={[{ required: true, whitespace: true, message: 'Nhập tên tài nguyên.' }, { max: 160 }]}>
            <HMInput autoFocus maxLength={160} placeholder="Ví dụ: Proxy US #01, Prompt Hook 3s…" />
          </HMForm.Item>
          <div className="hm-form-row">
            <HMForm.Item name="kind" label="Phân loại" rules={[{ required: true }]}><HMSelect options={ASSET_KIND_OPTIONS} /></HMForm.Item>
            <HMForm.Item name="status" label="Trạng thái" rules={[{ required: true }]}><HMSelect options={ASSET_STATUS_OPTIONS} /></HMForm.Item>
          </div>
          <HMForm.Item name="channelId" label="Gắn vào kênh (không bắt buộc)">
            <HMSelect allowClear placeholder="Chọn kênh sở hữu" options={channels.map((ch) => ({ value: ch.id, label: `${ch.name} (${ch.platform})` }))} />
          </HMForm.Item>
          <div className="hm-form-row">
            <HMForm.Item name="metaUrl" label="Link / Host công khai"><HMInput maxLength={1000} placeholder="https://… hoặc IP:Port" /></HMForm.Item>
            <HMForm.Item name="metaTag" label="Nhãn / Ngách"><HMInput maxLength={200} placeholder="US, Shopee, TikTok…" /></HMForm.Item>
          </div>
          <HMForm.Item name="secret" label={entry?.id ? 'Thông tin bí mật mới (để trống nếu giữ nguyên)' : 'Thông tin bí mật / Nội dung Prompt (mã hóa AES-256)'}>
            <HMTextArea rows={3} maxLength={4000} placeholder="User:pass proxy, cookie, API key hoặc nội dung prompt…" />
          </HMForm.Item>
          <HMForm.Item name="expiresAt" label="Ngày hết hạn (không bắt buộc)"><HMDatePicker /></HMForm.Item>
        </>}

        <HMForm.Item name="notes" label="Ghi chú (không bắt buộc)" rules={[{ max: 2500 }]}>
          <HMTextArea rows={3} maxLength={2500} placeholder="Chi tiết bổ sung…" />
        </HMForm.Item>
        {error && <HMAlert type="error" title={error} />}
      </HMForm>
    </HMDrawer>
  )
}

// #endregion
