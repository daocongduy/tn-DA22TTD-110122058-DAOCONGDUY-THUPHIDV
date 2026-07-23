import useDashboardController from '../controllers/useDashboardController'
import { formatCurrency } from '../utils/format'

function StatBox({ label, value, sub, color = '#ea580c' }) {
  return (
    <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', flex: 1, border: '1px solid #f0f0f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
      <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 8px', fontWeight: 500 }}>{label}</p>
      <p style={{ fontSize: 26, fontWeight: 900, color, margin: '0 0 4px', lineHeight: 1.1 }}>{value}</p>
      <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>{sub}</p>
    </div>
  )
}

function StaffDashboard() {
  const { data, loading } = useDashboardController()
  const classSummary = data?.classSummary ?? []

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <p style={{ color: '#6b7280', fontSize: 14 }}>Đang tải dữ liệu...</p>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Dashboard Nhân viên</h1>

      <div style={{ display: 'flex', gap: 16 }}>
        <StatBox label="Tổng học sinh"    value={data?.totalStudents ?? 0}              sub="Đang học"          color="#ea580c" />
        <StatBox label="Tổng lớp"         value={data?.totalClasses ?? 0}               sub="Hoạt động"         color="#ea580c" />
        <StatBox label="Đã thu tháng này" value={formatCurrency(data?.monthRevenue ?? 0)} sub="Đã xác nhận"     color="#ea580c" />
        <StatBox label="Công nợ"          value={formatCurrency(data?.totalDebt ?? 0)}  sub="Chưa thanh toán"   color="#dc2626" />
      </div>

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {[
          { icon: '💳', label: 'Xác nhận thanh toán', desc: 'Xem và xác nhận các giao dịch chờ xử lý', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa', link: '/staff/payments' },
          { icon: '📋', label: 'Gán khoản thu',        desc: 'Gán khoản thu hàng tháng cho học sinh',   color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', link: '/staff/fees' },
          { icon: '🔔', label: 'Công nợ',              desc: 'Xem danh sách và nhắc nhở phụ huynh',     color: '#dc2626', bg: '#fef2f2', border: '#fecaca', link: '/staff/debt' },
        ].map(item => (
          <a key={item.label} href={item.link} style={{ textDecoration: 'none' }}>
            <div style={{ background: item.bg, border: `1.5px solid ${item.border}`, borderRadius: 14, padding: '20px', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.08)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
            >
              <div style={{ fontSize: 28, marginBottom: 10 }}>{item.icon}</div>
              <p style={{ fontSize: 14, fontWeight: 800, color: item.color, margin: '0 0 6px' }}>{item.label}</p>
              <p style={{ fontSize: 12.5, color: '#6b7280', margin: 0, lineHeight: 1.5 }}>{item.desc}</p>
            </div>
          </a>
        ))}
      </div>

      {/* Class table */}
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

export default StaffDashboard
