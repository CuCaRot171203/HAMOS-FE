import { InputNumber, type InputNumberProps } from 'antd'

export function HMInputNumber({ className = '', ...props }: InputNumberProps<number>) {
  return <InputNumber<number> variant="borderless" {...props} className={`hm-number ${className}`} />
}
