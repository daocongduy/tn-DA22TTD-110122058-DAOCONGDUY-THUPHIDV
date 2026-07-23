import { useNavigate } from 'react-router-dom'
import PublicLayout from '../components/PublicLayout'

function AboutView() {
  const navigate = useNavigate()

  const benefits = [
    { icon: '🏫', title: 'Quản lý đa trường', desc: 'Một hệ thống quản lý nhiều trường mầm non cùng lúc. Admin hệ thống có thể theo dõi toàn bộ hoạt động từ một nơi.', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
    { icon: '💰', title: 'Thu phí minh bạch', desc: 'Tự động tạo khoản thu hàng tháng, theo dõi công nợ và gửi nhắc nhở thanh toán đến phụ huynh một cách tự động.', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
    { icon: '📱', title: 'Phụ huynh dễ dùng', desc: 'Phụ huynh xem học phí, lịch sử thanh toán, điểm danh và nhận thông báo từ trường mọi lúc mọi nơi.', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
    { icon: '📊', title: 'Báo cáo chi tiết', desc: 'Dashboard trực quan với biểu đồ doanh thu, thống kê công nợ theo lớp, theo tháng giúp ban giám hiệu ra quyết định nhanh.', color: '#7c3aed', bg: '#faf5ff', border: '#e9d5ff' },
    { icon: '🔐', title: 'Bảo mật & phân quyền', desc: 'Hệ thống phân quyền 4 cấp: Admin hệ thống, Admin trường, Nhân viên và Phụ huynh — mỗi vai trò chỉ thấy đúng dữ liệu của mình.', color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
    { icon: '⚡', title: 'Triển khai nhanh', desc: 'Cài đặt đơn giản, giao diện thân thiện. Nhân viên có thể sử dụng thành thạo chỉ sau vài giờ làm quen.', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  ]

  return (
    <PublicLayout>
      <div style={{ background: '#fff', padding: '64px 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <span style={{ display: 'inline-block', background: '#f0fdf4', color: '#16a34a', fontSize: 12, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', padding: '6px 16px', borderRadius: 20, border: '1px solid #bbf7d0', marginBottom: 14 }}>
              Giới thiệu
            </span>
            <h1 style={{ fontSize: 36, fontWeight: 900, color: '#1a1a1a', margin: '0 0 12px' }}>
              Tại sao chọn Kinder Care?
            </h1>
            <p style={{ color: '#6b7280', fontSize: 15, maxWidth: 520, margin: '0 auto', lineHeight: 1.75 }}>
              Nền tảng quản lý thu phí mầm non hiện đại, giúp nhà trường vận hành hiệu quả và phụ huynh luôn nắm rõ thông tin con em.
            </p>
          </div>

          {/* 6 benefit cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 56 }}>
            {benefits.map((item) => (
              <div key={item.title}
                style={{ background: item.bg, border: `1.5px solid ${item.border}`, borderRadius: 18, padding: '28px 24px', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
              >
                <div style={{ width: 52, height: 52, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, marginBottom: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
                  {item.icon}
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: item.color, margin: '0 0 10px' }}>{item.title}</h3>
                <p style={{ fontSize: 13.5, color: '#6b7280', lineHeight: 1.7, margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div style={{ background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)', borderRadius: 20, padding: '36px 48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, boxShadow: '0 8px 32px rgba(46,125,50,0.25)' }}>
            <div>
              <h3 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: '0 0 8px' }}>Sẵn sàng bắt đầu? 🚀</h3>
              <p style={{ fontSize: 14, color: '#a5d6a7', margin: 0, lineHeight: 1.6 }}>Đăng nhập ngay để trải nghiệm hệ thống quản lý thu phí mầm non hiện đại nhất.</p>
            </div>
            <button onClick={() => navigate('/login')}
              style={{ flexShrink: 0, background: '#fff', color: '#2e7d32', border: 'none', borderRadius: 12, padding: '13px 28px', fontSize: 14, fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 14px rgba(0,0,0,0.15)', transition: 'all 0.18s', whiteSpace: 'nowrap' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              Đăng nhập ngay →
            </button>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}

export default AboutView
