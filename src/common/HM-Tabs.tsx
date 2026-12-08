import { Tabs, type TabsProps } from 'antd'

export function HMTabs({ className = '', ...props }: TabsProps) {
  return <Tabs animated={false} {...props} className={`hm-tabs ${className}`} />
}
