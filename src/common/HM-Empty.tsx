import { Empty } from 'antd'
import { HMButton } from './HM-Button'
import { HMIcon } from './HM-Icon'

export function HMEmpty({ title, text, action, onClick }: { title: string; text: string; action?: string; onClick?: () => void }) {
  return <Empty className="hm-empty" image={<HMIcon name="focus" />} styles={{ image: { height: 44 } }}
    description={<><h3>{title}</h3><p>{text}</p></>}>
    {action && <HMButton onClick={onClick}>{action}</HMButton>}
  </Empty>
}
