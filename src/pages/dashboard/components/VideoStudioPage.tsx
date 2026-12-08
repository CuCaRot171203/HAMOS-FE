import { useEffect, useState } from 'react'
import { HMAlert, HMButton, HMCard, HMConfirmDrawer, HMEmpty, HMIcon, HMInputNumber, HMSelect, HMTable, HMTag, HMTextArea, type HMTableColumns } from '../../../common'
import { DESIGN_PREVIEW } from '../../../config/designPreview'
import { api, type VideoAspectRatio, type VideoJob, type VideoJobOptions, type VideoPreset } from '../../../lib/api'
import { fetchContentItems } from '../../../store/contentSlice'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { cancelVideoJob, createVideoBatch, deleteVideoJob, deleteVideoPreset, fetchVideoData, retryVideoJob, saveVideoPreset, videoActions } from '../../../store/videoSlice'
import { VideoIntegrationsDrawer, VideoPresetDrawer } from './VideoDrawers'

// #region Types & Constants

const STATUS_LABELS: Record<VideoJob['status'], string> = {
  queued: 'Đang chờ',
  downloading: 'Đang tải',
  processing: 'Đang xử lý',
  done: 'Hoàn thành',
  failed: 'Lỗi',
  canceled: 'Đã hủy',
  expired: 'Hết hạn (24h)',
}

const ASPECT_OPTIONS = [
  { value: '9:16', label: '9:16 (TikTok / Shorts)' },
  { value: '16:9', label: '16:9 (YouTube)' },
  { value: 'original', label: 'Giữ nguyên (-c copy)' },
]

// #endregion

// #region Base Helpers

/**
 * Tách danh sách URL hợp lệ từ TextArea (mỗi dòng một link).
 * @param raw Chuỗi nhiều dòng.
 * @returns Mảng URL đã lọc bỏ dòng trống.
 */
function parseUrlLines(raw: string): string[] {
  return raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
}

/**
 * Định dạng kích thước file output thành KB/MB dễ đọc.
 * @param bytes Dung lượng byte.
 * @returns Chuỗi dung lượng.
 */
function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—'
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// #endregion

// #region Component

/**
 * Trang Video Pipeline: nhập batch URL, chọn Preset, theo dõi hàng đợi & SSE tiến độ, xem các ô chờ API Key.
 */
export function VideoStudioPage() {
  const dispatch = useAppDispatch()
  const { jobs, presets, integrations, status, mutating, error } = useAppSelector((state) => state.video)
  const [urlsText, setUrlsText] = useState('')
  const [selectedPresetId, setSelectedPresetId] = useState<string>('custom')
  const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>('9:16')
  const [speed, setSpeed] = useState<number>(1)
  const [muteOriginal, setMuteOriginal] = useState<string>('no')
  const [localError, setLocalError] = useState('')
  const [notice, setNotice] = useState('')
  const [presetDrawer, setPresetDrawer] = useState<{ open: boolean; preset?: VideoPreset }>({ open: false })
  const [integrationsOpen, setIntegrationsOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<VideoJob | null>(null)

  useEffect(() => {
    if (!DESIGN_PREVIEW && status === 'idle') void dispatch(fetchVideoData())
  }, [DESIGN_PREVIEW, status, dispatch])

  useEffect(() => {
    if (DESIGN_PREVIEW) return
    const es = new EventSource('/api/video/jobs/stream', { withCredentials: true })
    es.addEventListener('job', (event) => {
      try {
        const job = JSON.parse((event as MessageEvent).data) as VideoJob
        dispatch(videoActions.upsertJobFromStream(job))
      } catch {
        // Bỏ qua frame SSE không hợp lệ.
      }
    })
    return () => es.close()
  }, [dispatch])

  /**
   * Áp dụng thông số khi người dùng chọn một Preset có sẵn.
   */
  function handlePresetSelect(value: string) {
    setSelectedPresetId(value)
    const found = presets.find((p) => p.id === value)
    if (!found) return
    setAspectRatio(found.options.aspectRatio)
    setSpeed(found.options.speed)
    setMuteOriginal(found.options.muteOriginal ? 'yes' : 'no')
  }

  /**
   * Tạo batch video jobs từ các URL đã dán.
   */
  async function handleCreateBatch() {
    setLocalError('')
    setNotice('')
    const urls = parseUrlLines(urlsText)
    if (!urls.length) {
      setLocalError('Vui lòng dán ít nhất 1 đường dẫn video (mỗi dòng 1 link).')
      return
    }
    const options: VideoJobOptions = { aspectRatio, speed, muteOriginal: muteOriginal === 'yes' }
    if (DESIGN_PREVIEW) {
      const mockJobs: VideoJob[] = urls.map((url) => ({
        id: crypto.randomUUID(),
        contentItemId: null,
        presetId: selectedPresetId === 'custom' ? null : selectedPresetId,
        sourceUrl: url,
        options,
        status: 'queued',
        progress: 0,
        attempts: 0,
        maxAttempts: 2,
        hasOutput: false,
        outputMeta: {},
        errorMessage: '',
        expiresAt: null,
      }))
      dispatch(videoActions.previewAddJobs(mockJobs))
      setUrlsText('')
      setNotice(`Đã thêm ${mockJobs.length} video vào hàng đợi (preview).`)
      return
    }
    try {
      const created = await dispatch(createVideoBatch({
        urls,
        presetId: selectedPresetId === 'custom' ? null : selectedPresetId,
        options,
      })).unwrap()
      setUrlsText('')
      setNotice(`Đã đưa ${created.length} video vào hàng đợi xử lý tuần tự.`)
    } catch (cause) {
      setLocalError(cause instanceof Error ? cause.message : 'Không thể tạo hàng đợi.')
    }
  }

  /**
   * Đẩy video thành phẩm sang Content Pipeline Board (Phase 2).
   */
  async function handlePushToContent(job: VideoJob) {
    if (DESIGN_PREVIEW) {
      setNotice('Đã mô phỏng đẩy sang Content Board.')
      return
    }
    try {
      await api(`/video/jobs/${job.id}/to-content`, { method: 'POST', body: JSON.stringify({}) })
      void dispatch(fetchContentItems())
      void dispatch(fetchVideoData())
      setNotice('Đã đẩy video sang Content Board (cột Edit / Render).')
    } catch (cause) {
      setLocalError(cause instanceof Error ? cause.message : 'Không thể đẩy sang Content Board.')
    }
  }

  /**
   * Lưu Preset xử lý video.
   */
  async function handleSavePreset(name: string, options: VideoJobOptions, id?: string) {
    await dispatch(saveVideoPreset({ name, options, id })).unwrap()
    setPresetDrawer({ open: false })
  }

  const columns: HMTableColumns<VideoJob> = [
    {
      title: 'Nguồn video',
      dataIndex: 'sourceUrl',
      render: (_, row) => (
        <>
          <strong className="dash-video-url">{row.sourceUrl}</strong>
          <small className="hm-table-note">
            {row.options.aspectRatio} · {row.options.speed}x{row.options.muteOriginal ? ' · Tắt tiếng' : ''}
            {row.outputMeta?.sizeBytes ? ` · ${formatBytes(row.outputMeta.sizeBytes)}` : ''}
          </small>
        </>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (val: VideoJob['status'], row) => (
        <div>
          <HMTag>{STATUS_LABELS[val]}</HMTag>
          {row.errorMessage && <small className="dash-danger">{row.errorMessage}</small>}
        </div>
      ),
    },
    {
      title: 'Tiến độ',
      dataIndex: 'progress',
      render: (pct: number) => (
        <div className="dash-progress">
          <div className="dash-progress-bar" style={{ width: `${pct}%` }} />
          <span>{pct}%</span>
        </div>
      ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, row) => (
        <div className="dash-row-actions">
          {row.status === 'queued' && <HMButton type="text" onClick={() => void dispatch(cancelVideoJob(row.id))}>Hủy</HMButton>}
          {(row.status === 'failed' || row.status === 'canceled') && <HMButton type="text" onClick={() => void dispatch(retryVideoJob(row.id))}>Thử lại</HMButton>}
          {row.hasOutput && (
            <HMButton type="text" onClick={() => { window.open(`/api/video/jobs/${row.id}/download`, '_blank', 'noopener') }}>Tải MP4</HMButton>
          )}
          {!row.contentItemId && <HMButton type="text" onClick={() => void handlePushToContent(row)}>Đẩy Content</HMButton>}
          <HMButton type="text" className="dash-delete" onClick={() => setDeleteTarget(row)}>Xóa</HMButton>
        </div>
      ),
    },
  ]

  const pendingKeyCount = integrations.filter((item) => item.category === 'api_key' && !item.configured).length

  return (
    <div className="dash-video-page">
      {(error || localError) && <HMAlert type="error" title={localError || error?.message || ''} />}
      {notice && <HMAlert type="success" title={notice} />}

      <div className="dash-toolbar">
        <HMButton onClick={() => setPresetDrawer({ open: true })}>
          <HMIcon name="plus" />Tạo Preset mới
        </HMButton>
        <HMButton onClick={() => setIntegrationsOpen(true)}>
          <HMIcon name="info" />Ô chờ API Key ({pendingKeyCount} chưa cấu hình)
        </HMButton>
      </div>

      <HMCard className="dash-panel">
        <div className="dash-video-batch">
          <div className="dash-video-batch-urls">
            <label htmlFor="video-batch-urls"><strong>Danh sách link video (tối đa 20 link / batch)</strong></label>
            <HMTextArea
              id="video-batch-urls"
              rows={4}
              value={urlsText}
              onChange={(e) => setUrlsText(e.target.value)}
              placeholder={'https://www.tiktok.com/@...\nhttps://youtube.com/shorts/...'}
            />
          </div>
          <div className="dash-video-batch-opts">
            <HMSelect
              aria-label="Chọn Preset"
              value={selectedPresetId}
              onChange={handlePresetSelect}
              options={[{ value: 'custom', label: 'Tùy chỉnh thủ công' }, ...presets.map((p) => ({ value: p.id, label: p.name }))]}
            />
            <HMSelect aria-label="Tỉ lệ khung hình" value={aspectRatio} onChange={(v) => setAspectRatio(v as VideoAspectRatio)} options={ASPECT_OPTIONS} />
            <div className="hm-form-row">
              <HMInputNumber aria-label="Tốc độ" min={0.5} max={2} step={0.1} precision={1} value={speed} onChange={(v) => setSpeed(Number(v || 1))} />
              <HMSelect aria-label="Âm thanh gốc" value={muteOriginal} onChange={setMuteOriginal} options={[{ value: 'no', label: 'Giữ tiếng' }, { value: 'yes', label: 'Tắt tiếng' }]} />
            </div>
            <HMButton type="primary" loading={mutating} onClick={() => void handleCreateBatch()}>
              <HMIcon name="video" />Đưa vào hàng đợi
            </HMButton>
          </div>
        </div>
      </HMCard>

      {presets.length > 0 && (
        <div className="dash-preset-strip">
          {presets.map((p) => (
            <HMTag key={p.id}>
              {p.name} ({p.options.aspectRatio})
              <button type="button" className="dash-tag-del" aria-label={`Xóa ${p.name}`} onClick={() => void dispatch(deleteVideoPreset(p.id))}>×</button>
            </HMTag>
          ))}
        </div>
      )}

      <HMCard className="dash-panel">
        {jobs.length ? (
          <HMTable<VideoJob> rowKey="id" dataSource={jobs} columns={columns} />
        ) : (
          <HMEmpty title="Hàng đợi video đang trống." text="Dán danh sách link TikTok, YouTube Shorts hoặc Reels ở trên để bắt đầu kéo và xử lý tuần tự." />
        )}
      </HMCard>

      {presetDrawer.open && (
        <VideoPresetDrawer
          preset={presetDrawer.preset}
          saving={mutating}
          onClose={() => setPresetDrawer({ open: false })}
          onSave={handleSavePreset}
        />
      )}

      {integrationsOpen && (
        <VideoIntegrationsDrawer
          items={integrations}
          onClose={() => setIntegrationsOpen(false)}
        />
      )}

      <HMConfirmDrawer
        open={Boolean(deleteTarget)}
        title="Xóa Video Job"
        busy={mutating}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          if (DESIGN_PREVIEW) dispatch(videoActions.previewRemoveJob(deleteTarget.id))
          else void dispatch(deleteVideoJob(deleteTarget.id))
          setDeleteTarget(null)
        }}
      >
        <p>Xóa job <strong>{deleteTarget?.sourceUrl}</strong> và file thành phẩm (nếu có) khỏi ổ đĩa?</p>
      </HMConfirmDrawer>
    </div>
  )
}

// #endregion
