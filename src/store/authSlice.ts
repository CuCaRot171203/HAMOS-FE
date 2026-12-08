import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { api, type User } from '../lib/api'
import { toStoreError, type StoreError } from './errors'

export type AuthState = {
  user: User | null
  status: 'idle' | 'loading' | 'authenticated' | 'anonymous' | 'error'
  error: StoreError | null
  signingOut: boolean
}
const initialState: AuthState = { user: null, status: 'idle', error: null, signingOut: false }
export const checkSession = createAsyncThunk<User, void, { state: { auth: AuthState }; rejectValue: StoreError }>(
  'auth/checkSession', async (_, { rejectWithValue }) => {
    try { return (await api<{ user: User }>('/auth/me')).user }
    catch (cause) { return rejectWithValue(toStoreError(cause)) }
  }, { condition: (_, { getState }) => getState().auth.status !== 'loading' },
)
export const signOut = createAsyncThunk<void, void, { rejectValue: StoreError }>('auth/signOut', async (_, { rejectWithValue }) => {
  try { await api('/auth/logout', { method: 'POST', body: '{}' }) }
  catch (cause) { return rejectWithValue(toStoreError(cause)) }
})
const slice = createSlice({
  name: 'auth', initialState,
  reducers: {
    // Only safe public account details enter Redux. Credentials never enter actions.
    signedIn(state, action: PayloadAction<User>) { state.user = action.payload; state.status = 'authenticated'; state.error = null },
    sessionExpired(state) { state.user = null; state.status = 'anonymous'; state.error = null },
  },
  extraReducers: (builder) => builder
    .addCase(checkSession.pending, (state) => { state.status = 'loading'; state.error = null })
    .addCase(checkSession.fulfilled, (state, action) => { state.user = action.payload; state.status = 'authenticated'; state.error = null })
    .addCase(checkSession.rejected, (state, action) => { state.user = null; state.error = action.payload || { message: 'Không thể kiểm tra phiên đăng nhập.', status: 0 }; state.status = state.error.status === 401 ? 'anonymous' : 'error' })
    .addCase(signOut.pending, (state) => { state.signingOut = true; state.error = null })
    .addCase(signOut.fulfilled, () => ({ ...initialState, status: 'anonymous' as const }))
    .addCase(signOut.rejected, (state, action) => { state.signingOut = false; state.error = action.payload || { message: 'Không thể đăng xuất.', status: 0 } }),
})
export const { signedIn, sessionExpired } = slice.actions
export const authReducer = slice.reducer
