import { useState, useEffect } from 'react'
import apiClient from '../../services/apiClient'
import { formatDate } from '../../utils/format'
import { useAuth } from '../../controllers/AuthProvider'

const BLUE = '#1565c0'

const TABS = [
  { id: 'info',       label: 'Thông tin cá nhân' },
  { id: 'academic',   label: 'Kết quả học tập' },
  { id: 'attendance', label: 'Điểm danh' },
  { id: 'health',     label: 'Sức khỏe' },
]

const MOCK_ATTENDANCE = [
  { date: '06/05/2024', status: 'present', note: '' },
  { date: '05/05/2024', status: 'present', note: '' },
  { date: '04/05/2024', status: 'absent',  note: 'Nghỉ bệnh' },
  { date: '03/05/2024', status: 'present', note: '' },
  { date: '02/05/2024', status: 'late',    note: 'Đến muộn 15 phút' },
]

const ATTEND_STYLE = {
  present: { label: 'Có mặt',   bg: '#dcfce7', color: '#16a34a' },
  absent:  { label: 'Vắng',     bg: '#fef2f2', color: '#dc2626' },
  late:    { label: 'Đi muộn',  bg: '#fff7ed', color: '#ea580c' },
  sick:    { label: 'Nghỉ bệnh',bg: '#fef2f2', color: '#dc2626' },
  excused: { label: 'Có phép',  bg: '#dbeafe', color: BLUE },
}

export default function ParentChildrenView() {
  const { user } = useAuth()
  const [children, setChildren]   = useState([])
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading]     = useState(true)
  const [selected, setSelected]   = useState(null)
  const [tab, setTab]             = useState('info')
  const [saving, setSaving]       = useState(false)
  const [toast, setToast]         = useState(null)

  // Form thông tin phụ huynh (editable)
  const [parentInfo, setParentInfo] = useState({
    full_name: '', phone: '', email: '', address: '',
  })

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    Promise.all([
      apiClient.get('/parent/children'),
      apiClient.get('/parent/attendance'),
    ]).then(([c, a]) => {
      const kids = c.data ?? []
      setChildren(kids)
      setAttendance(a.data ?? [])
      if (kids.length > 0) setSelected(kids[0])
    }).finally(() => setLoading(false))
  }, [])

  // Load thông tin phụ huynh từ API
  useEffect(() => {
    apiClient.get('/auth/me')
      .then(res => {
        const u = res.data
        setParentInfo({
          full_name: u.full_name || '',
          phone:     u.phone    || '',
          email:     u.email    || '',
          address:   u.address  || '',
        })
      })
      .catch(() => {
        setParentInfo({
          full_name: user?.name  || '',
          phone:     '',
          email:     user?.email || '',
          address:   '',
        })
      })
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      await apiClient.put('/parent/profile', parentInfo)
      showToast('Cập nhật thông tin thành công')
    } catch (e) {
      showToast(e?.message || 'Lỗi cập nhật', false)
    } finally { setSaving(false) }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải...</div>

  const initials = selected?.full_name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'HS'
  const childAttendance = attendance.filter(a => a.student_name === selected?.full_name)
  const displayAttendance = childAttendance.length > 0 ? childAttendance : MOCK_ATTENDANCE
  const presentCount = displayAttendance.filter(a => a.status === 'present').length
  const absentCount  = displayAttendance.filter(a => ['absent','sick'].includes(a.status)).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#eff6ff' : '#fef2f2', border: `1px solid ${toast.ok ? '#bfdbfe' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? BLUE : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>6. THÔNG TIN CON</h1>

      {children.length > 1 && (
        <div style={{ display: 'flex', gap: 8 }}>
          {children.map(c => (
            <button key={c.id} onClick={() => setSelected(c)}
              style={{ padding: '7px 16px', borderRadius: 8, border: `1.5px solid ${selected?.id === c.id ? BLUE : '#e5e7eb'}`, background: selected?.id === c.id ? BLUE : '#fff', color: selected?.id === c.id ? '#fff' : '#374151', fontSize: 13, fontWeight: selected?.id === c.id ? 700 : 500, cursor: 'pointer' }}>
              {c.full_name}
            </button>
          ))}
        </div>
      )}

      {selected ? (
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #dbeafe', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>

          {/* Header */}
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 200 }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#dbeafe', border: `3px solid ${BLUE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900, color: BLUE, flexShrink: 0 }}>
                {initials}
              </div>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: '0 0 4px' }}>{selected.full_name}</h3>
                <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Lớp {selected.class_name} — Mầm non Hoa Sen</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              {[
                { label: 'Ngày sinh',    value: selected.date_of_birth ? formatDate(selected.date_of_birth) : '—', color: BLUE },
                { label: 'Giới tính',    value: selected.gender === 'male' ? 'Nam' : selected.gender === 'female' ? 'Nữ' : '—', color: '#111827' },
                { label: 'Mã học sinh',  value: selected.code || `HS-${selected.id}`, color: '#111827' },
              ].map(c => (
                <div key={c.label} style={{ background: '#f8faff', borderRadius: 10, padding: '12px 18px', border: '1px solid #dbeafe', minWidth: 100, textAlign: 'center' }}>
                  <p style={{ fontSize: 11, color: '#9ca3af', margin: '0 0 4px' }}>{c.label}</p>
                  <p style={{ fontSize: 14, fontWeight: 700, color: c.color, margin: 0 }}>{c.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '2px solid #e5e7eb', padding: '0 24px' }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                style={{ padding: '12px 18px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t.id ? 700 : 500, color: tab === t.id ? BLUE : '#6b7280', borderBottom: tab === t.id ? `2px solid ${BLUE}` : '2px solid transparent', marginBottom: -2, transition: 'all 0.15s', whiteSpace: 'nowrap' }}>
                {t.label}
              </button>
            ))}
          </div>

          <div style={{ padding: '24px' }}>

            {/* Tab: Thông tin cá nhân */}
            {tab === 'info' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 48px' }}>
                {/* Left: thông tin học sinh (chỉ đọc) */}
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5, margin: '0 0 8px' }}>Thông tin học sinh</p>
                  {[
                    { label: 'Họ và tên',  value: selected.full_name },
                    { label: 'Ngày sinh',  value: selected.date_of_birth ? formatDate(selected.date_of_birth) : '—' },
                    { label: 'Giới tính',  value: selected.gender === 'male' ? 'Nam' : selected.gender === 'female' ? 'Nữ' : '—' },
                    { label: 'Lớp',        value: selected.class_name || '—' },
                    { label: 'Ghi chú',    value: selected.notes || '—' },
                  ].map(r => (
                    <div key={r.label} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 8, padding: '11px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <span style={{ fontSize: 13, color: '#9ca3af' }}>{r.label}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{r.value}</span>
                    </div>
                  ))}
                </div>

                {/* Right: thông tin phụ huynh (có thể chỉnh sửa) */}
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5, margin: '0 0 8px' }}>Thông tin phụ huynh</p>
                  {[
                    { key: 'full_name', label: 'Họ và tên',      placeholder: 'Nhập họ tên',  disabled: false },
                    { key: 'phone',     label: 'Số điện thoại',   placeholder: 'Nhập SĐT',     disabled: false },
                    { key: 'email',     label: 'Email',           placeholder: 'Nhập email',   disabled: true  },
                    { key: 'address',   label: 'Địa chỉ',         placeholder: 'Nhập địa chỉ', disabled: false },
                  ].map(r => (
                    <div key={r.key} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 8, padding: '8px 0', borderBottom: '1px solid #f3f4f6', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, color: '#9ca3af' }}>{r.label}</span>
                      <input
                        value={parentInfo[r.key]}
                        disabled={r.disabled}
                        onChange={e => setParentInfo(p => ({ ...p, [r.key]: e.target.value }))}
                        placeholder={r.placeholder}
                        style={{ padding: '6px 10px', borderRadius: 6, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: r.disabled ? '#9ca3af' : '#111827', background: r.disabled ? '#f9fafb' : '#fff' }}
                        onFocus={e => { if (!r.disabled) e.target.style.borderColor = BLUE }}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Kết quả học tập */}
            {tab === 'academic' && (
              <div>
                <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 16px' }}>Kết quả học tập học kỳ II — Năm học 2023-2024</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {[
                    { subject: 'Toán',         score: 'Tốt', note: 'Nắm vững kiến thức' },
                    { subject: 'Tiếng Việt',   score: 'Tốt', note: 'Đọc viết tốt' },
                    { subject: 'Khoa học',     score: 'Khá', note: 'Tích cực tham gia' },
                    { subject: 'Âm nhạc',      score: 'Tốt', note: 'Hát hay, nhịp điệu tốt' },
                    { subject: 'Thể dục',      score: 'Tốt', note: 'Năng động, khỏe mạnh' },
                    { subject: 'Vẽ & Thủ công',score: 'Khá', note: 'Sáng tạo' },
                  ].map(s => (
                    <div key={s.subject} style={{ background: '#f8faff', borderRadius: 10, padding: '14px 16px', border: '1px solid #dbeafe' }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>{s.subject}</p>
                      <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: s.score === 'Tốt' ? '#dcfce7' : '#dbeafe', color: s.score === 'Tốt' ? '#16a34a' : BLUE, marginBottom: 6 }}>{s.score}</span>
                      <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{s.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Điểm danh */}
            {tab === 'attendance' && (
              <div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                  {[
                    { label: 'Có mặt',   value: presentCount, color: '#16a34a', bg: '#dcfce7' },
                    { label: 'Vắng mặt', value: absentCount,  color: '#dc2626', bg: '#fef2f2' },
                    { label: 'Tổng ngày',value: displayAttendance.length, color: BLUE, bg: '#dbeafe' },
                  ].map(s => (
                    <div key={s.label} style={{ background: s.bg, borderRadius: 10, padding: '12px 20px', flex: 1, textAlign: 'center' }}>
                      <p style={{ fontSize: 22, fontWeight: 900, color: s.color, margin: '0 0 4px' }}>{s.value}</p>
                      <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>{s.label}</p>
                    </div>
                  ))}
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#eff6ff', borderBottom: '1px solid #dbeafe' }}>
                      {['Ngày', 'Trạng thái', 'Ghi chú'].map(h => (
                        <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayAttendance.map((a, i) => {
                      const st = ATTEND_STYLE[a.status] || ATTEND_STYLE.present
                      const dateStr = a.attendance_date || a.date || ''
                      const fmtDate = dateStr.includes('-') ? dateStr.split('-').reverse().join('/') : dateStr
                      return (
                        <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '10px 14px', color: '#374151' }}>{fmtDate}</td>
                          <td style={{ padding: '10px 14px' }}>
                            <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: st.bg, color: st.color }}>{st.label}</span>
                          </td>
                          <td style={{ padding: '10px 14px', color: '#9ca3af', fontSize: 12 }}>{a.notes || a.note || '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab: Sức khỏe */}
            {tab === 'health' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 48px' }}>
                {[
                  { label: 'Chiều cao',       value: '105 cm' },
                  { label: 'Cân nặng',        value: '17 kg' },
                  { label: 'Nhóm máu',        value: 'O' },
                  { label: 'Thị lực',         value: 'Bình thường' },
                  { label: 'Dị ứng',          value: selected.notes || 'Không' },
                  { label: 'Bệnh mãn tính',   value: 'Không' },
                  { label: 'Tiêm chủng',      value: 'Đầy đủ' },
                  { label: 'Ghi chú sức khỏe',value: 'Sức khỏe tốt' },
                ].map(r => (
                  <div key={r.label} style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 8, padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                    <span style={{ fontSize: 13, color: '#9ca3af' }}>{r.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{r.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Nút cập nhật — chỉ hiện ở tab info */}
            {tab === 'info' && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
                <button onClick={handleSave} disabled={saving}
                  style={{ padding: '10px 28px', borderRadius: 8, border: 'none', background: saving ? '#bfdbfe' : BLUE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(21,101,192,0.3)' }}>
                  {saving ? 'Đang lưu...' : 'Cập nhật thông tin'}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Chưa có thông tin học sinh</div>
      )}
    </div>
  )
}
