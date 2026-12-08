import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api, loadWorkspace, type Entry, type Kind, type Workspace, type Task, type TimelineEvent, type Transaction } from '../lib/api'
import { checkSession, sessionExpired, signOut } from './authSlice'
import { toStoreError, type StoreError } from './errors'

export type WorkspaceState = { data: Workspace; status: 'idle' | 'loading' | 'ready' | 'error'; mutating: boolean; error: StoreError | null }
const initialState: WorkspaceState = { data: { tasks: [], events: [], transactions: [] }, status: 'idle', mutating: false, error: null }
export const fetchWorkspace = createAsyncThunk<Workspace, void, { state: { workspace: WorkspaceState }; rejectValue: StoreError }>(
  'workspace/fetch', async (_, { rejectWithValue }) => {
    try { return await loadWorkspace() } catch (cause) { return rejectWithValue(toStoreError(cause)) }
  }, { condition: (_, { getState }) => getState().workspace.status !== 'loading' },
)
export const saveWorkspaceEntry = createAsyncThunk<{ kind: Kind; entry: Entry }, { kind: Kind; content: object; id?: string }, { rejectValue: StoreError }>(
  'workspace/save', async ({ kind, content, id }, { rejectWithValue }) => {
    try { return { kind, entry: await api<Entry>(`/workspace/${kind}${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body: JSON.stringify(content) }) } }
    catch (cause) { return rejectWithValue(toStoreError(cause)) }
  },
)
export const deleteWorkspaceEntry = createAsyncThunk<{ kind: Kind; id: string }, { kind: Kind; id: string }, { rejectValue: StoreError }>(
  'workspace/delete', async ({ kind, id }, { rejectWithValue }) => {
    try { await api(`/workspace/${kind}/${id}`, { method: 'DELETE' }); return { kind, id } }
    catch (cause) { return rejectWithValue(toStoreError(cause)) }
  },
)
const slice = createSlice({
  name: 'workspace', initialState, reducers: {},
  extraReducers: (builder) => builder
    .addCase(fetchWorkspace.pending, (state) => { state.status = 'loading'; state.error = null })
    .addCase(fetchWorkspace.fulfilled, (state, action) => { state.data = action.payload; state.status = 'ready'; state.error = null })
    .addCase(fetchWorkspace.rejected, (state, action) => { state.status = 'error'; state.error = action.payload || { message: 'Không thể tải dữ liệu.', status: 0 } })
    .addCase(saveWorkspaceEntry.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(saveWorkspaceEntry.fulfilled, (state, { payload: { kind, entry } }) => {
      const items: Entry[] = state.data[kind]
      const index = items.findIndex((item) => item.id === entry.id)
      if (index < 0) items.push(entry); else items[index] = entry
      if (kind === 'tasks') state.data.tasks = items as Task[]
      if (kind === 'events') state.data.events = items as TimelineEvent[]
      if (kind === 'transactions') state.data.transactions = items as Transaction[]
      state.mutating = false; state.error = null
    })
    .addCase(saveWorkspaceEntry.rejected, (state, action) => { state.mutating = false; state.error = action.payload || { message: 'Không thể lưu dữ liệu.', status: 0 } })
    .addCase(deleteWorkspaceEntry.pending, (state) => { state.mutating = true; state.error = null })
    .addCase(deleteWorkspaceEntry.fulfilled, (state, { payload: { kind, id } }) => {
      if (kind === 'tasks') state.data.tasks = state.data.tasks.filter((item) => item.id !== id)
      if (kind === 'events') state.data.events = state.data.events.filter((item) => item.id !== id)
      if (kind === 'transactions') state.data.transactions = state.data.transactions.filter((item) => item.id !== id)
      state.mutating = false; state.error = null
    })
    .addCase(deleteWorkspaceEntry.rejected, (state, action) => { state.mutating = false; state.error = action.payload || { message: 'Không thể xóa dữ liệu.', status: 0 } })
    .addCase(signOut.fulfilled, () => initialState)
    .addCase(sessionExpired, () => initialState)
    .addCase(checkSession.rejected, (state, action) => action.payload?.status === 401 ? initialState : state),
})
export const workspaceReducer = slice.reducer
