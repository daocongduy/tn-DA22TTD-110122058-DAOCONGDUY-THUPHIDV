import { useState } from 'react'
import { Plus, X, ChevronLeft, ChevronRight } from 'lucide-react'

const ORANGE = '#e65100'
const PAGE_SIZE = 10

const TYPE_LABEL = { payment_reminder: 'Nhắc học phí', payment_confirmed: 'Xác nhận TT', school_announcement: 'Thông báo', other: 'Khác' }
const TYPE_STYLE = {
  payment_reminder:   { bg: '#fff7ed', color: '#ea580c' },
  payment_confirmed:  { bg: '#fff3e0', color: ORANGE },
  school_announcement:{ bg: '#dbeafe', color: '#2563eb' },
  other:              { bg: '#f3f4f6', color: '#6b7280' },
}

const MOCK = [
  { id: 1, title: 'Nhắc nhở đóng học phí tháng 6', message: 'Học phí tháng 6 sẽ đến hạn ngày 15/6/2026.', notification_type: 'payment_reminder', recipient_name: 'Tất cả phụ huynh', created_at: '06/05/2024', is_read: false },
  { id: 2, title: 'Xác nhận thanh toán học phí T5', message: 'Đã xác nhận thanh toán của học sinh Nguyễn Minh Khoa.', notification_type: 'payment_confirmed', recipient_name: 'Nguyễn Văn A', created_at: '05/05/2024', is_read: true },
  { id: 3, title: 'Họp phụ huynh cuối năm', message: 'Mời phụ huynh tham dự họp ngày 20/6/2026 lúc 8h00.', notification_type: 'school_announcement', recipient_name: 'Tất cả phụ huynh', created_at: '04/05/2024', is_read: true },
  { id: 4, title: 'Nhắc nhở đóng tiền ăn tháng 5', message: 'Tiền ăn tháng 5 chưa được đóng.', notification_type: 'payment_reminder', recipient_name: 'Trần Thị B', created_at: '03/05/2024', is_read: false },
  { id: 5, title: 'Thông báo nghỉ lễ 30/4', message: 'Học sinh nghỉ từ 29/4 đến 2/5/2026.', notification_type: 'school_announcement', recipient_name: 'Tất cả phụ huynh', created_at: '25/04/2024', is_read: true },
]

const initialForm = { title: '', message: '', notification_type: 'school_announcement' }

export default function StaffNotificationsView() {
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [sending, setSending] = useState(false)
  const [toast, setToast] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  async function send() {
    if (!form.title || !form.message) { showToast('Vui lòng nhập đủ thông tin', false); return }
    setSending(true)
    await new Promise(r => setTimeout(r, 600))
    showToast('Đã gửi thông báo thành công')
    setIsModalOpen(false)
    setForm(initialForm)
    setSending(false)
  }

  const totalPages = Math.ceil(MOCK.length / PAGE_SIZE)
  const paged = MOCK.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const unread = MOCK.filter(n => !n.is_read).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#fff3e0' : '#fef2f2', border: `1px solid ${toast.ok ? '#ffcc80' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? ORANGE : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>6. THÔNG BÁO</h1>
          {unread > 0 && <span style={{ background: '#dc2626', color: '#fff', borderRadius: 20, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>{unread} mới</span>}
        </div>
        <button onClick={() => setIsModalOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: ORANGE, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          <Plus size={15} /> Gửi thông báo
        </button>
      </div>

      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #ffe0b2', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#fff8f0', borderBottom: '1px solid #ffe0b2' }}>
              {['STT', 'Tiêu đề', 'Nội dung', 'Người nhận', 'Ngày gửi', 'Loại', 'Trạng thái'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((n, i) => {
              const ts = TYPE_STYLE[n.notification_type] || TYPE_STYLE.other
              return (
                <tr key={n.id} style={{ borderBottom: '1px solid #f3f4f6', background: !n.is_read ? '#fff8f0' : '#fff' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fff3e0'}
                  onMouseLeave={e => e.currentTarget.style.background = !n.is_read ? '#fff8f0' : '#fff'}
                >
                  <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                  <td style={{ padding: '10px 12px', fontWeight: !n.is_read ? 700 : 500, color: '#111827' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {!n.is_read && <div style={{ width: 6, height: 6, borderRadius: '50%', background: ORANGE, flexShrink: 0 }} />}
                      {n.title}
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#6b7280', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.message}</td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>{n.recipient_name}</td>
                  <td style={{ padding: '10px 12px', color: '#6b7280', whiteSpace: 'nowrap' }}>{n.created_at}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: ts.bg, color: ts.color, whiteSpace: 'nowrap' }}>
                      {TYPE_LABEL[n.notification_type] || n.notification_type}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: n.is_read ? '#f3f4f6' : '#fff3e0', color: n.is_read ? '#6b7280' : ORANGE }}>
                      {n.is_read ? 'Đã đọc' : 'Chưa đọc'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h4 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: 0 }}>Gửi thông báo</h4>
              <button onClick={() => setIsModalOpen(false)} style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} color="#6b7280" />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Loại thông báo</span>
                <select value={form.notification_type} onChange={e => setForm(p => ({ ...p, notification_type: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
                  <option value="school_announcement">Thông báo trường</option>
                  <option value="payment_reminder">Nhắc học phí</option>
                  <option value="other">Khác</option>
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Tiêu đề *</span>
                <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="Nhập tiêu đề..."
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = ORANGE}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Nội dung *</span>
                <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  placeholder="Nhập nội dung..." rows={4}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', resize: 'vertical', fontFamily: 'inherit', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = ORANGE}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button onClick={() => setIsModalOpen(false)}
                style={{ padding: '8px 18px', borderRadius: 7, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                Hủy
              </button>
              <button onClick={send} disabled={sending}
                style={{ padding: '8px 22px', borderRadius: 7, border: 'none', background: sending ? '#ffcc80' : ORANGE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: sending ? 'not-allowed' : 'pointer' }}>
                {sending ? 'Đang gửi...' : 'Gửi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
