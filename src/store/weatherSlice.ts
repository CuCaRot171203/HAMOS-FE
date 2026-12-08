import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getWeather, type WeatherData } from '../pages/dashboard/weather/api'

export type WeatherState = { location: string; data: WeatherData | null; status: 'idle' | 'loading' | 'ready' | 'error'; error: string; requestId?: string; updatedAt: number }
const initialState: WeatherState = { location: 'hanoi', data: null, status: 'idle', error: '', updatedAt: 0 }
export const fetchWeather = createAsyncThunk<WeatherData, { location: string; force?: boolean }, { state: { weather: WeatherState }; rejectValue: string }>(
  'weather/fetch', async ({ location }, { signal, rejectWithValue }) => {
    try { return await getWeather(location, signal) }
    catch (cause) { return rejectWithValue(cause instanceof Error && !['TypeError', 'TimeoutError'].includes(cause.name) ? cause.message : 'Không thể kết nối dịch vụ thời tiết. Vui lòng thử lại.') }
  }, { condition: ({ location, force }, { getState }) => {
    const weather = getState().weather
    if (weather.location !== location) return true
    if (weather.status === 'loading') return false
    return force || !weather.data || Date.now() - weather.updatedAt >= 10 * 60 * 1000
  } },
)
const slice = createSlice({ name: 'weather', initialState, reducers: {}, extraReducers: (builder) => builder
  .addCase(fetchWeather.pending, (state, action) => {
    if (state.location !== action.meta.arg.location) { state.data = null; state.updatedAt = 0 }
    state.location = action.meta.arg.location; state.status = 'loading'; state.error = ''; state.requestId = action.meta.requestId
  })
  .addCase(fetchWeather.fulfilled, (state, action) => {
    if (state.requestId !== action.meta.requestId) return
    state.data = action.payload; state.status = 'ready'; state.updatedAt = Date.now(); state.requestId = undefined
  })
  .addCase(fetchWeather.rejected, (state, action) => {
    if (state.requestId !== action.meta.requestId) return
    state.status = 'error'; state.error = action.payload || 'Không thể tải thời tiết. Vui lòng thử lại.'; state.requestId = undefined
  }),
})
export const weatherReducer = slice.reducer
