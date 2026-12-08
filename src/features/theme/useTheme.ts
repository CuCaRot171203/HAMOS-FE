import { useEffect } from 'react'
import { readPreference } from '../../lib/preferences'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { uiActions } from '../../store/uiSlice'
export type Theme = 'light' | 'dark'
export function useTheme() {
  const dispatch = useAppDispatch()
  const theme = useAppSelector((state) => state.ui.theme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
  }, [theme])
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const update = () => {
      if (!readPreference('hamos-theme')) dispatch(uiActions.setTheme(media.matches ? 'dark' : 'light'))
    }
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [dispatch])
  function toggleTheme() {
    dispatch(uiActions.toggleTheme())
  }
  return { theme, toggleTheme }
}
