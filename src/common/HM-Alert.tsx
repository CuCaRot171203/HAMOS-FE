import { Alert, type AlertProps } from 'antd'

export function HMAlert({ className = '', ...props }: AlertProps) {
  return <Alert showIcon role="alert" {...props} className={`hm-alert ${className}`} />
}
