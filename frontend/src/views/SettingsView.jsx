import { useState, useEffect } from 'react'
import { CheckCircle, AlertCircle } from 'lucide-react'
import apiClient from '../services/apiClient'

const TABS = ['Thông tin hệ thống', 'Cài đặt thanh toán']

function Toggle({ checked, onChange }) {
  return (
    <div onClick={() => onChange(!checked)}
      style={{ width: 44, height: 24, borderRadius: 12, cursor: 'pointer', background: checked ? '#7c3aed' : '#d1d5db', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: 3, left: checked ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', transition: 'left 0.2s' }} />
    </div>
  )
}

function SettingsView() {
  const [tab, setTab] = useState('Thông tin hệ thống')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  const [info, setInfo] = useState({
    system_name: 'KINDER – Hệ thống quản lý thu phí mầm non',
    contact_email: 'support@kinder.com',
    contact_phone: '0123 456 789',
    contact_address: '123 Nguyễn Văn Cừ, Quận 1, TP.HCM',
  })

  const [toggles, setToggles] = useState({
    allow_register: true,
    two_factor: true,
    email_notify: true,
    sms_notify: false,
    dashboard_notify: true,
  })

  const [payment, setPayment] = useState({
    bank_name: 'Vietcombank – 1234567890',
    bank_account_name: 'KINDER CARE SYSTEM',
    late_fee_percent: '5',
    payment_deadline: 'Ngày 15 hàng tháng',
  })

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  // Load settings từ API
  useEffect(() => {
    apiClient.get('/settings')
      .then(res => {
        const d = res.data ?? {}
        setInfo({
          system_name:     d.system_name     || info.system_name,
          contact_email:   d.contact_email   || info.contact_email,
          contact_phone:   d.contact_phone   || info.contact_phone,
          contact_address: d.contact_address || info.contact_address,
        })
        setToggles({
          allow_register:   d.allow_register   === '1',
          two_factor:       d.two_factor       === '1',
          email_notify:     d.email_notify     === '1',
          sms_notify:       d.sms_notify       === '1',
          dashboard_notify: d.dashboard_notify === '1',
        })
        setPayment({
          bank_name:         d.bank_name         || payment.bank_name,
          bank_account_name: d.bank_account_name || payment.bank_account_name,
          late_fee_percent:  d.late_fee_percent  || payment.late_fee_percent,
          payment_deadline:  d.payment_deadline  || payment.payment_deadline,
        })
      })
      .catch(() => {}) // dùng default nếu lỗi
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      const payload = {
        ...info,
        allow_register:   toggles.allow_register   ? '1' : '0',
        two_factor:       toggles.two_factor       ? '1' : '0',
        email_notify:     toggles.email_notify     ? '1' : '0',
        sms_notify:       toggles.sms_notify       ? '1' : '0',
        dashboard_notify: toggles.dashboard_notify ? '1' : '0',
        ...payment,
      }
      await apiClient.put('/settings', payload)
      showToast('Lưu cài đặt thành công')
    } catch (err) {
      showToast(err?.message || 'Lưu thất bại', false)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 100, display: 'flex', alignItems: 'center', gap: 10, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 12, padding: '12px 18px', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 14, fontWeight: 600, color: toast.ok ? '#16a34a' : '#dc2626' }}>
          {toast.ok ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {toast.msg}
        </div>
      )}

      <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Cài đặt hệ thống</h1>

      <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', overflow: 'hidden' }}>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0', padding: '0 24px' }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: '14px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13.5, fontWeight: tab === t ? 700 : 500, color: tab === t ? '#7c3aed' : '#6b7280', borderBottom: tab === t ? '2.5px solid #7c3aed' : '2.5px solid transparent', transition: 'all 0.18s', whiteSpace: 'nowrap' }}
              onMouseEnter={e => { if (tab !== t) e.currentTarget.style.color = '#7c3aed' }}
              onMouseLeave={e => { if (tab !== t) e.currentTarget.style.color = '#6b7280' }}
            >
              {t}
            </button>
          ))}
        </div>

        <div style={{ padding: '28px 32px' }}>

          {/* Tab: Thông tin hệ thống */}
          {tab === 'Thông tin hệ thống' && (
            <div style={{ maxWidth: 560 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', margin: '0 0 20px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Thông tin hệ thống</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { key: 'system_name',     label: 'Tên hệ thống' },
                  { key: 'contact_email',   label: 'Email liên hệ' },
                  { key: 'contact_phone',   label: 'Số điện thoại' },
                  { key: 'contact_address', label: 'Địa chỉ' },
                ].map(({ key, label }) => (
                  <div key={key} style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 13.5, color: '#6b7280', fontWeight: 500 }}>{label}</span>
                    <input value={info[key]} onChange={e => setInfo(p => ({ ...p, [key]: e.target.value }))}
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', color: '#111827', background: '#fff' }}
                      onFocus={e => e.target.style.borderColor = '#7c3aed'}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                ))}

                {/* Logo */}
                <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 13.5, color: '#6b7280', fontWeight: 500 }}>Logo hệ thống</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#f5f3ff', borderRadius: 10, padding: '8px 14px', border: '1px solid #e9d5ff' }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🌿</div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#7c3aed' }}>KINDER</div>
                        <div style={{ fontSize: 10, color: '#a78bfa' }}>School System</div>
                      </div>
                    </div>
                    <button style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13, color: '#374151', cursor: 'pointer', fontWeight: 600 }}>Thay đổi</button>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 28 }}>
                <button onClick={handleSave} disabled={saving}
                  style={{ padding: '10px 28px', borderRadius: 8, border: 'none', background: saving ? '#c4b5fd' : '#7c3aed', color: '#fff', fontSize: 14, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(124,58,237,0.3)' }}>
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </div>
          )}

          {/* Tab: Cài đặt thanh toán */}
          {tab === 'Cài đặt thanh toán' && (
            <div style={{ maxWidth: 560 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', margin: '0 0 20px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Cài đặt thanh toán</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { key: 'bank_name',         label: 'Ngân hàng nhận tiền' },
                  { key: 'bank_account_name', label: 'Tên tài khoản' },
                  { key: 'late_fee_percent',  label: 'Phí trễ hạn (%)' },
                  { key: 'payment_deadline',  label: 'Ngày hạn thanh toán' },
                ].map(({ key, label }) => (
                  <div key={key} style={{ display: 'grid', gridTemplateColumns: '180px 1fr', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 13.5, color: '#6b7280', fontWeight: 500 }}>{label}</span>
                    <input value={payment[key]} onChange={e => setPayment(p => ({ ...p, [key]: e.target.value }))}
                      style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', color: '#111827', background: '#fff' }}
                      onFocus={e => e.target.style.borderColor = '#7c3aed'}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
                <button onClick={handleSave} disabled={saving}
                  style={{ padding: '10px 28px', borderRadius: 8, border: 'none', background: saving ? '#c4b5fd' : '#7c3aed', color: '#fff', fontSize: 14, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}>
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

export default SettingsView
