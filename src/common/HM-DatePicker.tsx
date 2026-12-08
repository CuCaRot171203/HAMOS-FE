import { DatePicker, type DatePickerProps } from 'antd'
import type { Dayjs } from 'dayjs'
import 'dayjs/locale/vi'

export type HMDatePickerProps = DatePickerProps<Dayjs, false>
export function HMDatePicker({ className = '', ...props }: HMDatePickerProps) {
  return <DatePicker<Dayjs, false> variant="borderless" format="DD/MM/YYYY" {...props} className={`hm-datepicker ${className}`} />
}
