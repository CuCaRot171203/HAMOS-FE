import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Entry, Kind, Workspace } from '../lib/api'

const initialState: Workspace = { tasks: [], events: [], transactions: [] }
const slice = createSlice({
  name: 'previewWorkspace', initialState,
  reducers: {
    upsert(state, { payload }: PayloadAction<{ kind: Kind; entry: Entry }>) {
      const items: Entry[] = state[payload.kind]
      const index = items.findIndex((item) => item.id === payload.entry.id)
      if (index < 0) items.push(payload.entry)
      else items[index] = payload.entry
    },
    remove(state, { payload }: PayloadAction<{ kind: Kind; id: string }>) {
      const items: Entry[] = state[payload.kind]
      const index = items.findIndex((item) => item.id === payload.id)
      if (index >= 0) items.splice(index, 1)
    },
  },
})
export const previewActions = slice.actions
export const previewReducer = slice.reducer
