import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { authReducer } from './authSlice'
import { workspaceReducer } from './workspaceSlice'
import { uiActions, uiReducer } from './uiSlice'
import { weatherReducer } from './weatherSlice'
import { mmoReducer } from './mmoSlice'
import { contentReducer } from './contentSlice'
import { videoReducer } from './videoSlice'
import { automationReducer } from './automationSlice'
import { previewReducer } from './previewSlice'
import { writePreference } from '../lib/preferences'

const preferences = createListenerMiddleware()
preferences.startListening({
  matcher: isAnyOf(uiActions.toggleTheme, uiActions.setTheme, uiActions.toggleSidebar),
  effect: (action, api) => {
    const state = api.getState() as { ui: ReturnType<typeof uiReducer> }
    if (uiActions.toggleSidebar.match(action)) writePreference('hamos-sidebar-collapsed', String(state.ui.sidebarCollapsed))
    else if (uiActions.toggleTheme.match(action)) writePreference('hamos-theme', state.ui.theme)
  },
})
export const store = configureStore({
  reducer: { auth: authReducer, workspace: workspaceReducer, ui: uiReducer, weather: weatherReducer, mmo: mmoReducer, content: contentReducer, video: videoReducer, automation: automationReducer, previewWorkspace: previewReducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(preferences.middleware),
  devTools: import.meta.env.DEV,
})
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
