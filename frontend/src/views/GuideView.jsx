import { useNavigate } from 'react-router-dom'
import PublicLayout from '../components/PublicLayout'

const STEPS = [
  { step: '01', icon: '🏫', title: 'Thiết lập trường & lớp', desc: 'Admin hệ thống tạo trường, phân quyền Admin trường. Admin trường tạo lớp học và thêm học sinh vào hệ thống.', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  { step: '02', icon: '💰', title: 'Cấu hình khoản thu', desc: 'Tạo các loại phí (học phí, tiền ăn, bán trú...), gán khoản thu hàng loạt cho học sinh theo tháng.', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
  { step: '03', icon: '✅', title: 'Thu phí & xác nhận', desc: 'Phụ huynh xem khoản phí và thanh toán qua QR/chuyển khoản. Nhân viên xác nhận và hệ thống tự cập nhật.', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
]

const FAQS = [
  { q: 'Hệ thống hỗ trợ bao nhiêu trường?', a: 'Không giới hạn. Admin hệ thống có thể thêm và quản lý nhiều trường mầm non cùng lúc.' },
  { q: 'Phụ huynh có thể thanh toán bằng cách nào?', a: 'Hỗ trợ chuyển khoản ngân hàng, tiền mặt và QR Code. Nhân viên xác nhận sau khi nhận được tiền.' },
  { q: 'Dữ liệu có được bảo mật không?', a: 'Có. Hệ thống dùng JWT authentication, mật khẩu bcrypt, phân quyền theo vai trò — mỗi người chỉ thấy dữ liệu của mình.' },
  { q: 'Có thể dùng trên điện thoại không?', a: 'Giao diện responsive, hoạt động tốt trên mọi thiết bị — máy tính, tablet và điện thoại.' },
]

function GuideView() {
  const navigate = useNavigate()

  return (
    <PublicLayout>
      <div style={{ background: '#fff', padding: '64px 32px', minHeight: 'calc(100vh - 68px)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span style={{ display: 'inline-block', background: '#faf5ff', color: '#7c3aed', fontSize: 12, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', padding: '6px 16px', borderRadius: 20, border: '1px solid #e9d5ff', marginBottom: 14 }}>
              Hướng dẫn
            </span>
            <h1 style={{ fontSize: 36, fontWeight: 900, color: '#1a1a1a', margin: '0 0 12px' }}>
              Bắt đầu chỉ trong 3 bước
            </h1>
            <p style={{ color: '#6b7280', fontSize: 15, maxWidth: 480, margin: '0 auto', lineHeight: 1.75 }}>
              Hệ thống đơn giản, dễ triển khai — không cần kỹ thuật phức tạp.
            </p>
          </div>

          {/* 3 steps */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, marginBottom: 64, position: 'relative' }}>
            {STEPS.map((s, i) => (
              <div key={s.step} style={{ background: s.bg, border: `1.5px solid ${s.border}`, borderRadius: 20, padding: '40px 28px 32px', position: 'relative', textAlign: 'center' }}>
                <div style={{ position: 'absolute', top: -18, left: '50%', transform: 'translateX(-50%)', width: 40, height: 40, borderRadius: '50%', background: s.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900, boxShadow: `0 4px 12px ${s.color}44` }}>
                  {s.step}
                </div>
                {i < 2 && (
                  <div style={{ position: 'absolute', right: -20, top: '50%', transform: 'translateY(-50%)', fontSize: 24, color: '#d1d5db', zIndex: 1 }}>→</div>
                )}
                <div style={{ fontSize: 44, marginBottom: 16 }}>{s.icon}</div>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: s.color, margin: '0 0 12px' }}>{s.title}</h3>
                <p style={{ fontSize: 13.5, color: '#6b7280', lineHeight: 1.7, margin: 0 }}>{s.desc}</p>
              </div>
            ))}
          </div>

          {/* FAQ */}
          <div style={{ maxWidth: 720, margin: '0 auto 48px' }}>
            <h2 style={{ fontSize: 24, fontWeight: 900, color: '#1a1a1a', textAlign: 'center', marginBottom: 28 }}>
              Câu hỏi thường gặp
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {FAQS.map((faq) => (
                <div key={faq.q} style={{ background: '#f9fafb', borderRadius: 14, padding: '20px 24px', border: '1px solid #e5e7eb' }}>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#1a1a1a', margin: '0 0 8px' }}>❓ {faq.q}</p>
                  <p style={{ fontSize: 13.5, color: '#6b7280', margin: 0, lineHeight: 1.65 }}>💡 {faq.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div style={{ textAlign: 'center' }}>
            <button onClick={() => navigate('/login')}
              style={{ background: 'linear-gradient(135deg, #43a047, #2e7d32)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 36px', fontSize: 15, fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 16px rgba(46,125,50,0.30)', transition: 'all 0.18s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              Bắt đầu ngay →
            </button>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}

export default GuideView
