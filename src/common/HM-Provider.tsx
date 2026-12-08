import { App, ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import { useMemo, type PropsWithChildren } from 'react'
import { createHMCssVariables, createHMTheme, type HMThemeMode } from './hm-theme'
import { LiquidGlassDefs } from '../components/ui/LiquidGlassDefs'
import '@fontsource-variable/inter'
import './hm-components.css'

export function HMProvider({ theme = 'light', children }: PropsWithChildren<{ theme?: HMThemeMode }>) {
  const config = useMemo(() => createHMTheme(theme), [theme])
  return <ConfigProvider theme={config} locale={viVN} getPopupContainer={(trigger) => trigger?.closest<HTMLElement>('.hm-ui') || document.body}>
    <App className={`hm-ui hm-theme-${theme}`} style={createHMCssVariables(theme)}><LiquidGlassDefs />{children}</App>
  </ConfigProvider>
}
