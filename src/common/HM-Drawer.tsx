import { Drawer, type DrawerProps } from 'antd'
import { useEffect } from 'react'

export type HMDrawerProps = DrawerProps
export function HMDrawer({ rootClassName = '', rootStyle, size = 560, ...props }: HMDrawerProps) {
  useEffect(() => {
    if (!props.open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [props.open])
  return <Drawer placement="right" size={size} destroyOnHidden getContainer={() => document.querySelector<HTMLElement>('.hm-ui') || document.body}
    closable={{ placement: 'end' }} {...props} rootStyle={{ position: 'fixed', ...rootStyle }} rootClassName={`hm-drawer ${rootClassName}`} />
}
