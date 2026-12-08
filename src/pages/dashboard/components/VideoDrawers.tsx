import { useId, useState } from 'react'
import { HMAlert, HMButton, HMDrawer, HMForm, HMInput, HMInputNumber, HMSelect, HMTag } from '../../../common'
import type { VideoAspectRatio, VideoIntegration, VideoJobOptions, VideoPreset } from '../../../lib/api'

// #region Types & Constants

type PresetFormValues = {
  name: string
  aspectRatio: VideoAspectRatio
  speed: number
  muteOriginal: string
  trimStart?: number
  trimEnd?: number
}

const ASPECT_OPTIONS = [
  { value: '9:16', label: '9:16 (TikTok / Shorts / Reels)' },
  { value: '16:9', label: '16:9 (YouTube ngang)' },
  { value: 'original', label: 'Giữ nguyên tỉ lệ gốc (-c copy)' },
]

// #endregion

// #region Components

/**
 * Drawer tạo/sửa cấu hình Preset xử lý video.
 */
export function VideoPresetDrawer({ preset, saving, onClose, onSave }: {
  preset?: VideoPreset
  saving: boolean
  onClose: () => void
  onSave: (name: string, options: VideoJobOptions, id?: string) => Promise<void>
}) {
  const formId = useId()
  const [form] = HMForm.useForm<PresetFormValues>()
  const [error, setError] = useState('')

  /**
   * Submit form tạo hoặc cập nhật Preset.
   */
  async function handleSubmit(values: PresetFormValues) {
    if (saving) return
    setError('')
    try {
      await onSave(
        values.name.trim(),
        {
          aspectRatio: values.aspectRatio,
          speed: values.speed,
          muteOriginal: values.muteOriginal === 'yes',
          trimStart: values.trimStart || 0,
          trimEnd: values.trimEnd || 0,
        },
        preset?.id,
      )
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể lưu preset.')
    }
  }

  return (
    <HMDrawer
      open
      title={preset ? 'Sửa Preset Video' : 'Tạo Preset Video'}
      keyboard={!saving}
      mask={{ closable: !saving }}
      closable={{ placement: 'end', disabled: saving }}
      onClose={() => { if (!saving) onClose() }}
      footer={
        <div className="hm-drawer-actions">
          <HMButton disabled={saving} onClick={onClose}>Hủy</HMButton>
          <HMButton type="primary" htmlType="submit" form={formId} loading={saving}>Lưu Preset</HMButton>
        </div>
      }
    >
      <p className="hm-drawer-subtitle">Lưu cấu hình render hay dùng để áp dụng nhanh cho batch.</p>
      <HMForm<PresetFormValues>
        id={formId}
        form={form}
        layout="vertical"
        initialValues={{
          name: preset?.name || '',
          aspectRatio: preset?.options.aspectRatio || '9:16',
          speed: preset?.options.speed ?? 1,
          muteOriginal: preset?.options.muteOriginal ? 'yes' : 'no',
          trimStart: preset?.options.trimStart || 0,
          trimEnd: preset?.options.trimEnd || 0,
        }}
        disabled={saving}
        requiredMark={false}
        onFinish={(values) => void handleSubmit(values)}
      >
        <HMForm.Item name="name" label="Tên Preset" rules={[{ required: true, whitespace: true, message: 'Nhập tên preset.' }, { max: 120 }]}>
          <HMInput autoFocus maxLength={120} placeholder="Ví dụ: Shorts 9:16 tốc độ 1.1x" />
        </HMForm.Item>
        <HMForm.Item name="aspectRatio" label="Tỉ lệ khung hình" rules={[{ required: true }]}>
          <HMSelect options={ASPECT_OPTIONS} />
        </HMForm.Item>
        <div className="hm-form-row">
          <HMForm.Item name="speed" label="Tốc độ phát (0.5x – 2.0x)" rules={[{ required: true }]}>
            <HMInputNumber min={0.5} max={2} step={0.1} precision={1} />
          </HMForm.Item>
          <HMForm.Item name="muteOriginal" label="Âm thanh gốc" rules={[{ required: true }]}>
            <HMSelect options={[{ value: 'no', label: 'Giữ âm thanh' }, { value: 'yes', label: 'Tắt tiếng (-an)' }]} />
          </HMForm.Item>
        </div>
        <div className="hm-form-row">
          <HMForm.Item name="trimStart" label="Cắt từ giây">
            <HMInputNumber min={0} max={3600} precision={0} />
          </HMForm.Item>
          <HMForm.Item name="trimEnd" label="Đến giây (0 = hết)">
            <HMInputNumber min={0} max={3600} precision={0} />
          </HMForm.Item>
        </div>
        {error && <HMAlert type="error" title={error} />}
      </HMForm>
    </HMDrawer>
  )
}

/**
 * Drawer hiển thị trạng thái các ô chờ API Key và công cụ xử lý local (yt-dlp, ffmpeg).
 */
export function VideoIntegrationsDrawer({ items, onClose }: {
  items: VideoIntegration[]
  onClose: () => void
}) {
  return (
    <HMDrawer
      open
      title="Ô chờ API Key & Công cụ hệ thống"
      size={520}
      onClose={onClose}
      footer={<div className="hm-drawer-actions"><HMButton onClick={onClose}>Đóng</HMButton></div>}
    >
      <p className="hm-drawer-subtitle">
        Các ô chờ API Key dưới đây được đọc từ biến môi trường <code>HAMOS-BE/api/.env</code> để bảo mật tuyệt đối (không lộ key ra trình duyệt).
      </p>
      <div className="dash-integration-list">
        {items.map((item) => (
          <div className="dash-integration-item" key={item.key}>
            <div className="dash-integration-top">
              <strong>{item.label}</strong>
              <HMTag className={item.configured ? 'dash-tag-ok' : ''}>
                {item.configured ? 'Đã cấu hình' : 'Chờ API Key'}
              </HMTag>
            </div>
            <p className="hm-table-note">Biến <code>{item.envName}</code> · {item.note}</p>
          </div>
        ))}
      </div>
    </HMDrawer>
  )
}

// #endregion
