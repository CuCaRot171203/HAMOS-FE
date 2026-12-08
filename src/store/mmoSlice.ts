import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { api, type MmoAsset, type MmoCampaign, type MmoChannel, type MmoPnlResponse } from '../lib/api'
import { toStoreError, type StoreError } from './errors'

// #region Types & Constants

export type MmoResourceKind = 'channels' | 'campaigns' | 'assets'
export type MmoEntry = MmoChannel | MmoCampaign | MmoAsset

type MmoState = {
  channels: MmoChannel[]
  campaigns: MmoCampaign[]
  assets: MmoAsset[]
  pnl: MmoPnlResponse
  status: 'idle' | 'loading' | 'ready' | 'error'
  mutating: boolean
  error: StoreError | null
}

const emptyBucket = () => ({ income: 0, expense: 0, net: 0, roiPercent: null, count: 0 })
const initialState: MmoState = {
  channels: [],
  campaigns: [],
  assets: [],
  pnl: { summary: emptyBucket(), byChannel: {}, byCampaign: {} },
  status: 'idle',
  mutating: false,
  error: null,
}

// #endregion

// #region Base Helpers

/**
 * Thêm mới hoặc cập nhật phần tử theo id trong mảng Redux state.
 * @param list Mảng dữ liệu hiện tại.
 * @param item Phần tử cần chèn hoặc cập nhật.
 */
function upsertById<T extends { id: string }>(list: T[], item: T) {
  const index = list.findIndex((row) => row.id === item.id)
  if (index < 0) list.unshift(item)
  else list[index] = item
}

/**
 * Xóa phần tử theo id khỏi mảng Redux state.
 * @param list Mảng dữ liệu hiện tại.
 * @param id Mã định danh cần xóa.
 */
function removeById<T extends { id: string }>(list: T[], id: string) {
  const index = list.findIndex((row) => row.id === id)
  if (index >= 0) list.splice(index, 1)
}

// #endregion

// #region Async Thunks

/**
 * Tải toàn bộ danh sách kênh, chiến dịch, tài nguyên MMO và P&L theo tháng.
 */
export const fetchMmoData = createAsyncThunk<
  { channels: MmoChannel[]; campaigns: MmoCampaign[]; assets: MmoAsset[]; pnl: MmoPnlResponse },
  { month?: string } | undefined,
  { rejectValue: StoreError }
>('mmo/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const query = params?.month ? `?month=${encodeURIComponent(params.month)}` : ''
    const [ch, cp, as, pnl] = await Promise.all([
      api<{ items: MmoChannel[] }>('/mmo/channels'),
      api<{ items: MmoCampaign[] }>('/mmo/campaigns'),
      api<{ items: MmoAsset[] }>('/mmo/assets'),
      api<MmoPnlResponse>(`/mmo/pnl${query}`),
    ])
    return { channels: ch.items, campaigns: cp.items, assets: as.items, pnl }
  } catch (cause) {
    return rejectWithValue(toStoreError(cause))
  }
})

/**
 * Tải lại số liệu P&L theo tháng hoặc bộ lọc kênh/chiến dịch.
 */
export const fetchMmoPnl = createAsyncThunk<MmoPnlResponse, { month?: string }, { rejectValue: StoreError }>(
  'mmo/fetchPnl',
  async ({ month }, { rejectWithValue }) => {
    try {
      const query = month ? `?month=${encodeURIComponent(month)}` : ''
      return await api<MmoPnlResponse>(`/mmo/pnl${query}`)
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

/**
 * Tạo mới hoặc cập nhật một bản ghi MMO (channel, campaign, asset).
 */
export const saveMmoEntry = createAsyncThunk<
  { kind: MmoResourceKind; item: MmoEntry },
  { kind: MmoResourceKind; content: object; id?: string },
  { rejectValue: StoreError }
>('mmo/save', async ({ kind, content, id }, { rejectWithValue }) => {
  try {
    const item = await api<MmoEntry>(id ? `/mmo/${kind}/${id}` : `/mmo/${kind}`, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(content),
    })
    return { kind, item }
  } catch (cause) {
    return rejectWithValue(toStoreError(cause))
  }
})

/**
 * Xóa một bản ghi MMO theo kind và id.
 */
export const deleteMmoEntry = createAsyncThunk<
  { kind: MmoResourceKind; id: string },
  { kind: MmoResourceKind; id: string },
  { rejectValue: StoreError }
>('mmo/delete', async ({ kind, id }, { rejectWithValue }) => {
  try {
    await api(`/mmo/${kind}/${id}`, { method: 'DELETE' })
    return { kind, id }
  } catch (cause) {
    return rejectWithValue(toStoreError(cause))
  }
})

// #endregion

// #region Slice

const slice = createSlice({
  name: 'mmo',
  initialState,
  reducers: {
    /**
     * Chèn hoặc cập nhật trực tiếp dữ liệu MMO trong chế độ preview cục bộ.
     */
    previewUpsert(state, { payload }: PayloadAction<{ kind: MmoResourceKind; item: MmoEntry }>) {
      upsertById(state[payload.kind] as MmoEntry[], payload.item)
    },
    /**
     * Xóa trực tiếp dữ liệu MMO trong chế độ preview cục bộ.
     */
    previewRemove(state, { payload }: PayloadAction<{ kind: MmoResourceKind; id: string }>) {
      removeById(state[payload.kind] as MmoEntry[], payload.id)
    },
    /**
     * Đặt lại toàn bộ dữ liệu MMO khi đăng xuất.
     */
    resetMmo: () => initialState,
  },
  extraReducers: (builder) => builder
    .addCase(fetchMmoData.pending, (state) => { state.status = 'loading'; state.error = null })
    .addCase(fetchMmoData.fulfilled, (state, { payload }) => {
      state.status = 'ready'
      state.channels = payload.channels
      state.campaigns = payload.campaigns
      state.assets = payload.assets
      state.pnl = payload.pnl
    })
    .addCase(fetchMmoData.rejected, (state, action) => {
      state.status = 'error'
      state.error = action.payload || { status: 0, message: 'Không thể tải dữ liệu MMO.' }
    })
    .addCase(fetchMmoPnl.fulfilled, (state, { payload }) => { state.pnl = payload })
    .addCase(saveMmoEntry.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(saveMmoEntry.fulfilled, (state, { payload }) => {
      state.mutating = false
      upsertById(state[payload.kind] as MmoEntry[], payload.item)
    })
    .addCase(saveMmoEntry.rejected, (state, action) => {
      state.mutating = false
      state.error = action.payload || { status: 0, message: 'Không thể lưu dữ liệu MMO.' }
    })
    .addCase(deleteMmoEntry.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(deleteMmoEntry.fulfilled, (state, { payload }) => {
      state.mutating = false
      removeById(state[payload.kind] as MmoEntry[], payload.id)
    })
    .addCase(deleteMmoEntry.rejected, (state, action) => {
      state.mutating = false
      state.error = action.payload || { status: 0, message: 'Không thể xóa dữ liệu MMO.' }
    }),
})

export const mmoActions = slice.actions
export const mmoReducer = slice.reducer

// #endregion
