import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import useDashboardController from '../controllers/useDashboardController'
import { formatCurrency } from '../utils/format'

const MOCK_CHART = [
  { month: 'T1', revenue: 45000000 },
  { month: 'T2', revenue: 52000000 },
  { month: 'T3', revenue: 48000000 },
  { month: 'T4', revenue: 61000000 },
  { month: 'T5', revenue: 70000000 },
  { month: 'T6', revenue: 78000000 },
]

function StatBox({ label, value, sub, color = '#16a34a' }) {
  return (
    <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', flex: 1, border: '1px solid #f0f0f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
      <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 8px', fontWeight: 500 }}>{label}</p>
      <p style={{ fontSize: 26, fontWeight: 900, color, margin: '0 0 4px', lineHeight: 1.1 }}>{value}</p>
      <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>{sub}</p>
    </div>
  )
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '10px 14px', fontSize: 13, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      <p style={{ color: '#6b7280', margin: '0 0 4px', fontSize: 12 }}>{label}</p>
      <p style={{ color: '#16a34a', fontWeight: 700, margin: 0 }}>{formatCurrency(payload[0]?.value ?? 0)}</p>
    </div>
  )
}

function AdminSchoolDashboard() {
  const { data, loading } = useDashboardController()

  const chartData = (data?.monthlyRevenue ?? []).map(m => ({
    month: m.month, revenue: Number(m.revenue || 0),
  }))
  const displayChart = chartData.length > 0 ? chartData : MOCK_CHART

  const classSummary = data?.classSummary ?? []
  const paidRate = data?.monthRevenue && data?.totalDebt
    ? Math.round((data.monthRevenue / (data.monthRevenue + data.totalDebt)) * 100)
    : 76

  const donutData = [
    { name: 'Đã thu', value: paidRate, color: '#16a34a' },
    { name: 'Còn nợ', value: 100 - paidRate, color: '#e5e7eb' },
  ]

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <p style={{ color: '#6b7280', fontSize: 14 }}>Đang tải dữ liệu...</p>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Tổng quan trường</h1>
        <select style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, color: '#374151', background: '#fff', outline: 'none' }}>
          <option>Tháng này</option>
          <option>Tháng trước</option>
        </select>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 16 }}>
        <StatBox label="Tổng học sinh"    value={data?.totalStudents ?? 0}              sub="Đang học"          color="#16a34a" />
        <StatBox label="Tổng lớp"         value={data?.totalClasses ?? 0}               sub="Đang hoạt động"    color="#16a34a" />
        <StatBox label="Đã thu tháng này" value={formatCurrency(data?.monthRevenue ?? 0)} sub="Đã xác nhận"     color="#16a34a" />
        <StatBox label="Công nợ"          value={formatCurrency(data?.totalDebt ?? 0)}  sub="Chưa thanh toán"   color="#dc2626" />
      </div>

      {/* Chart + Donut */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>

        <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: 0 }}>Doanh thu theo tháng</h3>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>6 tháng gần nhất</span>
          </div>
          <div style={{ height: 220, minHeight: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayChart} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                  tickFormatter={v => v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` : v} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#16a34a" strokeWidth={2.5} fill="#dcfce7" fillOpacity={0.6} dot={{ fill: '#16a34a', r: 4 }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 16px' }}>Tỉ lệ thu phí</h3>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div style={{ position: 'relative', width: 140, height: 140 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} dataKey="value" innerRadius={44} outerRadius={65} startAngle={90} endAngle={-270} strokeWidth={2} stroke="#fff">
                    {donutData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: '#16a34a' }}>{paidRate}%</span>
                <span style={{ fontSize: 10, color: '#9ca3af' }}>Đã thu</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
              {donutData.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color }} />
                    <span style={{ fontSize: 13, color: '#374151' }}>{d.name}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Class summary table */}
      <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
        <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 16px' }}>Thống kê thu phí theo lớp</h3>
        {classSummary.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>Chưa có dữ liệu</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                {['Lớp', 'Học sinh', 'Đã thu', 'Công nợ'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {classSummary.map((c, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f9fafb' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: '#111827' }}>{c.className}</td>
                  <td style={{ padding: '12px 16px', color: '#374151' }}>{c.students}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#16a34a' }}>{formatCurrency(Number(c.revenue || 0))}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: Number(c.debt) > 0 ? '#dc2626' : '#16a34a' }}>{formatCurrency(Number(c.debt || 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default AdminSchoolDashboard
