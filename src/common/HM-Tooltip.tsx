import { Tooltip, type TooltipProps } from 'antd'

export function HMTooltip({ children, ...props }: TooltipProps) {
  return <Tooltip placement="right" trigger={['hover', 'focus']} mouseEnterDelay={0.15}
    {...props} classNames={{ root: 'hm-tooltip' }}>{children}</Tooltip>
}
