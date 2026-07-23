import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/format'

const GREEN = '#2e7d32'

function DonutSVG({ data, size = 120 }) {
  const cx = size / 2, cy = size / 2, outerR = 50, innerR = 34
  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) return (
    <svg width={size} height={size}>
      <circle cx={cx} cy={cy} r={outerR} fill="#e8f5e9" />
      <circle cx={cx} cy={cy} r={innerR} fill="#fff" />
    </svg>
  )
  let startAngle = -Math.PI / 2
  const slices = data.map(d => {
    const angle = (d.value / total) * 2 * Math.PI
    const endAngle = startAngle + angle
    const x1 = cx + outerR * Math.cos(startAngle), y1 = cy + outerR * Math.sin(startAngle)
    const x2 = cx + outerR * Math.cos(endAngle),   y2 = cy + outerR * Math.sin(endAngle)
    const ix1 = cx + innerR * Math.cos(endAngle),  iy1 = cy + innerR * Math.sin(endAngle)
    const ix2 = cx + innerR * Math.cos(startAngle),iy2 = cy + innerR * Math.sin(startAngle)
    const large = angle > Math.PI ? 1 : 0
    const path = `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${large} 0 ${ix2} ${iy2} Z`
    startAngle = endAngle
    return { ...d, path }
  })
  return (
    <svg width={size} height={size}>
      {slices.map((s, i) => <path key={i} d={s.path} fill={s.color} stroke="#fff" strokeWidth={2} />)}
    </svg>
  )
}

export default function SchoolReportsView() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient.get('/dashboard/school')
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Normalize tháng
  const chartData = (data?.monthlyRevenue ?? []).map(m => {
    const month = m.month?.includes('/') ? `T${parseInt(m.month.split('/')[0])}` : m.month
    return { month, revenue: Number(m.revenue || 0) }
  })

  const classSummary = data?.classSummary ?? []
  const totalPaid = classSummary.reduce((s, c) => s + Number(c.revenue || 0), 0)
  const totalDebt = classSummary.reduce((s, c) => s + Number(c.debt || 0), 0)
  const totalAll = totalPaid + totalDebt
  const paidRate = totalAll > 0 ? Math.round(totalPaid / totalAll * 100) : 0

  const monthRevenue = data?.monthRevenue ?? 0
  const totalStudents = data?.totalStudents ?? 0
  const totalClasses = data?.totalClasses ?? 0

  function exportCSV() {
    const now = new Date()
    const dateStr = `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}`
    const fmt = v => new Intl.NumberFormat('vi-VN').format(v) + ' đ'

    const th = cols => cols.map(c => `<th style="background:#2e7d32;color:#fff;padding:8px 12px;border:1px solid #ccc;white-space:nowrap">${c}</th>`).join('')
    const td = cols => cols.map(c => `<td style="padding:7px 12px;border:1px solid #ddd">${c}</td>`).join('')

    const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="UTF-8">
<style>body{font-family:Arial;font-size:12px}table{border-collapse:collapse}h2{color:#2e7d32}</style>
</head><body>
<h2>BÁO CÁO THU PHÍ</h2>
<p>Ngày xuất: ${dateStr}</p>

<h3>TỔNG QUAN</h3>
<table>
  <tr>${th(['Học sinh','Lớp học','Tổng thu tháng','Đã thu','Còn nợ','Tỷ lệ thu'])}</tr>
  <tr>${td([totalStudents, totalClasses, fmt(monthRevenue), fmt(totalPaid), fmt(totalDebt), `${paidRate}%`])}</tr>
</table>

<h3>THỐNG KÊ THEO LỚP</h3>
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
  ${chartData.map(m => `<tr>${td([m.month, fmt(m.revenue)])}</tr>`).join('')}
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

  // Donut data — tỷ lệ % cố định theo loại phí
  const donutData = [
    { name: 'Học phí', value: 60, color: GREEN },
    { name: 'Tiền ăn', value: 25, color: '#66bb6a' },
    { name: 'Bán trú', value: 10, color: '#a5d6a7' },
    { name: 'Khác',    value: 5,  color: '#e8f5e9' },
  ]

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>7. BÁO CÁO THỐNG KÊ</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <select style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12, outline: 'none', background: '#fff', color: '#374151' }}>
            <option>Tháng này</option>
            <option>Tháng trước</option>
          </select>
          <button onClick={exportCSV} style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: GREEN, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            Xuất báo cáo
          </button>
        </div>
      </div>

      {/* Stats — dữ liệu thực */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { label: 'Học sinh',          value: totalStudents },
          { label: 'Lớp học',           value: totalClasses },
          { label: 'Tổng thu tháng',    value: formatCurrency(monthRevenue) },
          { label: 'Đã thu',            value: formatCurrency(totalPaid) },
          { label: 'Còn nợ',            value: formatCurrency(totalDebt) },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 10, padding: '14px 16px', flex: 1, border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>{s.label}</p>
            <p style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Chart + Donut */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 14 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>Báo cáo doanh thu</h3>
            <span style={{ fontSize: 11, color: '#9ca3af' }}>6 tháng gần nhất</span>
          </div>
          <div style={{ height: 180 }}>
            {chartData.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 13 }}>
                Chưa có dữ liệu doanh thu
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barSize={24}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                    tickFormatter={v => v >= 1e6 ? `${(v / 1e6).toFixed(0)}M` : v} />
                  <Tooltip formatter={v => [formatCurrency(v), 'Doanh thu']}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e8f5e9' }} />
                  <Bar dataKey="revenue" fill={GREEN} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0, alignSelf: 'flex-start' }}>Doanh thu theo khoản mục</h3>
          <div style={{ position: 'relative' }}>
            <DonutSVG data={donutData} size={120} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 11, fontWeight: 900, color: '#111827' }}>Tổng</span>
              <span style={{ fontSize: 9, color: '#9ca3af' }}>thu</span>
            </div>
          </div>
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 5 }}>
            {donutData.map(d => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                  <span style={{ fontSize: 11, color: '#374151' }}>{d.name}</span>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Class table */}
      <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 12px' }}>Thống kê theo lớp</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              {['Lớp', 'Học sinh', 'Tổng phải thu', 'Đã thu', 'Còn nợ', 'Tỷ lệ'].map(h => (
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
                  onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{c.className}</td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>{c.students}</td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>{formatCurrency(total)}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: GREEN }}>{formatCurrency(Number(c.revenue || 0))}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: Number(c.debt) > 0 ? '#dc2626' : GREEN }}>{formatCurrency(Number(c.debt || 0))}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: '#e5e7eb', borderRadius: 3 }}>
                        <div style={{ height: '100%', width: `${rate}%`, background: GREEN, borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, minWidth: 32 }}>{rate}%</span>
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
