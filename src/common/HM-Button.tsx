import { Button, type ButtonProps } from 'antd'

export type HMButtonProps = ButtonProps
export function HMButton({ className = '', ...props }: HMButtonProps) {
  return <Button {...props} className={`hm-button ${className}`} />
}
