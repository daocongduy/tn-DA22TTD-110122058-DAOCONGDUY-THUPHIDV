import { useState, useEffect } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/format'

const ORANGE = '#e65100'

const MOCK_CHART = [
  { month: 'T1', revenue: 40000000 }, { month: 'T2', revenue: 55000000 },
  { month: 'T3', revenue: 48000000 }, { month: 'T4', revenue: 70000000 },
  { month: 'T5', revenue: 65000000 }, { month: 'T6', revenue: 85000000 },
]

const MOCK_DEBT = [
  { student: 'Nguyễn Minh Khoa', class: 'Lá 1', parent: 'Nguyễn Văn A', amount: 2400000, status: 'Quá hạn' },
  { student: 'Trần Thị Lan',     class: 'Chồi 2', parent: 'Trần Văn B',  amount: 1200000, status: 'Chưa đóng' },
  { student: 'Lê Hoàng Nam',     class: 'Mầm A1', parent: 'Lê Thị C',   amount: 1800000, status: 'Quá hạn' },
]

function StatCard({ label, value, orange }) {
  return (
    <div style={{ background: orange ? ORANGE : '#fff', borderRadius: 10, padding: '16px 20px', flex: 1, border: orange ? 'none' : '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
      <p style={{ fontSize: 22, fontWeight: 900, color: orange ? '#fff' : ORANGE, margin: '0 0 4px', lineHeight: 1 }}>{value}</p>
      <p style={{ fontSize: 11, color: orange ? 'rgba(255,255,255,0.85)' : '#6b7280', margin: 0 }}>{label}</p>
    </div>
  )
}

// Donut SVG thuần
function DonutChart({ paidRate = 86.4, size = 130 }) {
  const cx = size / 2, cy = size / 2
  const outerR = 55, innerR = 38
  const angle = (paidRate / 100) * 2 * Math.PI
  const startA = -Math.PI / 2
  const endA = startA + angle
  const x1 = cx + outerR * Math.cos(startA), y1 = cy + outerR * Math.sin(startA)
  const x2 = cx + outerR * Math.cos(endA),   y2 = cy + outerR * Math.sin(endA)
  const ix1 = cx + innerR * Math.cos(endA),  iy1 = cy + innerR * Math.sin(endA)
  const ix2 = cx + innerR * Math.cos(startA),iy2 = cy + innerR * Math.sin(startA)
  const large = angle > Math.PI ? 1 : 0
  const paid = `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${large} 0 ${ix2} ${iy2} Z`

  // phần còn lại
  const startB = endA, endB = startA + 2 * Math.PI
  const bx1 = cx + outerR * Math.cos(startB), by1 = cy + outerR * Math.sin(startB)
  const bx2 = cx + outerR * Math.cos(endB),   by2 = cy + outerR * Math.sin(endB)
  const bix1 = cx + innerR * Math.cos(endB),  biy1 = cy + innerR * Math.sin(endB)
  const bix2 = cx + innerR * Math.cos(startB),biy2 = cy + innerR * Math.sin(startB)
  const blarge = (2 * Math.PI - angle) > Math.PI ? 1 : 0
  const rest = `M ${bx1} ${by1} A ${outerR} ${outerR} 0 ${blarge} 1 ${bx2} ${by2} L ${bix1} ${biy1} A ${innerR} ${innerR} 0 ${blarge} 0 ${bix2} ${biy2} Z`

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size}>
        <path d={rest} fill="#ffe0b2" stroke="#fff" strokeWidth={2} />
        <path d={paid} fill={ORANGE} stroke="#fff" strokeWidth={2} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 16, fontWeight: 900, color: ORANGE }}>{paidRate}%</span>
        <span style={{ fontSize: 9, color: '#9ca3af' }}>Đã thu</span>
      </div>
    </div>
  )
}

export default function StaffDashboardView() {
  const [data, setData] = useState(null)
  const [debtList, setDebtList] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      apiClient.get('/dashboard/school'),
      apiClient.get('/debt'),
      apiClient.get('/school/notifications').catch(() => ({ data: [] })),
    ]).then(([dash, debt, notif]) => {
      setData(dash.data)
      setDebtList(debt.data ?? [])
      setNotifications(notif.data ?? [])
    }).catch(() => {})
    .finally(() => setLoading(false))
  }, [])

  const chartData = (data?.monthlyRevenue ?? []).map(m => {
    const month = m.month?.includes('/') ? `T${parseInt(m.month.split('/')[0])}` : m.month
    return { month, revenue: Number(m.revenue || 0) }
  })
  // Không dùng mock — chỉ hiện data thực
  const displayChart = chartData

  const monthRevenue = data?.monthRevenue ?? 0
  const totalDebt = data?.totalDebt ?? 0
  const totalAll = monthRevenue + totalDebt
  const paidRate = totalAll > 0 ? Math.round(monthRevenue / totalAll * 100 * 10) / 10 : 0

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>1. TỔNG QUAN</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <select style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12, color: '#374151', background: '#fff', outline: 'none' }}>
            <option>Tháng 5/2024</option>
          </select>
          <button style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🔔</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12 }}>
        <StatCard label="Học sinh" value={data?.totalStudents ?? 0} />
        <StatCard label="Lớp học" value={data?.totalClasses ?? 0} />
        <StatCard label="Nhân viên" value={data?.totalStaff ?? 0} />
        <StatCard label="Tổng thu tháng này" value={formatCurrency(monthRevenue)} orange />
        <StatCard label="Tỷ lệ thu" value={`${paidRate}%`} />
      </div>

      {/* Chart + Donut */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 14 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>Biểu đồ thu phí theo ngày</h3>
            <span style={{ fontSize: 11, color: '#9ca3af' }}>Tháng 5/2024</span>
          </div>
          <div style={{ height: 180 }}>
            {displayChart.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', gap: 6 }}>
                <span style={{ fontSize: 28 }}>📊</span>
                <p style={{ fontSize: 12, margin: 0 }}>Chưa có dữ liệu doanh thu</p>
              </div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayChart} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                  tickFormatter={v => v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` : v} />
                <Tooltip formatter={v => [formatCurrency(v), 'Doanh thu']}
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #ffe0b2' }} />
                <Area type="monotone" dataKey="revenue" stroke={ORANGE} strokeWidth={2.5}
                  fill="#fff3e0" fillOpacity={0.6} dot={{ fill: ORANGE, r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 12px' }}>Khoản thu trong tháng</h3>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <DonutChart paidRate={paidRate} size={130} />
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { label: 'Đã thu', value: formatCurrency(monthRevenue), color: ORANGE },
                { label: 'Chưa thu', value: formatCurrency(totalDebt), color: '#ffe0b2' },
              ].map(d => (
                <div key={d.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                    <span style={{ fontSize: 11, color: '#374151' }}>{d.label}</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Debt table + Notifications */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 12px' }}>Học sinh còn nợ phí</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: '#fff8f0', borderBottom: '1px solid #ffe0b2' }}>
                {['Học sinh', 'Lớp', 'Phụ huynh', 'Số tiền', 'Trạng thái'].map(h => (
                  <th key={h} style={{ padding: '8px 10px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(debtList.length > 0
                ? debtList.slice(0, 4).map(r => ({
                    student: r.student_name, class: r.class_name, parent: r.parent_name,
                    amount: Number(r.total_debt), status: Number(r.days_overdue) > 0 ? 'Quá hạn' : 'Chưa đóng'
                  }))
                : []
              ).length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '16px', textAlign: 'center', color: '#9ca3af', fontSize: 12 }}>Không có học sinh nào nợ phí</td></tr>
              ) : (debtList.length > 0
                ? debtList.slice(0, 4).map(r => ({
                    student: r.student_name, class: r.class_name, parent: r.parent_name,
                    amount: Number(r.total_debt), status: Number(r.days_overdue) > 0 ? 'Quá hạn' : 'Chưa đóng'
                  }))
                : []
              ).map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f9fafb' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fff8f0'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '8px 10px', fontWeight: 600, color: '#111827' }}>{r.student}</td>
                  <td style={{ padding: '8px 10px', color: '#6b7280' }}>{r.class}</td>
                  <td style={{ padding: '8px 10px', color: '#374151' }}>{r.parent}</td>
                  <td style={{ padding: '8px 10px', fontWeight: 700, color: '#dc2626' }}>{formatCurrency(r.amount)}</td>
                  <td style={{ padding: '8px 10px' }}>
                    <span style={{ display: 'inline-block', padding: '2px 7px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: r.status === 'Quá hạn' ? '#fef2f2' : '#fff7ed', color: r.status === 'Quá hạn' ? '#dc2626' : '#ea580c' }}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>Thông báo mới nhất</h3>
            <a href="/staff/notifications" style={{ fontSize: 11, color: ORANGE, textDecoration: 'none', fontWeight: 600 }}>Xem tất cả</a>
          </div>
          {notifications.length === 0 ? (
            <p style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center', padding: '12px 0' }}>Chưa có thông báo</p>
          ) : notifications.slice(0, 4).map((n, i, arr) => {
            const dateStr = n.created_at?.split('T')[0] || n.created_at || ''
            const fmtDate = dateStr.includes('-') ? dateStr.split('-').reverse().join('/') : dateStr
            return (
              <div key={n.id || i} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: i < Math.min(arr.length, 4) - 1 ? '1px solid #f3f4f6' : 'none' }}>
                <span style={{ fontSize: 10, color: '#9ca3af', whiteSpace: 'nowrap', minWidth: 68, flexShrink: 0 }}>{fmtDate}</span>
                <span style={{ fontSize: 12, color: '#374151' }}>{n.title}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
