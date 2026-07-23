import { useEffect, useState } from 'react'
import { useAuth } from '../../controllers/AuthProvider'
import apiClient from '../../services/apiClient'

const BLUE = '#1565c0'

const SIDE_MENUS = [
  { id: 'info',     label: 'Thông tin tài khoản' },
  { id: 'password', label: 'Đổi mật khẩu' },
  { id: 'notify',   label: 'Cài đặt thông báo' },
]

function Toggle({ checked, onChange }) {
  return (
    <div onClick={() => onChange(!checked)}
      style={{ width: 42, height: 23, borderRadius: 12, cursor: 'pointer', background: checked ? BLUE : '#d1d5db', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: 3, left: checked ? 22 : 3, width: 17, height: 17, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', transition: 'left 0.2s' }} />
    </div>
  )
}

export default function ParentSettingsView() {
  const { user } = useAuth()
  const [tab, setTab] = useState('info')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pwSaving, setPwSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [pwError, setPwError] = useState('')

  const [form, setForm] = useState({ full_name: '', email: '', phone: '', address: '' })
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' })
  const [notifySettings, setNotifySettings] = useState({
    fee_reminder: true, fee_confirmed: true, school_news: true,
    attendance: false, sms: false, email_notify: true,
  })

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

  const initials = form.full_name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'PH'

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
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>9. CÀI ĐẶT TÀI KHOẢN</h1>

      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#eff6ff' : '#fef2f2', border: `1px solid ${toast.ok ? '#bfdbfe' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? BLUE : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.ok ? '✓' : '⚠️'} {toast.msg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 16, alignItems: 'start' }}>

        {/* LEFT: Side menu */}
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #dbeafe', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          {SIDE_MENUS.map((m, i) => (
            <button key={m.id} onClick={() => setTab(m.id)}
              style={{ width: '100%', padding: '14px 18px', border: 'none', background: tab === m.id ? '#eff6ff' : '#fff', color: tab === m.id ? BLUE : '#374151', fontSize: 13, fontWeight: tab === m.id ? 700 : 500, cursor: 'pointer', textAlign: 'left', borderLeft: tab === m.id ? `3px solid ${BLUE}` : '3px solid transparent', borderBottom: i < SIDE_MENUS.length - 1 ? '1px solid #f3f4f6' : 'none' }}
              onMouseEnter={e => { if (tab !== m.id) e.currentTarget.style.background = '#f8faff' }}
              onMouseLeave={e => { if (tab !== m.id) e.currentTarget.style.background = '#fff' }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* RIGHT: Content */}
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #dbeafe', padding: '24px 28px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>

          {loading ? (
            <div style={{ textAlign: 'center', color: '#9ca3af', padding: '32px 0' }}>Đang tải...</div>
          ) : tab === 'info' ? (
            <>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 24px' }}>Thông tin tài khoản</h3>
              <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <div style={{ width: 100, height: 100, borderRadius: '50%', background: '#dbeafe', border: `3px solid ${BLUE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 900, color: BLUE }}>
                    {initials}
                  </div>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { key: 'full_name', label: 'Họ và tên',    type: 'text',  disabled: false },
                    { key: 'email',     label: 'Email',         type: 'email', disabled: true },
                    { key: 'phone',     label: 'Số điện thoại', type: 'tel',   disabled: false },
                    { key: 'address',   label: 'Địa chỉ',       type: 'text',  disabled: false },
                  ].map(({ key, label, type, disabled }) => (
                    <div key={key} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 13, color: '#6b7280' }}>{label}</span>
                      <input type={type} value={form[key]} disabled={disabled}
                        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                        style={{ padding: '9px 14px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: disabled ? '#9ca3af' : '#111827', background: disabled ? '#f9fafb' : '#fff' }}
                        onFocus={e => { if (!disabled) e.target.style.borderColor = BLUE }}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
                <button onClick={handleSave} disabled={saving}
                  style={{ padding: '10px 28px', borderRadius: 8, border: 'none', background: saving ? '#bfdbfe' : BLUE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(21,101,192,0.3)' }}>
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </>
          ) : tab === 'password' ? (
            <>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 24px' }}>Đổi mật khẩu</h3>
              <div style={{ maxWidth: 420, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { key: 'current', label: 'Mật khẩu hiện tại' },
                  { key: 'newPw',   label: 'Mật khẩu mới' },
                  { key: 'confirm', label: 'Xác nhận mật khẩu mới' },
                ].map(({ key, label }) => (
                  <div key={key} style={{ display: 'grid', gridTemplateColumns: '160px 1fr', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 13, color: '#6b7280' }}>{label}</span>
                    <input type="password" value={pwForm[key]} onChange={e => setPwForm(p => ({ ...p, [key]: e.target.value }))}
                      placeholder="••••••••"
                      style={{ padding: '9px 14px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                      onFocus={e => e.target.style.borderColor = BLUE}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                ))}
                {pwError && (
                  <div style={{ padding: '8px 14px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626' }}>
                    ⚠️ {pwError}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button onClick={handlePwSave} disabled={pwSaving}
                    style={{ padding: '10px 28px', borderRadius: 8, border: 'none', background: pwSaving ? '#bfdbfe' : BLUE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: pwSaving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(21,101,192,0.3)' }}>
                    {pwSaving ? 'Đang lưu...' : 'Lưu mật khẩu'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 24px' }}>Cài đặt thông báo</h3>
              <div style={{ maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#9ca3af', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Loại thông báo</p>
                {[
                  { key: 'fee_reminder',  label: 'Nhắc nhở đóng học phí',  desc: 'Nhận thông báo khi đến hạn đóng phí' },
                  { key: 'fee_confirmed', label: 'Xác nhận thanh toán',     desc: 'Nhận thông báo khi thanh toán được xác nhận' },
                  { key: 'school_news',   label: 'Thông báo từ nhà trường', desc: 'Tin tức, sự kiện, thông báo chung' },
                  { key: 'attendance',    label: 'Điểm danh học sinh',      desc: 'Thông báo khi bé vắng mặt' },
                ].map(n => (
                  <div key={n.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #f3f4f6' }}>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: '0 0 2px' }}>{n.label}</p>
                      <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{n.desc}</p>
                    </div>
                    <Toggle checked={notifySettings[n.key]} onChange={v => setNotifySettings(p => ({ ...p, [n.key]: v }))} />
                  </div>
                ))}
                <p style={{ fontSize: 12, fontWeight: 700, color: '#9ca3af', margin: '20px 0 10px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Kênh nhận thông báo</p>
                {[
                  { key: 'email_notify', label: 'Email', desc: form.email },
                  { key: 'sms',          label: 'SMS',   desc: form.phone || '—' },
                ].map(n => (
                  <div key={n.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid #f3f4f6' }}>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: '0 0 2px' }}>{n.label}</p>
                      <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{n.desc}</p>
                    </div>
                    <Toggle checked={notifySettings[n.key]} onChange={v => setNotifySettings(p => ({ ...p, [n.key]: v }))} />
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
                  <button onClick={() => showToast('Đã lưu cài đặt thông báo')}
                    style={{ padding: '10px 28px', borderRadius: 8, border: 'none', background: BLUE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(21,101,192,0.3)' }}>
                    Lưu thay đổi
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
