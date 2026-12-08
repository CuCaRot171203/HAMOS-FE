import { Table, type TableProps } from 'antd'
export type HMTableColumns<T extends object> = NonNullable<TableProps<T>['columns']>

export function HMTable<T extends object>({ className = '', ...props }: TableProps<T>) {
  return <Table<T> pagination={false} size="middle" scroll={{ x: 'max-content' }} {...props} className={`hm-table ${className}`} />
}
