import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { api, type AutomationLog, type AutomationRule } from '../lib/api'
import { toStoreError, type StoreError } from './errors'

// #region Types & Constants

type AutomationState = {
  rules: AutomationRule[]
  logs: AutomationLog[]
  status: 'idle' | 'loading' | 'ready' | 'error'
  mutating: boolean
  error: StoreError | null
}

const initialState: AutomationState = {
  rules: [],
  logs: [],
  status: 'idle',
  mutating: false,
  error: null,
}

// #endregion

// #region Base Helpers

/**
 * Chèn mới hoặc cập nhật rule theo id trong Redux state.
 * @param list Danh sách rules.
 * @param item Rule mới.
 */
function upsertRule(list: AutomationRule[], item: AutomationRule) {
  const idx = list.findIndex((row) => row.id === item.id)
  if (idx < 0) list.unshift(item)
  else list[idx] = item
}

// #endregion

// #region Async Thunks

/**
 * Tải danh sách Automation Rules và Logs gần nhất từ Backend.
 */
export const fetchAutomationData = createAsyncThunk<
  { rules: AutomationRule[]; logs: AutomationLog[] },
  void,
  { rejectValue: StoreError }
>('automation/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const [rulesRes, logsRes] = await Promise.all([
      api<{ items: AutomationRule[] }>('/automation/rules'),
      api<{ items: AutomationLog[] }>('/automation/logs'),
    ])
    return { rules: rulesRes.items, logs: logsRes.items }
  } catch (cause) {
    return rejectWithValue(toStoreError(cause))
  }
})

/**
 * Tạo mới hoặc cập nhật một Automation Rule.
 */
export const saveAutomationRule = createAsyncThunk<
  AutomationRule,
  { content: object; id?: string },
  { rejectValue: StoreError }
>('automation/saveRule', async ({ content, id }, { rejectWithValue }) => {
  try {
    return await api<AutomationRule>(id ? `/automation/rules/${id}` : '/automation/rules', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(content),
    })
  } catch (cause) {
    return rejectWithValue(toStoreError(cause))
  }
})

/**
 * Bật hoặc tắt một Automation Rule.
 */
export const toggleAutomationRule = createAsyncThunk<
  AutomationRule,
  { id: string; enabled: boolean },
  { rejectValue: StoreError }
>('automation/toggleRule', async ({ id, enabled }, { rejectWithValue }) => {
  try {
    return await api<AutomationRule>(`/automation/rules/${id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ enabled }),
    })
  } catch (cause) {
    return rejectWithValue(toStoreError(cause))
  }
})

/**
 * Xóa một Automation Rule.
 */
export const deleteAutomationRule = createAsyncThunk<string, string, { rejectValue: StoreError }>(
  'automation/deleteRule',
  async (id, { rejectWithValue }) => {
    try {
      await api(`/automation/rules/${id}`, { method: 'DELETE' })
      return id
    } catch (cause) {
      return rejectWithValue(toStoreError(cause))
    }
  },
)

// #endregion

// #region Slice

const slice = createSlice({
  name: 'automation',
  initialState,
  reducers: {
    /**
     * Chèn hoặc cập nhật rule trong chế độ preview.
     */
    previewUpsert(state, { payload }: PayloadAction<AutomationRule>) {
      upsertRule(state.rules, payload)
    },
    /**
     * Xóa rule trong chế độ preview.
     */
    previewRemove(state, { payload }: PayloadAction<string>) {
      const idx = state.rules.findIndex((row) => row.id === payload)
      if (idx >= 0) state.rules.splice(idx, 1)
    },
    /**
     * Đặt lại state automation khi đăng xuất.
     */
    resetAutomation: () => initialState,
  },
  extraReducers: (builder) => builder
    .addCase(fetchAutomationData.pending, (state) => { state.status = 'loading'; state.error = null })
    .addCase(fetchAutomationData.fulfilled, (state, { payload }) => {
      state.status = 'ready'
      state.rules = payload.rules
      state.logs = payload.logs
    })
    .addCase(fetchAutomationData.rejected, (state, action) => {
      state.status = 'error'
      state.error = action.payload || { status: 0, message: 'Không thể tải danh sách tự động hóa.' }
    })
    .addCase(saveAutomationRule.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(saveAutomationRule.fulfilled, (state, { payload }) => { state.mutating = false; upsertRule(state.rules, payload) })
    .addCase(saveAutomationRule.rejected, (state, action) => {
      state.mutating = false
      state.error = action.payload || { status: 0, message: 'Không thể lưu rule.' }
    })
    .addCase(toggleAutomationRule.fulfilled, (state, { payload }) => { upsertRule(state.rules, payload) })
    .addCase(deleteAutomationRule.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(deleteAutomationRule.fulfilled, (state, { payload }) => {
      state.mutating = false
      const idx = state.rules.findIndex((row) => row.id === payload)
      if (idx >= 0) state.rules.splice(idx, 1)
    })
    .addCase(deleteAutomationRule.rejected, (state, action) => {
      state.mutating = false
      state.error = action.payload || { status: 0, message: 'Không thể xóa rule.' }
    }),
})

export const automationActions = slice.actions
export const automationReducer = slice.reducer

// #endregion
