import { AutoComplete, type AutoCompleteProps } from 'antd'

export function HMAutoComplete({ className = '', ...props }: AutoCompleteProps) {
  return <AutoComplete variant="borderless" {...props} className={`hm-select ${className}`} />
}
