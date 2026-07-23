import { useState, useEffect } from 'react'
import apiClient from '../../services/apiClient'

const BLUE = '#1565c0'

const TABS = [
  { id: 'all',          label: 'Tất cả' },
  { id: 'school',       label: 'Thông báo chung' },
  { id: 'fee',          label: 'Học phí' },
  { id: 'event',        label: 'Sự kiện' },
  { id: 'other',        label: 'Khác' },
]

const TYPE_MAP = {
  school_announcement: 'school',
  payment_reminder:    'fee',
  payment_confirmed:   'fee',
  complaint_update:    'other',
  system_alert:        'other',
  other:               'other',
}

const MOCK = [
  { id: 1, title: 'Thông báo nghỉ lễ 30/4 - 1/5', message: 'Nhà trường thông báo lịch nghỉ lễ 30/4 và 01/05/2024.', notification_type: 'school_announcement', created_at: '2024-05-06', is_read: true },
  { id: 2, title: 'Nhắc nhở đóng học phí tháng 5', message: 'Kính nhắc quý phụ huynh đóng học phí tháng 5 trước ngày 20/05/2024.', notification_type: 'payment_reminder', created_at: '2024-05-03', is_read: false },
  { id: 3, title: 'Thông báo tổ chức dã ngoại hè 2024', message: 'Nhà trường tổ chức chuyến dã ngoại hè cho các bé vào ngày 25/05/2024.', notification_type: 'school_announcement', created_at: '2024-04-26', is_read: true },
  { id: 4, title: 'Thông báo họp phụ huynh cuối kỳ II', message: 'Nhà trường tổ chức họp phụ huynh cuối kỳ II vào ngày 25/05/2024.', notification_type: 'school_announcement', created_at: '2024-04-20', is_read: true },
  { id: 5, title: 'Thông báo tuyển sinh năm học 2024 - 2025', message: 'Nhà trường bắt đầu nhận hồ sơ tuyển sinh cho năm học mới.', notification_type: 'school_announcement', created_at: '2024-04-15', is_read: true },
]

function NotifIcon({ type }) {
  const bg = type === 'fee' ? '#fff3e0' : '#eff6ff'
  const color = type === 'fee' ? '#f59e0b' : BLUE
  const emoji = type === 'fee' ? '💰' : '🏫'
  return (
    <div style={{ width: 44, height: 44, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
      {emoji}
    </div>
  )
}

export default function ParentNotificationsView() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    apiClient.get('/parent/notifications')
      .then(res => {
        const list = res.data ?? []
        setNotifications(list)
      })
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false))
  }, [])

  const data = notifications.length > 0 ? notifications : MOCK

  const filtered = data.filter(n => {
    if (tab === 'all') return true
    return TYPE_MAP[n.notification_type] === tab
  })

  const displayed = showAll ? filtered : filtered.slice(0, 5)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>5. THÔNG BÁO</h1>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #dbeafe', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '2px solid #e5e7eb', padding: '0 20px' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setShowAll(false) }}
              style={{ padding: '13px 18px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t.id ? 700 : 500, color: tab === t.id ? BLUE : '#6b7280', borderBottom: tab === t.id ? `2px solid ${BLUE}` : '2px solid transparent', marginBottom: -2, transition: 'all 0.15s', whiteSpace: 'nowrap' }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* List */}
        <div style={{ padding: '8px 0' }}>
          {loading ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</div>
          ) : displayed.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Không có thông báo</div>
          ) : displayed.map((n, i) => {
            const type = TYPE_MAP[n.notification_type] || 'other'
            const dateStr = n.created_at?.split('T')[0] || n.created_at || ''
            // Format date dd/mm/yyyy
            const fmtDate = dateStr.includes('-')
              ? dateStr.split('-').reverse().join('/')
              : dateStr

            return (
              <div key={n.id} style={{ display: 'flex', gap: 14, padding: '16px 20px', borderBottom: i < displayed.length - 1 ? '1px solid #f3f4f6' : 'none', background: !n.is_read ? '#f8fbff' : '#fff', cursor: 'pointer', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#eff6ff'}
                onMouseLeave={e => e.currentTarget.style.background = !n.is_read ? '#f8fbff' : '#fff'}
              >
                <NotifIcon type={type} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 4 }}>
                    <h4 style={{ fontSize: 14, fontWeight: !n.is_read ? 800 : 700, color: '#111827', margin: 0, lineHeight: 1.4 }}>
                      {!n.is_read && <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: BLUE, marginRight: 6, verticalAlign: 'middle' }} />}
                      {n.title}
                    </h4>
                    <span style={{ fontSize: 12, color: '#9ca3af', whiteSpace: 'nowrap', flexShrink: 0 }}>{fmtDate}</span>
                  </div>
                  <p style={{ fontSize: 13, color: '#6b7280', margin: 0, lineHeight: 1.5 }}>{n.message}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer button */}
        {filtered.length > 5 && (
          <div style={{ padding: '14px 20px', borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={() => setShowAll(v => !v)}
              style={{ padding: '9px 22px', borderRadius: 8, border: 'none', background: BLUE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(21,101,192,0.3)' }}>
              {showAll ? 'Thu gọn' : 'Xem tất cả thông báo'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
