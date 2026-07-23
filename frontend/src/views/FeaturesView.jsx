import { useNavigate } from 'react-router-dom'
import PublicLayout from '../components/PublicLayout'

const FEATURES = [
  { icon: '👨‍👩‍👧', title: 'Quản lý học sinh', desc: 'Hồ sơ học sinh đầy đủ, phân lớp, liên kết phụ huynh, theo dõi trạng thái học tập.', tag: 'Admin trường' },
  { icon: '💳', title: 'Thanh toán đa kênh', desc: 'Hỗ trợ chuyển khoản, tiền mặt, QR Code. Xác nhận thanh toán nhanh chóng.', tag: 'Nhân viên' },
  { icon: '📋', title: 'Gán khoản thu hàng loạt', desc: 'Tạo khoản thu cho toàn bộ học sinh trong trường chỉ với vài click.', tag: 'Admin trường' },
  { icon: '🔔', title: 'Nhắc nhở tự động', desc: 'Gửi thông báo nhắc nhở đến phụ huynh có công nợ, hàng loạt hoặc từng người.', tag: 'Nhân viên' },
  { icon: '📅', title: 'Điểm danh học sinh', desc: 'Ghi nhận điểm danh hàng ngày, phụ huynh xem lịch sử điểm danh của con.', tag: 'Giáo viên' },
  { icon: '📈', title: 'Báo cáo & thống kê', desc: 'Biểu đồ doanh thu theo tháng, thống kê công nợ theo lớp, top trường doanh thu cao.', tag: 'Admin hệ thống' },
  { icon: '🏫', title: 'Quản lý lớp học', desc: 'Tạo lớp, phân công giáo viên chủ nhiệm, theo dõi sĩ số và trạng thái từng lớp.', tag: 'Admin trường' },
  { icon: '👥', title: 'Quản lý nhân viên', desc: 'Thêm, sửa, khoá tài khoản nhân viên và admin trường. Phân quyền linh hoạt.', tag: 'Admin trường' },
]

function FeaturesView() {
  const navigate = useNavigate()

  return (
    <PublicLayout>
      <div style={{ background: '#f8fffe', padding: '64px 32px', minHeight: 'calc(100vh - 68px)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ display: 'inline-block', background: '#ecfeff', color: '#0891b2', fontSize: 12, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', padding: '6px 16px', borderRadius: 20, border: '1px solid #a5f3fc', marginBottom: 14 }}>
              Tính năng
            </span>
            <h1 style={{ fontSize: 36, fontWeight: 900, color: '#1a1a1a', margin: '0 0 12px' }}>
              Đầy đủ tính năng cho mọi nhu cầu
            </h1>
            <p style={{ color: '#6b7280', fontSize: 15, maxWidth: 500, margin: '0 auto', lineHeight: 1.75 }}>
              Từ quản lý học sinh đến xử lý thanh toán — tất cả trong một nền tảng duy nhất.
            </p>
          </div>

          {/* Feature grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20, marginBottom: 48 }}>
            {FEATURES.map((f) => (
              <div key={f.title}
                style={{ background: '#fff', borderRadius: 16, padding: '24px', border: '1.5px solid #e5e7eb', display: 'flex', gap: 18, transition: 'all 0.2s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#4caf50'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(76,175,80,0.10)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none' }}
              >
                <div style={{ width: 52, height: 52, borderRadius: 14, flexShrink: 0, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>
                  {f.icon}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: '#1a1a1a', margin: 0 }}>{f.title}</h3>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#16a34a', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 20, padding: '2px 8px' }}>{f.tag}</span>
                  </div>
                  <p style={{ fontSize: 13.5, color: '#6b7280', margin: 0, lineHeight: 1.65 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div style={{ textAlign: 'center' }}>
            <button onClick={() => navigate('/login')}
              style={{ background: 'linear-gradient(135deg, #43a047, #2e7d32)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 36px', fontSize: 15, fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 16px rgba(46,125,50,0.30)', transition: 'all 0.18s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              Dùng thử miễn phí →
            </button>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}

export default FeaturesView
