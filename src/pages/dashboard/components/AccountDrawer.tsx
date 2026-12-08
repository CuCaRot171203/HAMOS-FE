import { useState } from 'react'
import { HMAlert, HMButton, HMCard, HMDrawer, HMIcon } from '../../../common'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { sessionExpired, signOut } from '../../../store/authSlice'
import { toStoreError } from '../../../store/errors'
import { DESIGN_PREVIEW } from '../../../config/designPreview'

export function AccountDrawer({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch()
  const { user, signingOut } = useAppSelector((state) => state.auth)
  const [error, setError] = useState('')
  async function logout() {
    if (signingOut) return
    setError('')
    try { await dispatch(signOut()).unwrap() }
    catch (cause) {
      const failure = toStoreError(cause)
      if (failure.status === 401) dispatch(sessionExpired())
      else setError(failure.message)
    }
  }
  return <HMDrawer open title="Tài khoản cá nhân" size={420} onClose={onClose}
    keyboard={!signingOut} mask={{ closable: !signingOut }} closable={{ placement: 'end', disabled: signingOut }}
    footer={<div className="hm-drawer-actions"><HMButton disabled={signingOut} onClick={onClose}>Đóng</HMButton>{DESIGN_PREVIEW ? <HMButton type="primary" href="/login">Đăng nhập</HMButton> : <HMButton danger loading={signingOut} onClick={() => void logout()} icon={<HMIcon name="logout" />}>Đăng xuất</HMButton>}</div>}>
    <p className="hm-drawer-subtitle">{DESIGN_PREVIEW ? 'Đang xem trước giao diện, không cần đăng nhập. Dữ liệu chỉnh sửa chỉ lưu trong phiên hiện tại.' : 'Thông tin tài khoản đang đăng nhập.'}</p>
    <HMCard><dl className="dash-account-details"><div><dt>Họ và tên</dt><dd>{DESIGN_PREVIEW ? 'Xem trước giao diện' : user?.name || '—'}</dd></div><div><dt>Email</dt><dd>{DESIGN_PREVIEW ? 'Chưa đăng nhập' : user?.email || '—'}</dd></div></dl></HMCard>
    {error && <HMAlert type="error" title={error} />}
  </HMDrawer>
}
