import { useEffect, useState } from 'react'
import { useAuth } from '../../controllers/AuthProvider'
import apiClient from '../../services/apiClient'

const ORANGE = '#e65100'

export default function StaffSettingsView() {
  const { user } = useAuth()
  const [tab, setTab] = useState('profile')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', address: '' })
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' })
  const [pwError, setPwError] = useState('')
  const [pwSaving, setPwSaving] = useState(false)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    apiClient.get('/auth/me')
      .then(res => {
        const u = res.data
        setForm({ full_name: u.full_name || '', email: u.email || '', phone: u.phone || '', address: u.address || '' })
      })
      .catch(() => {
        setForm({ full_name: user?.name || '', email: user?.email || '', phone: '', address: '' })
      })
      .finally(() => setLoading(false))
  }, [])

  const initials = form.full_name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'NV'

  async function handleSave() {
    setSaving(true)
    try {
      await apiClient.put('/auth/profile', { full_name: form.full_name, phone: form.phone, address: form.address })
      showToast('Cập nhật thông tin thành công')
    } catch (e) {
      showToast(e?.message || 'Lưu thất bại', false)
    } finally { setSaving(false) }
  }

  async function handlePwSave() {
    if (!pwForm.current) { setPwError('Vui lòng nhập mật khẩu hiện tại'); return }
    if (pwForm.newPw.length < 6) { setPwError('Mật khẩu mới phải ít nhất 6 ký tự'); return }
    if (pwForm.newPw !== pwForm.confirm) { setPwError('Mật khẩu xác nhận không khớp'); return }
    setPwError('')
    setPwSaving(true)
    try {
      await apiClient.put('/auth/password', { current_password: pwForm.current, new_password: pwForm.newPw })
      showToast('Đổi mật khẩu thành công')
      setPwForm({ current: '', newPw: '', confirm: '' })
    } catch (e) {
      setPwError(e?.message || 'Mật khẩu hiện tại không đúng')
    } finally { setPwSaving(false) }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>8. CÀI ĐẶT</h1>

      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#fff3e0' : '#fef2f2', border: `1px solid ${toast.ok ? '#ffcc80' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? ORANGE : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.ok ? '✓' : '⚠️'} {toast.msg}
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #ffe0b2', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid #ffe0b2', padding: '0 20px' }}>
          {[
            { id: 'profile',  label: 'Thông tin cá nhân' },
            { id: 'password', label: 'Đổi mật khẩu' },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ padding: '12px 16px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t.id ? 700 : 500, color: tab === t.id ? ORANGE : '#6b7280', borderBottom: tab === t.id ? `2px solid ${ORANGE}` : '2px solid transparent', marginBottom: -1 }}>
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ padding: '24px 28px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', color: '#9ca3af', padding: '32px 0' }}>Đang tải...</div>
          ) : tab === 'profile' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 40, alignItems: 'start' }}>
              {/* Avatar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 100, height: 100, borderRadius: '50%', background: '#fff3e0', border: `3px solid ${ORANGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 900, color: ORANGE }}>
                  {initials}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 14, fontWeight: 800, color: '#111827', margin: '0 0 4px' }}>{form.full_name}</p>
                  <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>Nhân viên</p>
                </div>
              </div>

              {/* Form */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { key: 'full_name', label: 'Họ và tên',  type: 'text',  disabled: false },
                  { key: 'email',     label: 'Email',       type: 'email', disabled: true },
                  { key: 'phone',     label: 'Điện thoại',  type: 'tel',   disabled: false },
                  { key: 'address',   label: 'Địa chỉ',     type: 'text',  disabled: false },
                ].map(({ key, label, type, disabled }) => (
                  <div key={key} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{label}</span>
                    <input type={type} value={form[key]} disabled={disabled}
                      onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                      style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: disabled ? '#9ca3af' : '#111827', background: disabled ? '#f9fafb' : '#fff' }}
                      onFocus={e => { if (!disabled) e.target.style.borderColor = ORANGE }}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button onClick={handleSave} disabled={saving}
                    style={{ padding: '9px 24px', borderRadius: 7, border: 'none', background: saving ? '#ffcc80' : ORANGE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}>
                    {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: 440 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { key: 'current', label: 'Mật khẩu hiện tại' },
                  { key: 'newPw',   label: 'Mật khẩu mới' },
                  { key: 'confirm', label: 'Xác nhận mật khẩu mới' },
                ].map(({ key, label }) => (
                  <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{label}</span>
                    <input type="password" value={pwForm[key]} onChange={e => setPwForm(p => ({ ...p, [key]: e.target.value }))}
                      placeholder="••••••••"
                      style={{ padding: '9px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                      onFocus={e => e.target.style.borderColor = ORANGE}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </label>
                ))}
                {pwError && <div style={{ padding: '8px 12px', borderRadius: 7, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626' }}>⚠️ {pwError}</div>}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={handlePwSave} disabled={pwSaving}
                    style={{ padding: '9px 24px', borderRadius: 7, border: 'none', background: pwSaving ? '#ffcc80' : ORANGE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: pwSaving ? 'not-allowed' : 'pointer' }}>
                    {pwSaving ? 'Đang lưu...' : 'Lưu mật khẩu'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
