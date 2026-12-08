import { theme as antTheme, type ThemeConfig } from 'antd'

export type HMThemeMode = 'light' | 'dark'
export const HM_FONT_FAMILY = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Inter Variable', 'Helvetica Neue', system-ui, sans-serif"
export const HM_FONT_SIZE = 14
export const HM_PALETTE = {
  light: { primary: '#b5d6a5', hover: '#a8c99a', emphasis: '#355b3f', focus: '#52764a', text: '#1d1d1f', muted: '#646469', canvas: '#f5f5f7', solid: '#fafafc', card: 'rgba(255,255,255,.48)', line: 'rgba(60,60,67,.12)', soft: 'rgba(120,120,128,.065)', rim: '#ffffffc9', highlight: '#fffffff0', shadow: '#24243b0d', tint: '#ffffff38', reflection: '#ffffffbd', bottom: '#55556618' },
  dark: { primary: '#a8c99a', hover: '#bddbb0', emphasis: '#b5d6a5', focus: '#b5d6a5', text: '#f5f5f7', muted: '#b6b6bd', canvas: '#141416', solid: '#272729', card: 'rgba(39,39,41,.55)', line: 'rgba(235,235,245,.12)', soft: 'rgba(180,180,190,.075)', rim: '#ffffff21', highlight: '#ffffff29', shadow: '#00000030', tint: '#27272955', reflection: '#ffffff13', bottom: '#00000040' },
} as const

export function createHMTheme(mode: HMThemeMode): ThemeConfig {
  const c = HM_PALETTE[mode]
  return {
    algorithm: mode === 'dark' ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
    token: {
      fontFamily: HM_FONT_FAMILY, fontSize: HM_FONT_SIZE, fontSizeSM: 14, fontSizeLG: 14, fontSizeXL: 14,
      fontSizeHeading1: 14, fontSizeHeading2: 14, fontSizeHeading3: 14, fontSizeHeading4: 14, fontSizeHeading5: 14,
      colorPrimary: c.primary, colorPrimaryHover: c.hover, colorPrimaryActive: c.hover,
      colorLink: c.emphasis, colorLinkHover: c.emphasis, colorText: c.text, colorTextSecondary: c.muted,
      colorBgContainer: c.card, colorBgElevated: c.solid, colorBgLayout: c.canvas, colorBorder: c.line,
      colorTextLightSolid: '#18251d', controlOutline: c.focus, controlHeight: 40, controlHeightSM: 32, controlHeightLG: 44,
      borderRadius: 11, borderRadiusLG: 18, borderRadiusSM: 8, lineHeight: 1.6,
    },
    components: {
      Button: { primaryColor: '#18251d', primaryShadow: 'inset 0 1px 0 #ffffff36', defaultColor: c.emphasis, borderRadius: 999, fontWeight: 400 },
      Card: { bodyPadding: 20, headerFontSize: 14, borderRadiusLG: 18 },
      Drawer: { colorBgElevated: c.card, paddingLG: 24 },
      Select: { optionSelectedBg: mode === 'dark' ? '#32452e' : '#e8f0e3', optionSelectedColor: c.text },
      Table: { headerBg: c.soft, rowHoverBg: c.soft, cellFontSize: 14, cellFontSizeMD: 14, cellFontSizeSM: 14 },
      Form: { labelFontSize: 14, itemMarginBottom: 20 },
    },
  }
}

export function createHMCssVariables(mode: HMThemeMode): Record<`--${string}`, string> {
  const c = HM_PALETTE[mode]
  return {
    '--sans': HM_FONT_FAMILY, '--hm-font-size': '14px', '--dash-font-size': '14px',
    '--bg': c.solid, '--surface': c.canvas, '--text': c.text, '--muted': c.muted,
    '--brand': c.primary, '--brand-emphasis': c.emphasis, '--on-brand': '#18251d', '--border': c.line,
    '--dash-primary-hover': c.hover, '--dash-focus': c.focus, '--accent': mode === 'dark' ? '#8e8e93' : '#a1a1a6',
    '--dash-canvas': c.canvas, '--dash-card': c.card, '--dash-soft': c.soft, '--dash-line': c.line, '--dash-shadow': 'none',
    '--glass-fallback': c.solid, '--glass-tint': c.tint, '--glass-rim': c.rim, '--glass-highlight': c.highlight,
    '--glass-side-light': mode === 'dark' ? '#ffffff12' : '#ffffff9c', '--glass-bottom-light': c.bottom,
    '--glass-reflection': c.reflection, '--glass-reflection-low': mode === 'dark' ? '#ffffff03' : '#ffffff08',
    '--glass-inner-rim': mode === 'dark' ? '#ffffff09' : '#ffffff99', '--glass-highlight-soft': mode === 'dark' ? '#ffffff12' : '#ffffff80',
    '--glass-inner-shadow': mode === 'dark' ? '#00000020' : '#2727490a', '--glass-shadow': c.shadow,
  }
}
