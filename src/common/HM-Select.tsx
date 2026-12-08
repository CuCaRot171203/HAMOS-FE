import { Select, type SelectProps } from 'antd'

export function HMSelect<ValueType = string>({ className = '', ...props }: SelectProps<ValueType>) {
  return <Select<ValueType> variant="borderless" {...props} className={`hm-select ${className}`} />
}
