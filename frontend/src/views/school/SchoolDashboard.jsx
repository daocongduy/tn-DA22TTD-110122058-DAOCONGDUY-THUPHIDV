import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import useDashboardController from '../../controllers/useDashboardController'
import { formatCurrency } from '../../utils/format'

const GREEN = '#2e7d32'
const GREEN2 = '#43a047'
const YELLOW = '#f9a825'
const YELLOW2 = '#fdd835'

// Vẽ donut bằng SVG thuần — không phụ thuộc recharts Cell
function DonutChart({ data, size = 130, innerR = 40, outerR = 62 }) {
  const cx = size / 2
  const cy = size / 2
  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) return null

  let startAngle = -Math.PI / 2 // bắt đầu từ 12 giờ
  const slices = data.map(d => {
    const angle = (d.value / total) * 2 * Math.PI
    const endAngle = startAngle + angle
    const x1 = cx + outerR * Math.cos(startAngle)
    const y1 = cy + outerR * Math.sin(startAngle)
    const x2 = cx + outerR * Math.cos(endAngle)
    const y2 = cy + outerR * Math.sin(endAngle)
    const ix1 = cx + innerR * Math.cos(endAngle)
    const iy1 = cy + innerR * Math.sin(endAngle)
    const ix2 = cx + innerR * Math.cos(startAngle)
    const iy2 = cy + innerR * Math.sin(startAngle)
    const largeArc = angle > Math.PI ? 1 : 0
    const path = [
      `M ${x1} ${y1}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${ix1} ${iy1}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2}`,
      'Z',
    ].join(' ')
    startAngle = endAngle
    return { ...d, path }
  })

  return (
    <svg width={size} height={size}>
      {slices.map((s, i) => (
        <path key={i} d={s.path} fill={s.fill} stroke="#fff" strokeWidth={2} />
      ))}
    </svg>
  )
}

const MOCK_CHART = [
  { month: 'T1', revenue: 50000000 },
  { month: 'T2', revenue: 65000000 },
  { month: 'T3', revenue: 55000000 },
  { month: 'T4', revenue: 80000000 },
  { month: 'T5', revenue: 70000000 },
  { month: 'T6', revenue: 90000000 },
  { month: 'T7', revenue: 85000000 },
  { month: 'T8', revenue: 110000000 },
  { month: 'T9', revenue: 100000000 },
  { month: 'T10', revenue: 130000000 },
  { month: 'T11', revenue: 120000000 },
  { month: 'T12', revenue: 160000000 },
]

const MOCK_ACTIVITY = [
  { icon: '💰', text: 'Thu học phí lớp Lá 1', time: '2 ngày trước' },
  { icon: '👤', text: 'Thêm mới học sinh Nguyễn Hoàng An', time: '3 ngày trước' },
  { icon: '📋', text: 'Cập nhật khoản phí Tiền ăn', time: '5 ngày trước' },
  { icon: '📢', text: 'Trần Thị Mai đã gửi thông báo', time: '1 tuần trước' },
]

const MOCK_NOTIFICATIONS = [
  { date: '06/05/2024', text: 'Thông báo nghỉ lễ 30/4 - 1/5' },
  { date: '05/05/2024', text: 'Nhắc nhở đóng học phí tháng 5' },
  { date: '01/05/2024', text: 'Thông báo họp phụ huynh' },
]

function StatCard({ label, value, green }) {
  return (
    <div style={{
      background: green ? GREEN : '#fff',
      borderRadius: 10, padding: '18px 22px', flex: 1,
      border: green ? 'none' : '1px solid #e8f5e9',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    }}>
      <p style={{ fontSize: 28, fontWeight: 900, color: green ? '#fff' : GREEN, margin: '0 0 4px', lineHeight: 1 }}>{value}</p>
      <p style={{ fontSize: 12, color: green ? 'rgba(255,255,255,0.85)' : '#6b7280', margin: 0 }}>{label}</p>
    </div>
  )
}

export default function SchoolDashboard() {
  const { data, loading } = useDashboardController()

  // Normalize month label: "05/2026" → "T5", "T5" giữ nguyên
  const normalizeMonth = (m) => {
    if (!m) return ''
    if (m.includes('/')) {
      const parts = m.split('/')
      return `T${parseInt(parts[0])}`
    }
    return m
  }

  const chartData = (data?.monthlyRevenue ?? []).map(m => ({
    month: normalizeMonth(m.month),
    revenue: Number(m.revenue || 0),
  }))
  // Không dùng mock — chỉ hiện data thực, nếu trống thì hiện thông báo
  const displayChart = chartData

  const monthRevenue = data?.monthRevenue ?? 0

  // Chỉ dùng mock chart khi chưa có data từ API (data === null)
  // Nếu data đã load nhưng revenue = 0 thì hiển thị 0 (đúng)
  const hasRealData = data !== null
  const displayRevenue = monthRevenue

  const donutData = [
    { name: 'Học phí',     value: Math.round(displayRevenue * 0.60), fill: GREEN },
    { name: 'Tiền ăn',    value: Math.round(displayRevenue * 0.18), fill: GREEN2 },
    { name: 'Xe đưa đón', value: Math.round(displayRevenue * 0.14), fill: YELLOW },
    { name: 'Khác',       value: Math.round(displayRevenue * 0.08), fill: YELLOW2 },
  ]

  const classSummary = data?.classSummary ?? []

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: "'Inter', sans-serif" }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 20, fontWeight: 900, color: '#111827', margin: 0, letterSpacing: 0.3 }}>1. TỔNG QUAN</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <select style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12, color: '#374151', background: '#fff', outline: 'none' }}>
            <option>Tháng 5/2024</option>
            <option>Tháng 4/2024</option>
            <option>Tháng 3/2024</option>
          </select>
          <button style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>
            🔔
          </button>
        </div>
      </div>

      {/* Stats row — 4 cards */}
      <div style={{ display: 'flex', gap: 12 }}>
        <StatCard label="Học sinh" value={data?.totalStudents ?? 0} />
        <StatCard label="Lớp học" value={data?.totalClasses ?? 0} />
        <StatCard label="Nhân viên" value={data?.totalStaff ?? 0} />
        <StatCard label="Tổng thu tháng này" value={formatCurrency(monthRevenue)} green />
      </div>

      {/* Chart + Donut */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 14 }}>

        {/* Line chart */}
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>Biểu đồ doanh thu</h3>
            <select style={{ padding: '4px 10px', borderRadius: 5, border: '1px solid #e5e7eb', fontSize: 11, color: '#6b7280', background: '#fff', outline: 'none' }}>
              <option>6 tháng gần nhất</option>
              <option>12 tháng gần nhất</option>
            </select>
          </div>
          <div style={{ height: 200 }}>
            {displayChart.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', gap: 8 }}>
                <span style={{ fontSize: 32 }}>📊</span>
                <p style={{ fontSize: 13, margin: 0 }}>Chưa có dữ liệu doanh thu</p>
                <p style={{ fontSize: 11, margin: 0, color: '#d1d5db' }}>Dữ liệu sẽ hiển thị khi có giao dịch được xác nhận</p>
              </div>
            ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayChart} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                  tickFormatter={v => v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` : v} />
                <Tooltip
                  formatter={v => [formatCurrency(v), 'Doanh thu']}
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke={GREEN} strokeWidth={2.5}
                  fill="#dcfce7" fillOpacity={0.4} dot={{ fill: GREEN, r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Donut chart */}
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 14px' }}>Doanh thu theo khoản mục</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Donut SVG */}
            <div style={{ position: 'relative', width: 130, height: 130, flexShrink: 0 }}>
              <DonutChart data={donutData} size={130} innerR={40} outerR={62} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: '#111827', textAlign: 'center', lineHeight: 1.3 }}>
                  {(displayRevenue / 1e6).toFixed(1)}M
                </span>
                <span style={{ fontSize: 9, color: '#9ca3af' }}>Tổng thu</span>
              </div>
            </div>

            {/* Legend với số tiền */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {donutData.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.fill, flexShrink: 0 }} />
                    <span style={{ fontSize: 11, color: '#374151' }}>{d.name}</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>
                    {(d.value / 1e6).toFixed(1)}M
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Activity + Notifications */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

        {/* Hoạt động gần đây */}
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 12px' }}>Hoạt động gần đây</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {MOCK_ACTIVITY.map((a, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < MOCK_ACTIVITY.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#f0fdf4', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>
                  {a.icon}
                </div>
                <span style={{ flex: 1, fontSize: 12, color: '#374151' }}>{a.text}</span>
                <span style={{ fontSize: 11, color: '#9ca3af', whiteSpace: 'nowrap', flexShrink: 0 }}>{a.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Thông báo */}
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>Thông báo</h3>
            <a href="/school/notifications" style={{ fontSize: 11, color: GREEN, textDecoration: 'none', fontWeight: 600 }}>Xem tất cả</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {(classSummary.length > 0
              ? classSummary.slice(0, 3).map((c, i) => ({
                  date: `Lớp ${c.className}`,
                  text: `${c.students} HS — Nợ: ${(Number(c.debt || 0) / 1e6).toFixed(1)}M`,
                }))
              : MOCK_NOTIFICATIONS
            ).map((n, i, arr) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0', borderBottom: i < arr.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                <span style={{ fontSize: 11, color: '#9ca3af', whiteSpace: 'nowrap', flexShrink: 0, minWidth: 72 }}>{n.date}</span>
                <span style={{ fontSize: 12, color: '#374151', flex: 1 }}>{n.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
