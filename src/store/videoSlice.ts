import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { api, type VideoIntegration, type VideoJob, type VideoJobOptions, type VideoPreset } from '../lib/api'
import { toStoreError, type StoreError } from './errors'

// #region Types & Constants

type VideoState = {
  jobs: VideoJob[]
  presets: VideoPreset[]
  integrations: VideoIntegration[]
  status: 'idle' | 'loading' | 'ready' | 'error'
  mutating: boolean
  error: StoreError | null
}

const initialState: VideoState = {
  jobs: [],
  presets: [],
  integrations: [],
  status: 'idle',
  mutating: false,
  error: null,
}

// #endregion

// #region Base Helpers

/**
 * Chèn mới hoặc cập nhật phần tử theo id trong mảng state.
 * @param list Mảng hiện tại.
 * @param item Phần tử mới.
 */
function upsertById<T extends { id: string }>(list: T[], item: T) {
  const idx = list.findIndex((row) => row.id === item.id)
  if (idx < 0) list.unshift(item)
  else list[idx] = item
}

/**
 * Xóa phần tử theo id khỏi mảng state.
 * @param list Mảng hiện tại.
 * @param id Mã cần xóa.
 */
function removeById<T extends { id: string }>(list: T[], id: string) {
  const idx = list.findIndex((row) => row.id === id)
  if (idx >= 0) list.splice(idx, 1)
}

// #endregion

// #region Async Thunks

/**
 * Tải danh sách Video Jobs, Presets và trạng thái các ô API Key tích hợp.
 */
export const fetchVideoData = createAsyncThunk<
  { jobs: VideoJob[]; presets: VideoPreset[]; integrations: VideoIntegration[] },
  void,
  { rejectValue: StoreError }
>('video/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const [jobsRes, presetsRes, intRes] = await Promise.all([
      api<{ items: VideoJob[] }>('/video/jobs'),
      api<{ items: VideoPreset[] }>('/video/presets'),
      api<{ items: VideoIntegration[] }>('/video/integrations'),
    ])
    return { jobs: jobsRes.items, presets: presetsRes.items, integrations: intRes.items }
  } catch (cause) {
    return rejectWithValue(toStoreError(cause))
  }
})

/**
 * Tạo một batch video jobs mới từ danh sách URL và tùy chọn.
 */
export const createVideoBatch = createAsyncThunk<
  VideoJob[],
  { urls: string[]; presetId?: string | null; options: VideoJobOptions },
  { rejectValue: StoreError }
>('video/createBatch', async (payload, { rejectWithValue }) => {
  try {
    const res = await api<{ items: VideoJob[] }>('/video/jobs/batch', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    return res.items
  } catch (cause) {
    return rejectWithValue(toStoreError(cause))
  }
})

/**
 * Hủy một video job đang ở trạng thái queued.
 */
export const cancelVideoJob = createAsyncThunk<VideoJob, string, { rejectValue: StoreError }>(
  'video/cancelJob',
  async (id, { rejectWithValue }) => {
    try {
      return await api<VideoJob>(`/video/jobs/${id}/cancel`, { method: 'POST', body: JSON.stringify({}) })
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

/**
 * Thử lại một video job đã lỗi hoặc đã hủy.
 */
export const retryVideoJob = createAsyncThunk<VideoJob, string, { rejectValue: StoreError }>(
  'video/retryJob',
  async (id, { rejectWithValue }) => {
    try {
      return await api<VideoJob>(`/video/jobs/${id}/retry`, { method: 'POST', body: JSON.stringify({}) })
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

/**
 * Xóa một video job và file output trên server.
 */
export const deleteVideoJob = createAsyncThunk<string, string, { rejectValue: StoreError }>(
  'video/deleteJob',
  async (id, { rejectWithValue }) => {
    try {
      await api(`/video/jobs/${id}`, { method: 'DELETE' })
      return id
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

/**
 * Tạo mới hoặc cập nhật một Video Preset.
 */
export const saveVideoPreset = createAsyncThunk<
  VideoPreset,
  { name: string; options: VideoJobOptions; id?: string },
  { rejectValue: StoreError }
>('video/savePreset', async ({ name, options, id }, { rejectWithValue }) => {
  try {
    return await api<VideoPreset>(id ? `/video/presets/${id}` : '/video/presets', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify({ name, options }),
    })
  } catch (cause) {
    return rejectWithValue(toStoreError(cause))
  }
})

/**
 * Xóa một Video Preset.
 */
export const deleteVideoPreset = createAsyncThunk<string, string, { rejectValue: StoreError }>(
  'video/deletePreset',
  async (id, { rejectWithValue }) => {
    try {
      await api(`/video/presets/${id}`, { method: 'DELETE' })
      return id
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

// #endregion

// #region Slice

const slice = createSlice({
  name: 'video',
  initialState,
  reducers: {
    /**
     * Cập nhật tiến độ job real-time nhận từ SSE stream.
     */
    upsertJobFromStream(state, { payload }: PayloadAction<VideoJob>) {
      upsertById(state.jobs, payload)
    },
    /**
     * Thêm job cục bộ trong chế độ preview.
     */
    previewAddJobs(state, { payload }: PayloadAction<VideoJob[]>) {
      for (const job of [...payload].reverse()) upsertById(state.jobs, job)
    },
    /**
     * Xóa job cục bộ trong chế độ preview.
     */
    previewRemoveJob(state, { payload }: PayloadAction<string>) {
      removeById(state.jobs, payload)
    },
    /**
     * Đặt lại state video khi đăng xuất.
     */
    resetVideo: () => initialState,
  },
  extraReducers: (builder) => builder
    .addCase(fetchVideoData.pending, (state) => { state.status = 'loading'; state.error = null })
    .addCase(fetchVideoData.fulfilled, (state, { payload }) => {
      state.status = 'ready'
      state.jobs = payload.jobs
      state.presets = payload.presets
      state.integrations = payload.integrations
    })
    .addCase(fetchVideoData.rejected, (state, action) => {
      state.status = 'error'
      state.error = action.payload || { status: 0, message: 'Không thể tải hàng đợi video.' }
    })
    .addCase(createVideoBatch.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(createVideoBatch.fulfilled, (state, { payload }) => {
      state.mutating = false
      for (const job of [...payload].reverse()) upsertById(state.jobs, job)
    })
    .addCase(createVideoBatch.rejected, (state, action) => {
      state.mutating = false
      state.error = action.payload || { status: 0, message: 'Không thể tạo batch video.' }
    })
    .addCase(cancelVideoJob.fulfilled, (state, { payload }) => { upsertById(state.jobs, payload) })
    .addCase(retryVideoJob.fulfilled, (state, { payload }) => { upsertById(state.jobs, payload) })
    .addCase(deleteVideoJob.fulfilled, (state, { payload }) => { removeById(state.jobs, payload) })
    .addCase(saveVideoPreset.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(saveVideoPreset.fulfilled, (state, { payload }) => { state.mutating = false; upsertById(state.presets, payload) })
    .addCase(saveVideoPreset.rejected, (state, action) => {
      state.mutating = false
      state.error = action.payload || { status: 0, message: 'Không thể lưu preset.' }
    })
    .addCase(deleteVideoPreset.fulfilled, (state, { payload }) => { removeById(state.presets, payload) }),
})

export const videoActions = slice.actions
export const videoReducer = slice.reducer

// #endregion
