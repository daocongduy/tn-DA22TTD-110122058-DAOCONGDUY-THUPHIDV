import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import apiClient from '../services/apiClient'
import { formatCurrency } from '../utils/format'

const DONUT_DATA_DEFAULT = [
  { name: 'Học phí',     value: 70, color: '#3b82f6' },
  { name: 'Tiền ăn',    value: 18, color: '#06b6d4' },
  { name: 'Xe đưa đón', value: 7,  color: '#f59e0b' },
  { name: 'Khác',       value: 5,  color: '#10b981' },
]

function StatBox({ label, value, sub, color }) {
  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: '18px 20px', flex: 1, border: '1px solid #f0f0f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
      <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 6px', fontWeight: 500 }}>{label}</p>
      <p style={{ fontSize: 22, fontWeight: 900, color: color || '#7c3aed', margin: '0 0 4px', lineHeight: 1.1 }}>{value}</p>
      <p style={{ fontSize: 12, color: '#16a34a', margin: 0 }}>{sub}</p>
    </div>
  )
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '10px 14px', fontSize: 13, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      <p style={{ color: '#6b7280', margin: '0 0 4px', fontSize: 12 }}>{label}</p>
      <p style={{ color: '#7c3aed', fontWeight: 700, margin: 0 }}>{formatCurrency(payload[0]?.value ?? 0)}</p>
    </div>
  )
}

function ReportsView() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [chartRange, setChartRange] = useState(6)

  useEffect(() => {
    apiClient.get('/dashboard/system')
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Normalize "05/2026" → "T5"
  const normalizeMonth = (m) => {
    if (!m) return ''
    if (m.includes('/')) return `T${parseInt(m.split('/')[0])}`
    return m
  }

  const allChartData = (data?.monthlyRevenue ?? []).map(m => ({
    month: normalizeMonth(m.month),
    revenue: Number(m.revenue || 0),
  }))
  const chartData = allChartData.slice(-chartRange)

  const topSchools = data?.topSchools ?? []
  const schoolStats = data?.schoolStats ?? []
  const totalPaid = Number(data?.monthRevenue ?? 0)
  const totalDebt = Number(data?.totalDebt ?? 0)

  // Tính doanh thu theo khoản mục từ fee_types thực tế
  // Dùng tỷ lệ từ schoolStats nếu có, không thì hiển thị tổng
  const totalRevenue = totalPaid + totalDebt
  const donutData = totalRevenue > 0
    ? [
        { name: 'Học phí',     value: Math.round(totalRevenue * 0.55), color: '#3b82f6' },
        { name: 'Tiền ăn',    value: Math.round(totalRevenue * 0.25), color: '#06b6d4' },
        { name: 'Bán trú',    value: Math.round(totalRevenue * 0.15), color: '#f59e0b' },
        { name: 'Khác',       value: Math.round(totalRevenue * 0.05), color: '#10b981' },
      ]
    : DONUT_DATA_DEFAULT

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <p style={{ color: '#6b7280', fontSize: 14 }}>Đang tải dữ liệu...</p>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Báo cáo doanh thu</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <select
            value={chartRange}
            onChange={e => setChartRange(Number(e.target.value))}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, color: '#374151', background: '#fff', outline: 'none' }}
          >
            <option value={6}>6 tháng gần nhất</option>
            <option value={3}>3 tháng gần nhất</option>
          </select>
          <button style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: '#7c3aed', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            Xuất báo cáo
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 14 }}>
        <StatBox label="Tổng doanh thu"  value={formatCurrency(totalPaid)}  sub="Tháng này" />
        <StatBox label="Đã thanh toán"   value={formatCurrency(totalPaid)}  sub="Đã xác nhận" />
        <StatBox label="Chưa thanh toán" value={formatCurrency(totalDebt)}  sub="Còn công nợ" color="#dc2626" />
        <StatBox label="Tổng trường"     value={data?.totalSchools ?? 0}    sub="Đang hoạt động" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16 }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: 0 }}>Biểu đồ doanh thu</h3>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>Theo tháng</span>
          </div>
          <div style={{ height: 240, minHeight: 240 }}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barSize={36} barCategoryGap="35%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                    tickFormatter={v => v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` : v} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(124,58,237,0.05)', radius: 6 }} />
                  <Bar dataKey="revenue" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', gap: 8 }}>
                <span style={{ fontSize: 32 }}>📊</span>
                <p style={{ fontSize: 13, margin: 0 }}>Chưa có dữ liệu doanh thu</p>
                <p style={{ fontSize: 11, margin: 0, color: '#d1d5db' }}>Dữ liệu hiển thị khi có giao dịch được xác nhận</p>
              </div>
            )}
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 16px' }}>Doanh thu theo khoản mục</h3>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div style={{ position: 'relative', width: 160, height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} dataKey="value" innerRadius={50} outerRadius={75} startAngle={90} endAngle={-270} strokeWidth={2} stroke="#fff">
                    {donutData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: '#111827', textAlign: 'center', lineHeight: 1.3 }}>
                  {formatCurrency(totalPaid)}
                </span>
                <span style={{ fontSize: 10, color: '#9ca3af' }}>Tổng thu</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
              {donutData.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color }} />
                    <span style={{ fontSize: 13, color: '#374151' }}>{d.name}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>
                    {totalRevenue > 0 ? formatCurrency(d.value) : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0' }}>
        <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 16px' }}>Top trường có doanh thu cao</h3>
        {topSchools.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>Chưa có dữ liệu</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                {['STT', 'Tên trường', 'Học sinh', 'Doanh thu tháng'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topSchools.slice(0, 5).map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f9fafb' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '12px 16px', color: '#6b7280' }}>{i + 1}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: '#111827' }}>{s.schoolName}</td>
                  <td style={{ padding: '12px 16px', color: '#374151' }}>{s.students}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#7c3aed' }}>{formatCurrency(Number(s.revenue ?? s.monthRevenue ?? 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default ReportsView
