import { Input } from 'antd'
import type { TextAreaProps } from 'antd/es/input'

export function HMTextArea({ className = '', ...props }: TextAreaProps) {
  return <Input.TextArea variant="borderless" {...props} className={`hm-input hm-textarea ${className}`} />
}
