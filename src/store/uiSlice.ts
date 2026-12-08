import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { readPreference } from '../lib/preferences'

export type UITheme = 'light' | 'dark'
export type UIState = { theme: UITheme; sidebarCollapsed: boolean }
const initialState: UIState = {
  theme: typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  sidebarCollapsed: readPreference('hamos-sidebar-collapsed') === 'true',
}
const slice = createSlice({
  name: 'ui', initialState,
  reducers: {
    setTheme(state, action: PayloadAction<UITheme>) { state.theme = action.payload },
    toggleTheme(state) { state.theme = state.theme === 'dark' ? 'light' : 'dark' },
    toggleSidebar(state) { state.sidebarCollapsed = !state.sidebarCollapsed },
  },
})
export const uiActions = slice.actions
export const uiReducer = slice.reducer
