import { Card, type CardProps } from 'antd'

export function HMCard({ className = '', ...props }: CardProps) {
  return <Card {...props} className={`hm-card ${className}`} />
}
