import { useState, useEffect } from 'react'
import { CheckCircle, AlertCircle } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { useAuth } from '../../controllers/AuthProvider'

const GREEN = '#2e7d32'

const TABS = ['Thông tin trường', 'Cài đặt chung']

function Toggle({ checked, onChange }) {
  return (
    <div onClick={() => onChange(!checked)}
      style={{ width: 40, height: 22, borderRadius: 11, cursor: 'pointer', background: checked ? GREEN : '#d1d5db', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: 3, left: checked ? 21 : 3, width: 16, height: 16, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', transition: 'left 0.2s' }} />
    </div>
  )
}

export default function SchoolSettingsView() {
  const { user } = useAuth()
  const [tab, setTab] = useState('Thông tin trường')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [schoolId, setSchoolId] = useState(null)
  const [toast, setToast] = useState(null)

  const [info, setInfo] = useState({
    school_name: '',
    principal_name: '',
    phone: '',
    email: '',
    address: '',
  })

  const [toggles, setToggles] = useState({
    allow_parent_payment: true,
    email_notify: true,
    sms_notify: false,
    auto_remind: true,
    show_debt_parent: true,
  })

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  // Load dữ liệu trường từ API
  useEffect(() => {
    apiClient.get('/schools')
      .then(res => {
        const schools = res.data ?? []
        const mySchool = schools.find(s => s.id == user?.school_id)
        if (mySchool) {
          setSchoolId(mySchool.id)
          setInfo({
            school_name: mySchool.name || '',
            principal_name: mySchool.principal_name || '',
            phone: mySchool.phone || '',
            email: mySchool.email || '',
            address: mySchool.address || '',
          })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user?.school_id])

  async function handleSave() {
    setSaving(true)
    try {
      if (schoolId) {
        await apiClient.put(`/schools/${schoolId}`, {
          name: info.school_name,
          principal_name: info.principal_name,
          phone: info.phone,
          email: info.email,
          address: info.address,
        })
      }
      showToast('Lưu cài đặt thành công')
    } catch (e) {
      showToast(e?.message || 'Lỗi lưu cài đặt', false)
    } finally { setSaving(false) }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, display: 'flex', alignItems: 'center', gap: 8, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? GREEN : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.ok ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {toast.msg}
        </div>
      )}

      <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>9. CÀI ĐẶT</h1>

      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e8f5e9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', padding: '0 20px' }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: '12px 16px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t ? 700 : 500, color: tab === t ? GREEN : '#6b7280', borderBottom: tab === t ? `2px solid ${GREEN}` : '2px solid transparent', marginBottom: -1, transition: 'all 0.15s', whiteSpace: 'nowrap' }}>
              {t}
            </button>
          ))}
        </div>

        <div style={{ padding: '24px 28px' }}>

          {/* Tab: Thông tin trường */}
          {tab === 'Thông tin trường' && (
            <div style={{ maxWidth: 560 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Thông tin trường học</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { key: 'school_name', label: 'Tên trường' },
                  { key: 'principal_name', label: 'Hiệu trưởng' },
                  { key: 'phone', label: 'Số điện thoại' },
                  { key: 'email', label: 'Email' },
                  { key: 'address', label: 'Địa chỉ' },
                ].map(({ key, label }) => (
                  <div key={key} style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{label}</span>
                    <input value={info[key]} onChange={e => setInfo(p => ({ ...p, [key]: e.target.value }))}
                      style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                      onFocus={e => e.target.style.borderColor = GREEN}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
                <button onClick={handleSave} disabled={saving}
                  style={{ padding: '9px 24px', borderRadius: 7, border: 'none', background: saving ? '#86efac' : GREEN, color: '#fff', fontSize: 13, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}>
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </div>
          )}

          {/* Tab: Cài đặt chung */}
          {tab === 'Cài đặt chung' && (
            <div style={{ maxWidth: 480 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Cài đặt chung</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { key: 'allow_parent_payment', label: 'Cho phép phụ huynh thanh toán online' },
                  { key: 'email_notify', label: 'Gửi email thông báo' },
                  { key: 'sms_notify', label: 'Gửi SMS thông báo' },
                  { key: 'auto_remind', label: 'Tự động nhắc nhở học phí' },
                  { key: 'show_debt_parent', label: 'Hiển thị công nợ cho phụ huynh' },
                ].map(({ key, label }) => (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: '#f9fafb', borderRadius: 8, border: '1px solid #f0f0f0' }}>
                    <span style={{ fontSize: 13, color: '#374151' }}>{label}</span>
                    <Toggle checked={toggles[key]} onChange={v => setToggles(p => ({ ...p, [key]: v }))} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
                <button onClick={handleSave} disabled={saving}
                  style={{ padding: '9px 24px', borderRadius: 7, border: 'none', background: saving ? '#86efac' : GREEN, color: '#fff', fontSize: 13, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}>
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
