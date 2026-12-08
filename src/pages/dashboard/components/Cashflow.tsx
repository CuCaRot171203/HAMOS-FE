import type { Transaction } from '../../../lib/api'
import { dayKey, money } from '../utils'

export function Cashflow({ transactions, month }: { transactions: Transaction[]; month: string }) {
  const months = Array.from({ length: 6 }, (_, index) => { const date = new Date(`${month}-15T12:00:00+07:00`); date.setMonth(date.getMonth() - (5 - index)); return dayKey(date).slice(0, 7) })
  const rows = months.map((key) => ({ key, income: transactions.filter((t) => t.date.startsWith(key) && t.type === 'income').reduce((sum, t) => sum + t.amount, 0), expense: transactions.filter((t) => t.date.startsWith(key) && t.type === 'expense').reduce((sum, t) => sum + t.amount, 0) }))
  const max = Math.max(1, ...rows.flatMap((row) => [row.income, row.expense]))
  return <div className="dash-cashflow"><div className="dash-chart-legend"><span>Thu nhập</span><span>Chi tiêu</span></div><div className="dash-chart" role="img" aria-label={rows.map((row) => `${row.key}: thu ${money(row.income)}, chi ${money(row.expense)}`).join('; ')}>{rows.map((row) => <div className="dash-chart-month" key={row.key} title={`${row.key}: thu ${money(row.income)}, chi ${money(row.expense)}`}><div className="dash-bars"><div style={{ height: `${row.income / max * 100}%` }} /><div style={{ height: `${row.expense / max * 100}%` }} /></div><span>T{Number(row.key.slice(5))}</span></div>)}</div><p className="dash-chart-caption">{max === 1 ? 'Biểu đồ sẽ xuất hiện khi bạn ghi nhận giao dịch.' : `Mốc cao nhất: ${money(max)} · Di chuột vào cột để xem số tiền.`}</p></div>
}

