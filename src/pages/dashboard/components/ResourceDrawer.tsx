import { useId, useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { HMAlert, HMAutoComplete, HMButton, HMDatePicker, HMDrawer, HMForm, HMInput, HMInputNumber, HMSelect, HMTextArea } from '../../../common'
import type { Entry, Kind, Task, TimelineEvent, Transaction } from '../../../lib/api'
import { useAppSelector } from '../../../store/hooks'

type Values = {
  title: string; notes?: string; status: Task['status']; priority: Task['priority']; dueDate?: Dayjs;
  startsAt?: Dayjs; endsAt?: Dayjs; type: Transaction['type']; amount?: number; date?: Dayjs; category?: string; channelId?: string; campaignId?: string
}
const names = { tasks: 'công việc', events: 'lịch hẹn', transactions: 'giao dịch' }
const categories = ['Lương', 'Freelance', 'Đầu tư', 'Ăn uống', 'Di chuyển', 'Nhà ở', 'Mua sắm', 'Sức khỏe', 'Số dư đầu kỳ', 'Khác'].map((value) => ({ value }))

export function ResourceDrawer({ editor, saving, onClose, onSave }: {
  editor: { kind: Kind; entry?: Entry }; saving: boolean; onClose: () => void;
  onSave: (kind: Kind, content: object, id?: string) => Promise<void>;
}) {
  const formId = useId()
  const [form] = HMForm.useForm<Values>()
  const [error, setError] = useState('')
  const { kind, entry } = editor
  const { channels, campaigns } = useAppSelector((state) => state.mmo)
  const task = kind === 'tasks' ? entry as Task | undefined : undefined
  const event = kind === 'events' ? entry as TimelineEvent | undefined : undefined
  const transaction = kind === 'transactions' ? entry as Transaction | undefined : undefined
  const initialValues: Partial<Values> = {
    title: entry?.title || '', notes: entry?.notes || '', status: task?.status || 'todo', priority: task?.priority || 'medium',
    dueDate: task?.dueDate ? dayjs(task.dueDate) : undefined,
    startsAt: event ? dayjs(event.startsAt) : dayjs(), endsAt: event ? dayjs(event.endsAt) : dayjs().add(1, 'hour'),
    type: transaction?.type || 'income', amount: transaction?.amount, date: transaction ? dayjs(transaction.date) : dayjs(), category: transaction?.category || '',
    channelId: transaction?.channelId || undefined, campaignId: transaction?.campaignId || undefined,
  }
  async function submit(values: Values) {
    if (saving) return
    setError('')
    const common = { title: values.title.trim(), notes: values.notes?.trim() || '' }
    let content: object = common
    if (kind === 'tasks') content = { ...common, status: values.status, priority: values.priority, dueDate: values.dueDate?.format('YYYY-MM-DD') || '' }
    if (kind === 'events') content = { ...common, startsAt: values.startsAt!.toISOString(), endsAt: values.endsAt!.toISOString() }
    if (kind === 'transactions') content = { ...common, type: values.type, amount: values.amount, date: values.date!.format('YYYY-MM-DD'), category: values.category?.trim() || '', channelId: values.channelId || '', campaignId: values.campaignId || '' }
    try { await onSave(kind, content, entry?.id || undefined) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Không thể lưu thay đổi.') }
  }
  return <HMDrawer open title={`${entry?.id ? 'Sửa' : 'Thêm'} ${names[kind]}`} keyboard={!saving}
    mask={{ closable: !saving }} closable={{ placement: 'end', disabled: saving }}
    onClose={() => { if (!saving) onClose() }}
    footer={<div className="hm-drawer-actions"><HMButton disabled={saving} onClick={onClose}>Hủy</HMButton><HMButton type="primary" htmlType="submit" form={formId} loading={saving}>Lưu thay đổi</HMButton></div>}>
    <p className="hm-drawer-subtitle">{entry?.id ? 'Cập nhật thông tin trong không gian cá nhân của bạn.' : 'Thêm một bước tiến mới cho kế hoạch của bạn.'}</p>
    <HMForm<Values> id={formId} form={form} layout="vertical" initialValues={initialValues} disabled={saving} requiredMark={false} onFinish={(values) => void submit(values)}>
      <HMForm.Item name="title" label="Tiêu đề" rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập tiêu đề.' }, { max: 200, message: 'Tiêu đề tối đa 200 ký tự.' }]}>
        <HMInput autoFocus maxLength={200} placeholder={kind === 'tasks' ? 'Bạn muốn hoàn thành điều gì?' : kind === 'events' ? 'Tên lịch hẹn hoặc sự kiện' : 'Ví dụ: Lương tháng, tiền ăn…'} />
      </HMForm.Item>
      {kind === 'tasks' && <>
        <div className="hm-form-row">
          <HMForm.Item name="status" label="Trạng thái" rules={[{ required: true }]}><HMSelect options={[{ value: 'todo', label: 'Cần làm' }, { value: 'doing', label: 'Đang làm' }, { value: 'done', label: 'Hoàn thành' }]} /></HMForm.Item>
          <HMForm.Item name="priority" label="Ưu tiên" rules={[{ required: true }]}><HMSelect options={[{ value: 'low', label: 'Thấp' }, { value: 'medium', label: 'Vừa' }, { value: 'high', label: 'Cao' }]} /></HMForm.Item>
        </div>
        <HMForm.Item name="dueDate" label="Hạn hoàn thành (không bắt buộc)"><HMDatePicker /></HMForm.Item>
      </>}
      {kind === 'events' && <>
        <p className="hm-form-hint">Nhập theo giờ thiết bị. Timeline hiển thị giờ Việt Nam (UTC+7).</p>
        <HMForm.Item name="startsAt" label="Bắt đầu" rules={[{ required: true, message: 'Chọn thời gian bắt đầu.' }]}><HMDatePicker showTime={{ format: 'HH:mm' }} format="DD/MM/YYYY HH:mm" /></HMForm.Item>
        <HMForm.Item name="endsAt" label="Kết thúc" dependencies={['startsAt']} rules={[{ required: true, message: 'Chọn thời gian kết thúc.' }, ({ getFieldValue }) => ({ validator(_, value: Dayjs | undefined) { const start: Dayjs | undefined = getFieldValue('startsAt'); return !value || !start || !value.isBefore(start) ? Promise.resolve() : Promise.reject(new Error('Kết thúc phải sau thời gian bắt đầu.')) } })]}><HMDatePicker showTime={{ format: 'HH:mm' }} format="DD/MM/YYYY HH:mm" /></HMForm.Item>
      </>}
      {kind === 'transactions' && <>
        <div className="hm-form-row">
          <HMForm.Item name="type" label="Loại giao dịch" rules={[{ required: true }]}><HMSelect options={[{ value: 'income', label: 'Thu nhập' }, { value: 'expense', label: 'Chi tiêu' }]} /></HMForm.Item>
          <HMForm.Item name="date" label="Ngày ghi nhận" rules={[{ required: true, message: 'Chọn ngày ghi nhận.' }]}><HMDatePicker /></HMForm.Item>
        </div>
        <HMForm.Item name="amount" label="Số tiền (VNĐ)" rules={[{ required: true, message: 'Nhập số tiền.' }, { type: 'integer', min: 1, max: 1000000000000, message: 'Nhập số nguyên VNĐ từ 1 đến 1.000.000.000.000.' }]}><HMInputNumber min={1} max={1000000000000} precision={0} step={1000} placeholder="0" /></HMForm.Item>
        <HMForm.Item name="category" label="Danh mục" rules={[{ required: true, whitespace: true, message: 'Nhập danh mục.' }, { max: 80, message: 'Danh mục tối đa 80 ký tự.' }]}><HMAutoComplete options={categories} placeholder="Lương, freelance, ăn uống…" maxLength={80} /></HMForm.Item>
        {(channels.length > 0 || campaigns.length > 0) && (
          <div className="hm-form-row">
            <HMForm.Item name="channelId" label="Kênh MMO (không bắt buộc)">
              <HMSelect allowClear placeholder="Chọn kênh" options={channels.map((ch) => ({ value: ch.id, label: ch.name }))} />
            </HMForm.Item>
            <HMForm.Item name="campaignId" label="Chiến dịch (không bắt buộc)">
              <HMSelect allowClear placeholder="Chọn chiến dịch" options={campaigns.map((cp) => ({ value: cp.id, label: cp.name }))} />
            </HMForm.Item>
          </div>
        )}
      </>}
      <HMForm.Item name="notes" label="Ghi chú (không bắt buộc)" rules={[{ max: 2500, message: 'Ghi chú tối đa 2500 ký tự.' }]}><HMTextArea rows={4} maxLength={2500} placeholder="Thêm một vài chi tiết…" /></HMForm.Item>
      {error && <HMAlert type="error" title={error} />}
    </HMForm>
  </HMDrawer>
}
