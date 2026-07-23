import { useState, useEffect } from 'react'
import { Plus, X, ChevronLeft, ChevronRight } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatDate } from '../../utils/format'

const GREEN = '#2e7d32'
const PAGE_SIZE = 10

const TYPE_LABEL = {
  payment_reminder: 'Nhắc học phí',
  payment_confirmed: 'Xác nhận TT',
  school_announcement: 'Thông báo trường',
  complaint_update: 'Cập nhật KN',
  system_alert: 'Hệ thống',
  other: 'Khác',
}
const TYPE_STYLE = {
  payment_reminder: { bg: '#fff7ed', color: '#ea580c' },
  payment_confirmed: { bg: '#dcfce7', color: GREEN },
  school_announcement: { bg: '#dbeafe', color: '#2563eb' },
  complaint_update: { bg: '#fce7f3', color: '#db2777' },
  system_alert: { bg: '#fef9c3', color: '#ca8a04' },
  other: { bg: '#f3f4f6', color: '#6b7280' },
}

const initialForm = { title: '', message: '', notification_type: 'school_announcement' }

export default function SchoolNotificationsView() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [sending, setSending] = useState(false)
  const [toast, setToast] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  function fetchNotifications() {
    setLoading(true)
    apiClient.get('/school/notifications')
      .then(res => setNotifications(res.data ?? []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchNotifications() }, [])

  async function sendNotification() {
    if (!form.title || !form.message) { showToast('Vui lòng nhập đủ thông tin', false); return }
    setSending(true)
    try {
      const res = await apiClient.post('/school/notifications', form)
      showToast(res.message || 'Đã gửi thông báo thành công')
      setIsModalOpen(false)
      setForm(initialForm)
      fetchNotifications() // reload danh sách
    } catch (e) {
      showToast(e?.message || 'Lỗi gửi thông báo', false)
    } finally { setSending(false) }
  }

  const totalPages = Math.ceil(notifications.length / PAGE_SIZE)
  const paged = notifications.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const unread = notifications.filter(n => !n.is_read).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? GREEN : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>8. THÔNG BÁO</h1>
          {unread > 0 && (
            <span style={{ background: '#dc2626', color: '#fff', borderRadius: 20, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>{unread} mới</span>
          )}
        </div>
        <button onClick={() => setIsModalOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          <Plus size={15} /> Gửi thông báo
        </button>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e8f5e9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              {['STT', 'Tiêu đề', 'Nội dung', 'Người nhận', 'Ngày gửi', 'Loại', 'Trạng thái'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Chưa có thông báo nào</td></tr>
            ) : paged.map((n, i) => {
              const typeStyle = TYPE_STYLE[n.notification_type] || TYPE_STYLE.other
              return (
                <tr key={n.id} style={{ borderBottom: '1px solid #f3f4f6', background: !n.is_read ? '#f0fdf4' : '#fff' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                  onMouseLeave={e => e.currentTarget.style.background = !n.is_read ? '#f0fdf4' : '#fff'}
                >
                  <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                  <td style={{ padding: '10px 12px', fontWeight: !n.is_read ? 700 : 500, color: '#111827', maxWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {!n.is_read && <div style={{ width: 6, height: 6, borderRadius: '50%', background: GREEN, flexShrink: 0 }} />}
                      {n.title}
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#6b7280', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.message}</td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>{n.recipient_name}</td>
                  <td style={{ padding: '10px 12px', color: '#6b7280', whiteSpace: 'nowrap' }}>{n.created_at}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: typeStyle.bg, color: typeStyle.color, whiteSpace: 'nowrap' }}>
                      {TYPE_LABEL[n.notification_type] || n.notification_type}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: n.is_read ? '#f3f4f6' : '#dcfce7', color: n.is_read ? '#6b7280' : GREEN }}>
                      {n.is_read ? 'Đã đọc' : 'Chưa đọc'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '12px', borderTop: '1px solid #f3f4f6' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                style={{ width: 28, height: 28, borderRadius: 6, border: p === page ? 'none' : '1px solid #e5e7eb', background: p === page ? GREEN : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 12 }}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Modal gửi thông báo */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', width: '100%', maxWidth: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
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
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}>
                  <option value="school_announcement">Thông báo trường</option>
                  <option value="payment_reminder">Nhắc học phí</option>
                  <option value="other">Khác</option>
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Tiêu đề *</span>
                <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="Nhập tiêu đề thông báo..."
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Nội dung *</span>
                <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  placeholder="Nhập nội dung thông báo..."
                  rows={4}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button onClick={() => setIsModalOpen(false)}
                style={{ padding: '8px 18px', borderRadius: 7, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                Hủy
              </button>
              <button onClick={sendNotification} disabled={sending}
                style={{ padding: '8px 22px', borderRadius: 7, border: 'none', background: sending ? '#86efac' : GREEN, color: '#fff', fontSize: 13, fontWeight: 700, cursor: sending ? 'not-allowed' : 'pointer' }}>
                {sending ? 'Đang gửi...' : 'Gửi thông báo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
