import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { api, type ContentItem, type ContentStage } from '../lib/api'
import { toStoreError, type StoreError } from './errors'

// #region Types & Constants

type ContentState = {
  items: ContentItem[]
  status: 'idle' | 'loading' | 'ready' | 'error'
  mutating: boolean
  error: StoreError | null
}

const initialState: ContentState = {
  items: [],
  status: 'idle',
  mutating: false,
  error: null,
}

// #endregion

// #region Base Helpers

/**
 * Chèn mới hoặc cập nhật ContentItem theo id trong danh sách state.
 * @param list Mảng ContentItem hiện tại.
 * @param item Bản ghi cần chèn hoặc cập nhật.
 */
function upsertContent(list: ContentItem[], item: ContentItem) {
  const index = list.findIndex((row) => row.id === item.id)
  if (index < 0) list.unshift(item)
  else list[index] = item
}

// #endregion

// #region Async Thunks

/**
 * Tải danh sách ContentItem của người dùng từ Backend.
 */
export const fetchContentItems = createAsyncThunk<ContentItem[], void, { rejectValue: StoreError }>(
  'content/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api<{ items: ContentItem[] }>('/content')
      return data.items
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

/**
 * Tạo mới hoặc cập nhật toàn bộ thông tin một ContentItem.
 */
export const saveContentItem = createAsyncThunk<ContentItem, { content: object; id?: string }, { rejectValue: StoreError }>(
  'content/save',
  async ({ content, id }, { rejectWithValue }) => {
    try {
      return await api<ContentItem>(id ? `/content/${id}` : '/content', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(content),
      })
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

/**
 * Đổi nhanh giai đoạn Kanban (stage) của một ContentItem.
 */
export const updateContentStage = createAsyncThunk<ContentItem, { id: string; stage: ContentStage }, { rejectValue: StoreError }>(
  'content/updateStage',
  async ({ id, stage }, { rejectWithValue }) => {
    try {
      return await api<ContentItem>(`/content/${id}/stage`, {
        method: 'PATCH',
        body: JSON.stringify({ stage }),
      })
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

/**
 * Xóa một ContentItem theo id.
 */
export const deleteContentItem = createAsyncThunk<string, string, { rejectValue: StoreError }>(
  'content/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api(`/content/${id}`, { method: 'DELETE' })
      return id
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

// #endregion

// #region Slice

const slice = createSlice({
  name: 'content',
  initialState,
  reducers: {
    /**
     * Chèn hoặc cập nhật ContentItem trong chế độ preview cục bộ.
     */
    previewUpsert(state, { payload }: PayloadAction<ContentItem>) {
      upsertContent(state.items, payload)
    },
    /**
     * Xóa ContentItem trong chế độ preview cục bộ.
     */
    previewRemove(state, { payload }: PayloadAction<string>) {
      const index = state.items.findIndex((item) => item.id === payload)
      if (index >= 0) state.items.splice(index, 1)
    },
    /**
     * Đặt lại danh sách content khi đăng xuất.
     */
    resetContent: () => initialState,
  },
  extraReducers: (builder) => builder
    .addCase(fetchContentItems.pending, (state) => { state.status = 'loading'; state.error = null })
    .addCase(fetchContentItems.fulfilled, (state, { payload }) => { state.status = 'ready'; state.items = payload })
    .addCase(fetchContentItems.rejected, (state, action) => {
      state.status = 'error'
      state.error = action.payload || { status: 0, message: 'Không thể tải danh sách content.' }
    })
    .addCase(saveContentItem.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(saveContentItem.fulfilled, (state, { payload }) => { state.mutating = false; upsertContent(state.items, payload) })
    .addCase(saveContentItem.rejected, (state, action) => {
      state.mutating = false
      state.error = action.payload || { status: 0, message: 'Không thể lưu content.' }
    })
    .addCase(updateContentStage.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(updateContentStage.fulfilled, (state, { payload }) => { state.mutating = false; upsertContent(state.items, payload) })
    .addCase(updateContentStage.rejected, (state, action) => {
      state.mutating = false
      state.error = action.payload || { status: 0, message: 'Không thể đổi trạng thái.' }
    })
    .addCase(deleteContentItem.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(deleteContentItem.fulfilled, (state, { payload }) => {
      state.mutating = false
      const index = state.items.findIndex((item) => item.id === payload)
      if (index >= 0) state.items.splice(index, 1)
    })
    .addCase(deleteContentItem.rejected, (state, action) => {
      state.mutating = false
      state.error = action.payload || { status: 0, message: 'Không thể xóa content.' }
    }),
})

export const contentActions = slice.actions
export const contentReducer = slice.reducer

// #endregion
