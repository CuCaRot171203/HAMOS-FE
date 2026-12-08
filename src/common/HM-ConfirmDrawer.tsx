import { HMDrawer } from './HM-Drawer'
import { HMButton } from './HM-Button'
import type { ReactNode } from 'react'

export function HMConfirmDrawer({ open, title, children, busy, error, onCancel, onConfirm }: {
  open: boolean; title: string; children: ReactNode; busy?: boolean; error?: string;
  onCancel: () => void; onConfirm: () => void;
}) {
  return <HMDrawer open={open} title={title} size={420} keyboard={!busy} mask={{ closable: !busy }}
    closable={{ placement: 'end', disabled: busy }} onClose={() => { if (!busy) onCancel() }}
    footer={<div className="hm-drawer-actions"><HMButton disabled={busy} onClick={onCancel}>Hủy</HMButton><HMButton danger type="primary" loading={busy} onClick={onConfirm}>Xóa</HMButton></div>}>
    <div className="hm-confirm-content">{children}{error && <p role="alert" className="hm-error-text">{error}</p>}</div>
  </HMDrawer>
}
