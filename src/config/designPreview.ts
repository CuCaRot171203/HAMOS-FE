// Vite replaces DEV with false in production builds. Never bypass backend auth.
export const DESIGN_PREVIEW = import.meta.env?.DEV === true && import.meta.env?.VITE_DESIGN_PREVIEW !== 'false'
export const designPreviewUser = { id: 'design-preview', name: 'Bạn', email: '' }
