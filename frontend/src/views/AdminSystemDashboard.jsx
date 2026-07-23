import React from 'react'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import useDashboardController from '../controllers/useDashboardController'
import { formatCurrency } from '../utils/format'

// ── Stat Card ───────────────────────────────────────────────
function StatCard({ label, value, sub, color = '#7c3aed' }) {
  return (
    <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', flex: 1 }}>
      <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 8px', fontWeight: 500 }}>{label}</p>
      <p style={{ fontSize: 28, fontWeight: 900, color, margin: '0 0 4px', lineHeight: 1.1 }}>{value}</p>
      <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>{sub}</p>
    </div>
  )
}

// ── Top 5 row ───────────────────────────────────────────────
function TopRow({ rank, name, revenue }) {
  const colors = ['#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe']
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f9fafb' }}>
      <div style={{ width: 24, height: 24, borderRadius: '50%', background: colors[rank - 1] || '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#fff', flexShrink: 0 }}>
        {rank}
      </div>
      <span style={{ flex: 1, fontSize: 13.5, color: '#374151', fontWeight: 500 }}>{name}</span>
      <span style={{ fontSize: 13, fontWeight: 700, color: '#7c3aed' }}>{formatCurrency(Number(revenue))}</span>
    </div>
  )
}

// ── Activity item ───────────────────────────────────────────
function ActivityItem({ icon, text, time }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 0', borderBottom: '1px solid #f9fafb' }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 13, color: '#374151', margin: 0, lineHeight: 1.5 }}>{text}</p>
      </div>
      <span style={{ fontSize: 11, color: '#9ca3af', whiteSpace: 'nowrap', flexShrink: 0 }}>{time}</span>
    </div>
  )
}

// ── Donut Chart ─────────────────────────────────────────────
function DonutChart({ paid = 76 }) {
  const data = [
    { name: 'Đã thanh toán', value: paid, color: '#7c3aed' },
    { name: 'Chưa thanh toán', value: 100 - paid, color: '#e5e7eb' },
  ]
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ position: 'relative', width: 120, height: 120 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={38} outerRadius={55} startAngle={90} endAngle={-270} strokeWidth={0}>
              {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: 18, fontWeight: 900, color: '#7c3aed' }}>{paid}%</span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {data.map(d => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: '#6b7280' }}>{d.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main ────────────────────────────────────────────────────
function AdminSystemDashboard() {
  const { data, loading } = useDashboardController()
  const [chartRange, setChartRange] = React.useState(6)

  // Normalize month label: "05/2026" → "T5"
  const normalizeMonth = (m) => {
    if (!m) return ''
    if (m.includes('/')) return `T${parseInt(m.split('/')[0])}`
    return m
  }

  const allChartData = (data?.monthlyRevenue ?? []).map(m => ({
    month: normalizeMonth(m.month),
    revenue: Number(m.revenue),
  }))

  // Cắt theo range đã chọn
  const displayChart = allChartData.slice(-chartRange)

  const topSchools = (data?.topSchools ?? []).map(s => ({
    name: s.schoolName,
    revenue: s.revenue,
  }))

  const totalSchools  = data?.totalSchools ?? 0
  const totalStudents = data?.totalStudents ?? 0
  const monthRevenue  = data?.monthRevenue ?? 0
  const totalDebt     = data?.totalDebt ?? 0

  // Tính tổng phụ huynh từ schoolStats
  const totalParents = (data?.schoolStats ?? []).reduce((sum, s) => sum + (Number(s.students) || 0), 0)

  // Tỷ lệ thanh toán: doanh thu / (doanh thu + công nợ)
  const totalAmount = monthRevenue + totalDebt
  const paidPercent = totalAmount > 0 ? Math.round((monthRevenue / totalAmount) * 100) : 0

  const mockActivity = [
    { icon: '🏫', text: 'Admin đã tạo mới trường Mầm non Hoa Sen', time: '10 phút trước' },
    { icon: '👤', text: 'Manager Mầm non Bé Ngoan đã thêm nhân viên', time: '30 phút trước' },
    { icon: '💰', text: 'Nhân viên Nguyễn Thị Lan đã thu phí lớp Lá 1', time: '1 giờ trước' },
    { icon: '📊', text: 'Báo cáo tháng 5 đã được xuất bởi Admin trường', time: '2 giờ trước' },
  ]

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <div style={{ fontSize: 14, color: '#6b7280' }}>Đang tải dữ liệu...</div>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Tổng quan hệ thống</h1>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16 }}>
        <StatCard label="Tổng số trường"         value={totalSchools}                          sub="Trường mầm non"    color="#7c3aed" />
        <StatCard label="Tổng học sinh"           value={totalStudents.toLocaleString('vi-VN')} sub="Học sinh đang học" color="#7c3aed" />
        <StatCard label="Tổng công nợ"            value={formatCurrency(totalDebt)}             sub="Chưa thanh toán"   color="#dc2626" />
        <StatCard label="Doanh thu toàn hệ thống" value={formatCurrency(monthRevenue)}          sub="Tháng này"         color="#7c3aed" />
      </div>

      {/* Chart + Top 5 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16 }}>

        {/* Line chart */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: 0 }}>Biểu đồ doanh thu</h3>
            <select
              value={chartRange}
              onChange={e => setChartRange(Number(e.target.value))}
              style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12, color: '#6b7280', background: '#fff', outline: 'none' }}
            >
              <option value={6}>6 tháng gần nhất</option>
              <option value={3}>3 tháng gần nhất</option>
            </select>
          </div>
          <div style={{ height: 220, minHeight: 220 }}>
            {displayChart.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', gap: 8 }}>
                <span style={{ fontSize: 32 }}>📊</span>
                <p style={{ fontSize: 13, margin: 0 }}>Chưa có dữ liệu doanh thu</p>
                <p style={{ fontSize: 11, margin: 0, color: '#d1d5db' }}>Dữ liệu sẽ hiển thị khi có giao dịch được xác nhận</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={displayChart} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                    tickFormatter={v => v >= 1e6 ? `${(v/1e6).toFixed(0)}M` : v} />
                  <Tooltip
                    contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, fontSize: 13, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    formatter={v => [formatCurrency(v), 'Doanh thu']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2.5} fill="#ede9fe" fillOpacity={0.5} dot={{ fill: '#7c3aed', r: 4 }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top 5 */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 16px' }}>Top 5 trường có doanh thu cao</h3>
          {topSchools.length === 0 ? (
            <p style={{ fontSize: 13, color: '#9ca3af', textAlign: 'center', marginTop: 40 }}>Chưa có dữ liệu</p>
          ) : topSchools.slice(0, 5).map((s, i) => (
            <TopRow key={i} rank={i + 1} name={s.name} revenue={s.revenue} />
          ))}
        </div>
      </div>

      {/* Activity + Donut */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16 }}>

        {/* Activity log */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 4px' }}>Hoạt động gần đây</h3>
          {mockActivity.map((a, i) => (
            <ActivityItem key={i} icon={a.icon} text={a.text} time={a.time} />
          ))}
        </div>

        {/* Donut */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 20px' }}>Tỷ lệ thanh toán toàn hệ thống</h3>
          <DonutChart paid={paidPercent} />
        </div>
      </div>
    </div>
  )
}

export default AdminSystemDashboard
