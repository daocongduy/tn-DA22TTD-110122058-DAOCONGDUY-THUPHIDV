import { useState, useEffect } from 'react'
import { useAuth } from '../../controllers/AuthProvider'
import apiClient from '../../services/apiClient'
import { formatCurrency, formatDate } from '../../utils/format'
import { Link } from 'react-router-dom'
import schoolImg from '../../assets/images/hinhtrangchu.png'

const BLUE = '#1565c0'

const MOCK_NOTIFICATIONS = [
  { id: 1, icon: '🔔', title: 'Thông báo nghỉ lễ 30/4 - 1/5', date: '06/05/2024' },
  { id: 2, icon: '💰', title: 'Nhắc nhở đóng học phí tháng 5', date: '03/05/2024' },
  { id: 3, icon: '📢', title: 'Thông báo tổ chức dã ngoại hè 2024', date: '28/04/2024' },
]

const MOCK_EVENTS = [
  { date: '20/05/2024', title: 'Hạn đóng học phí tháng 5', color: '#dc2626' },
  { date: '25/05/2024', title: 'Họp phụ huynh cuối kỳ', color: BLUE },
  { date: '01/06/2024', title: 'Ngày Quốc tế Thiếu nhi', color: '#16a34a' },
]

export default function ParentDashboardView() {
  const { user } = useAuth()
  const [children, setChildren] = useState([])
  const [fees, setFees] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      apiClient.get('/parent/children'),
      apiClient.get('/parent/fees'),
      apiClient.get('/parent/notifications'),
    ]).then(([c, f, n]) => {
      setChildren(c.data ?? [])
      setFees(f.data ?? [])
      setNotifications(n.data ?? [])
    }).finally(() => setLoading(false))
  }, [])

  const totalDebt = fees.filter(f => ['pending', 'overdue'].includes(f.status)).reduce((s, f) => s + Number(f.amount), 0)
  const totalPaid = fees.filter(f => f.status === 'paid').reduce((s, f) => s + Number(f.amount), 0)
  const totalFees = fees.reduce((s, f) => s + Number(f.amount), 0)
  const paidRate = totalFees > 0 ? Math.round(totalPaid / totalFees * 10) / 10 * 100 / 100 : 0
  const paidRateDisplay = totalFees > 0 ? (totalPaid / totalFees * 100).toFixed(1) : '0'

  const child = children[0]
  const initials = child?.full_name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'HS'

  const displayNotifications = notifications.length > 0
    ? notifications.slice(0, 3).map(n => ({ id: n.id, icon: '🔔', title: n.title, date: n.created_at?.split('T')[0] }))
    : MOCK_NOTIFICATIONS

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Header */}
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>1. TỔNG QUAN</h1>

      {/* Welcome banner — 2 cột: info trái + ảnh trường phải */}
      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #dbeafe', boxShadow: '0 2px 8px rgba(21,101,192,0.08)', overflow: 'hidden', display: 'grid', gridTemplateColumns: '1fr auto' }}>
        {/* Left: welcome + child info */}
        <div style={{ padding: '24px 28px' }}>
          <h2 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: '0 0 4px' }}>
            Xin chào, <span style={{ color: BLUE }}>{user?.name}!</span>
          </h2>
          <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 20px' }}>
            Chào mừng bạn đến với hệ thống quản lý thu phí mầm non
          </p>

          {child ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', background: '#f8faff', borderRadius: 12, border: '1px solid #dbeafe', maxWidth: 380 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#dbeafe', border: `3px solid ${BLUE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, color: BLUE, flexShrink: 0 }}>
                {initials}
              </div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 3px' }}>{child.full_name}</p>
                <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 2px' }}>
                  Lớp {child.class_name} — {child.teacher_name ? `Mầm non Hoa Sen` : 'Mầm non Hoa Sen'}
                </p>
                <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
                  Ngày sinh: {child.date_of_birth ? formatDate(child.date_of_birth) : '—'}
                </p>
              </div>
            </div>
          ) : (
            <div style={{ padding: '14px 18px', background: '#f8faff', borderRadius: 12, border: '1px solid #dbeafe', color: '#9ca3af', fontSize: 13 }}>
              Chưa có thông tin học sinh
            </div>
          )}
        </div>

        {/* Right: school image */}
        <div style={{ width: 380, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden' }}>
          <img src={schoolImg} alt="Trường học" style={{ width: '100%', height: 'auto', objectFit: 'contain', objectPosition: 'bottom', display: 'block' }} />
        </div>
      </div>

      {/* Stats — 4 cards */}
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', flex: 1, border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 6px' }}>Tổng phải thu</p>
          <p style={{ fontSize: 20, fontWeight: 900, color: '#dc2626', margin: 0 }}>{formatCurrency(totalFees)}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', flex: 1, border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 6px' }}>Đã thanh toán</p>
          <p style={{ fontSize: 20, fontWeight: 900, color: '#16a34a', margin: 0 }}>{formatCurrency(totalPaid)}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', flex: 1, border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 6px' }}>Còn phải thu</p>
          <p style={{ fontSize: 20, fontWeight: 900, color: '#f59e0b', margin: 0 }}>{formatCurrency(totalDebt)}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', flex: 1, border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 6px' }}>Tỷ lệ thanh toán</p>
          <p style={{ fontSize: 20, fontWeight: 900, color: BLUE, margin: '0 0 8px' }}>{paidRateDisplay}%</p>
          <div style={{ height: 5, background: '#dbeafe', borderRadius: 3 }}>
            <div style={{ height: '100%', width: `${paidRateDisplay}%`, background: '#16a34a', borderRadius: 3, transition: 'width 0.5s' }} />
          </div>
        </div>
      </div>

      {/* Thông báo mới + Lịch sắp tới */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

        {/* Thông báo mới */}
        <div style={{ background: '#fff', borderRadius: 10, padding: '18px 20px', border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 14px' }}>Thông báo mới</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {displayNotifications.map((n, i) => (
              <div key={n.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: i < displayNotifications.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
                  {n.icon}
                </div>
                <span style={{ flex: 1, fontSize: 12, color: '#374151' }}>{n.title}</span>
                <span style={{ fontSize: 11, color: '#9ca3af', whiteSpace: 'nowrap', flexShrink: 0 }}>{n.date}</span>
              </div>
            ))}
          </div>
          <Link to="/parent/notifications" style={{ display: 'block', textAlign: 'center', marginTop: 12, fontSize: 12, color: BLUE, textDecoration: 'none', fontWeight: 600 }}>
            Xem tất cả
          </Link>
        </div>

        {/* Lịch sắp tới */}
        <div style={{ background: '#fff', borderRadius: 10, padding: '18px 20px', border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>Lịch sắp tới</h3>
            <Link to="/parent/schedule" style={{ fontSize: 11, color: BLUE, textDecoration: 'none', fontWeight: 600 }}>Xem tất cả</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {MOCK_EVENTS.map((e, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0', borderBottom: i < MOCK_EVENTS.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: e.color, whiteSpace: 'nowrap', minWidth: 72, background: e.color + '15', padding: '3px 8px', borderRadius: 6 }}>
                  {e.date}
                </span>
                <span style={{ fontSize: 12, color: '#374151' }}>{e.title}</span>
              </div>
            ))}
          </div>
          <Link to="/parent/schedule" style={{ display: 'block', textAlign: 'center', marginTop: 12, fontSize: 12, color: BLUE, textDecoration: 'none', fontWeight: 600 }}>
            Xem tất cả
          </Link>
        </div>
      </div>
    </div>
  )
}
