import { useEffect, useState } from 'react'
import { useAuth } from '../controllers/AuthProvider'
import { ROLE_LABELS } from '../models/roles'
import apiClient from '../services/apiClient'

const TABS = ['Thông tin cá nhân', 'Đổi mật khẩu']

function ProfileView() {
  const { user } = useAuth()
  const [tab, setTab] = useState('Thông tin cá nhân')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [form, setForm] = useState({
    full_name: '', email: '', phone: '', address: '',
  })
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
        setForm({
          full_name: u.full_name || '',
          email:     u.email || '',
          phone:     u.phone || '',
          address:   u.address || '',
        })
      })
      .catch(() => {
        // fallback từ auth context
        setForm({ full_name: user?.name || '', email: user?.email || '', phone: '', address: '' })
      })
      .finally(() => setLoading(false))
  }, [])

  const initials = form.full_name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'AD'

  async function handleSave() {
    setSaving(true)
    try {
      await apiClient.put('/auth/profile', {
        full_name: form.full_name,
        phone:     form.phone,
        address:   form.address,
      })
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
      await apiClient.put('/auth/password', {
        current_password: pwForm.current,
        new_password:     pwForm.newPw,
      })
      showToast('Đổi mật khẩu thành công')
      setPwForm({ current: '', newPw: '', confirm: '' })
    } catch (e) {
      setPwError(e?.message || 'Đổi mật khẩu thất bại')
    } finally { setPwSaving(false) }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Thông tin cá nhân</h1>

      {toast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 100, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 12, padding: '12px 18px', fontSize: 14, fontWeight: 600, color: toast.ok ? '#16a34a' : '#dc2626', boxShadow: '0 4px 20px rgba(0,0,0,0.12)' }}>
          {toast.ok ? '✓' : '⚠️'} {toast.msg}
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', overflow: 'hidden' }}>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0', padding: '0 24px' }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: '14px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13.5, fontWeight: tab === t ? 700 : 500, color: tab === t ? '#7c3aed' : '#6b7280', borderBottom: tab === t ? '2.5px solid #7c3aed' : '2.5px solid transparent', transition: 'all 0.18s' }}
            >
              {t}
            </button>
          ))}
        </div>

        <div style={{ padding: '32px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', color: '#9ca3af', padding: '40px 0' }}>Đang tải...</div>
          ) : tab === 'Thông tin cá nhân' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 48, alignItems: 'start' }}>

              {/* Avatar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 120, height: 120, borderRadius: '50%', background: 'linear-gradient(135deg, #ede9fe, #ddd6fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 900, color: '#7c3aed', border: '4px solid #e9d5ff', boxShadow: '0 4px 16px rgba(124,58,237,0.15)' }}>
                  {initials}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: '0 0 4px' }}>{form.full_name}</p>
                  <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>{ROLE_LABELS[user?.role] || 'Quản trị hệ thống'}</p>
                </div>
              </div>

              {/* Form */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {[
                  { key: 'full_name', label: 'Họ và tên',    type: 'text' },
                  { key: 'email',     label: 'Email',         type: 'email', disabled: true },
                  { key: 'phone',     label: 'Số điện thoại', type: 'tel' },
                  { key: 'address',   label: 'Địa chỉ',       type: 'text' },
                ].map(({ key, label, type, disabled }) => (
                  <div key={key} style={{ display: 'grid', gridTemplateColumns: '130px 1fr', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: 13.5, color: '#6b7280', fontWeight: 500 }}>{label}</span>
                    <input type={type} value={form[key]} disabled={disabled}
                      onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                      style={{ padding: '9px 14px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', color: disabled ? '#9ca3af' : '#111827', background: disabled ? '#f9fafb' : '#fff', transition: 'border-color 0.18s' }}
                      onFocus={e => { if (!disabled) e.target.style.borderColor = '#7c3aed' }}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                ))}

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button onClick={handleSave} disabled={saving}
                    style={{ padding: '10px 28px', borderRadius: 8, border: 'none', background: saving ? '#c4b5fd' : '#7c3aed', color: '#fff', fontSize: 14, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(124,58,237,0.30)', transition: 'all 0.2s' }}>
                    {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: 460 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { key: 'current', label: 'Mật khẩu hiện tại' },
                  { key: 'newPw',   label: 'Mật khẩu mới' },
                  { key: 'confirm', label: 'Xác nhận mật khẩu mới' },
                ].map(({ key, label }) => (
                  <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{label}</span>
                    <input type="password" value={pwForm[key]} onChange={e => setPwForm(p => ({ ...p, [key]: e.target.value }))}
                      placeholder="••••••••"
                      style={{ padding: '10px 14px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 14, outline: 'none', color: '#111827', background: '#fff' }}
                      onFocus={e => e.target.style.borderColor = '#7c3aed'}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </label>
                ))}

                {pwError && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#dc2626' }}>
                    ⚠️ {pwError}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button onClick={handlePwSave} disabled={pwSaving}
                    style={{ padding: '10px 28px', borderRadius: 8, border: 'none', background: pwSaving ? '#c4b5fd' : '#7c3aed', color: '#fff', fontSize: 14, fontWeight: 700, cursor: pwSaving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(124,58,237,0.30)' }}>
                    {pwSaving ? 'Đang lưu...' : 'Đổi mật khẩu'}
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

export default ProfileView
