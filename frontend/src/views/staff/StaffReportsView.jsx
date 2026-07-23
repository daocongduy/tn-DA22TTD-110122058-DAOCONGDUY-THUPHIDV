import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/format'

const ORANGE = '#e65100'

// Donut SVG
function DonutChart({ paidRate = 86.4, size = 120 }) {
  const cx = size / 2, cy = size / 2, outerR = 50, innerR = 34
  const angle = (paidRate / 100) * 2 * Math.PI
  const startA = -Math.PI / 2, endA = startA + angle
  const x1 = cx + outerR * Math.cos(startA), y1 = cy + outerR * Math.sin(startA)
  const x2 = cx + outerR * Math.cos(endA),   y2 = cy + outerR * Math.sin(endA)
  const ix1 = cx + innerR * Math.cos(endA),  iy1 = cy + innerR * Math.sin(endA)
  const ix2 = cx + innerR * Math.cos(startA),iy2 = cy + innerR * Math.sin(startA)
  const large = angle > Math.PI ? 1 : 0
  const paid = `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${large} 0 ${ix2} ${iy2} Z`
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
        <span style={{ fontSize: 14, fontWeight: 900, color: ORANGE }}>{paidRate}%</span>
        <span style={{ fontSize: 9, color: '#9ca3af' }}>Đã thu</span>
      </div>
    </div>
  )
}

const MOCK_CHART = [
  { month: 'T1', revenue: 40000000 }, { month: 'T2', revenue: 55000000 },
  { month: 'T3', revenue: 48000000 }, { month: 'T4', revenue: 70000000 },
  { month: 'T5', revenue: 65000000 }, { month: 'T6', revenue: 85000000 },
]

export default function StaffReportsView() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient.get('/dashboard/school')
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const chartData = (data?.monthlyRevenue ?? []).map(m => {
    const month = m.month?.includes('/') ? `T${parseInt(m.month.split('/')[0])}` : m.month
    return { month, revenue: Number(m.revenue || 0) }
  })
  const displayChart = chartData.length > 0 ? chartData : MOCK_CHART

  const monthRevenue = data?.monthRevenue ?? 85200000
  const totalDebt = data?.totalDebt ?? 13430000
  const paidRate = (monthRevenue + totalDebt) > 0 ? Math.round(monthRevenue / (monthRevenue + totalDebt) * 100 * 10) / 10 : 86.4
  const classSummary = data?.classSummary ?? []

  function exportReport() {
    const now = new Date()
    const dateStr = `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}`
    const fmt = v => new Intl.NumberFormat('vi-VN').format(v) + ' đ'
    const th = cols => cols.map(c => `<th style="background:#e65100;color:#fff;padding:8px 12px;border:1px solid #ccc;white-space:nowrap">${c}</th>`).join('')
    const td = cols => cols.map(c => `<td style="padding:7px 12px;border:1px solid #ddd">${c}</td>`).join('')

    const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="UTF-8"><style>body{font-family:Arial;font-size:12px}table{border-collapse:collapse}h2,h3{color:#e65100}</style></head>
<body>
<h2>BÁO CÁO THU PHÍ</h2>
<p>Ngày xuất: ${dateStr}</p>
<h3>TỔNG QUAN</h3>
<table>
  <tr>${th(['Tổng thu tháng','Còn phải thu','Tổng học sinh','Tỷ lệ thu'])}</tr>
  <tr>${td([fmt(monthRevenue), fmt(totalDebt), data?.totalStudents ?? 0, `${paidRate}%`])}</tr>
</table>
<h3>CHI TIẾT THEO LỚP</h3>
<table>
  <tr>${th(['Lớp','Học sinh','Tổng phải thu','Đã thu','Còn nợ','Tỷ lệ'])}</tr>
  ${classSummary.map(c => {
    const total = Number(c.revenue || 0) + Number(c.debt || 0)
    const rate = total > 0 ? Math.round(Number(c.revenue || 0) / total * 100) : 0
    return `<tr>${td([c.className, c.students, fmt(total), fmt(Number(c.revenue||0)), fmt(Number(c.debt||0)), `${rate}%`])}</tr>`
  }).join('')}
</table>
<h3>DOANH THU THEO THÁNG</h3>
<table>
  <tr>${th(['Tháng','Doanh thu'])}</tr>
  ${displayChart.map(m => `<tr>${td([m.month, fmt(m.revenue)])}</tr>`).join('')}
</table>
</body></html>`

    const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bao-cao-thu-phi-${dateStr}.xls`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>7. BÁO CÁO</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <select style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12, color: '#374151', background: '#fff', outline: 'none' }}>
            <option>Tháng 5/2024</option>
          </select>
          <button onClick={exportReport} style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: ORANGE, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            Xuất báo cáo
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { label: 'Tổng thu tháng', value: formatCurrency(monthRevenue), orange: true },
          { label: 'Còn phải thu', value: formatCurrency(totalDebt) },
          { label: 'Tổng học sinh', value: data?.totalStudents ?? 128 },
          { label: 'Tỷ lệ thu', value: `${paidRate}%` },
        ].map(s => (
          <div key={s.label} style={{ background: s.orange ? ORANGE : '#fff', borderRadius: 10, padding: '14px 18px', flex: 1, border: s.orange ? 'none' : '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <p style={{ fontSize: 18, fontWeight: 900, color: s.orange ? '#fff' : ORANGE, margin: '0 0 4px' }}>{s.value}</p>
            <p style={{ fontSize: 11, color: s.orange ? 'rgba(255,255,255,0.85)' : '#6b7280', margin: 0 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Chart + Donut */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 14 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 12px' }}>Biểu đồ thu phí theo tháng</h3>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={displayChart} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                  tickFormatter={v => v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` : v} />
                <Tooltip formatter={v => [formatCurrency(v), 'Doanh thu']}
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #ffe0b2' }} />
                <Bar dataKey="revenue" fill={ORANGE} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0, alignSelf: 'flex-start' }}>Tỷ lệ thu trong tháng</h3>
          <DonutChart paidRate={paidRate} size={120} />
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

      {/* Class table */}
      <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 12px' }}>Chi tiết theo lớp</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#fff8f0', borderBottom: '1px solid #ffe0b2' }}>
              {['Lớp', 'HS', 'Tổng phải thu', 'Đã thu', 'Còn nợ', 'Tỷ lệ'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {classSummary.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: 24, textAlign: 'center', color: '#9ca3af' }}>Chưa có dữ liệu</td></tr>
            ) : classSummary.map((c, i) => {
              const total = Number(c.revenue || 0) + Number(c.debt || 0)
              const rate = total > 0 ? Math.round(Number(c.revenue || 0) / total * 100) : 0
              return (
                <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fff8f0'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{c.className}</td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>{c.students}</td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>{formatCurrency(total)}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: ORANGE }}>{formatCurrency(Number(c.revenue || 0))}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: Number(c.debt) > 0 ? '#dc2626' : ORANGE }}>{formatCurrency(Number(c.debt || 0))}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: '#ffe0b2', borderRadius: 3 }}>
                        <div style={{ height: '100%', width: `${rate}%`, background: ORANGE, borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: ORANGE, minWidth: 32 }}>{rate}%</span>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
