import { Tag, type TagProps } from 'antd'

export function HMTag({ className = '', ...props }: TagProps) {
  return <Tag {...props} className={`hm-tag ${className}`} />
}
