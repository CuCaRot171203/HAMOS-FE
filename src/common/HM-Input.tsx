import { Input, type InputProps } from 'antd'

export type HMInputProps = InputProps
export function HMInput({ className = '', ...props }: HMInputProps) {
  return <Input variant="borderless" {...props} className={`hm-input ${className}`} />
}
