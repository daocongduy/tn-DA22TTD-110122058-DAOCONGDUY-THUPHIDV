import React from 'react'
import PublicLayout from '../components/PublicLayout'

const BOT_AVATAR = '🌿'
const USER_AVATAR = '👤'

const AUTO_REPLIES = [
  'Xin chào! Cảm ơn bạn đã liên hệ với Kinder Care. Chúng tôi sẽ phản hồi sớm nhất có thể! 😊',
  'Chúng tôi đã nhận được tin nhắn của bạn. Đội ngũ hỗ trợ sẽ liên hệ lại trong vòng 24 giờ.',
  'Cảm ơn bạn! Nếu cần hỗ trợ khẩn cấp, vui lòng gọi hotline: 0901 234 567.',
]

const QUICK_QUESTIONS = [
  '💰 Hệ thống hỗ trợ những phương thức thanh toán nào?',
  '🏫 Làm thế nào để thêm trường mới vào hệ thống?',
  '👨‍👩‍👧 Phụ huynh đăng ký tài khoản như thế nào?',
  '📊 Có thể xuất báo cáo ra Excel không?',
]

const QUICK_ANSWERS = {
  '💰 Hệ thống hỗ trợ những phương thức thanh toán nào?': 'Hệ thống hỗ trợ 3 phương thức: Chuyển khoản ngân hàng, Tiền mặt và QR Code. Nhân viên sẽ xác nhận sau khi nhận được thanh toán. 💳',
  '🏫 Làm thế nào để thêm trường mới vào hệ thống?': 'Admin hệ thống đăng nhập → vào mục "Quản lý trường" → nhấn "Thêm trường" → điền thông tin và lưu. Rất đơn giản! 🏫',
  '👨‍👩‍👧 Phụ huynh đăng ký tài khoản như thế nào?': 'Admin trường tạo tài khoản cho phụ huynh khi thêm học sinh. Phụ huynh nhận email với thông tin đăng nhập và đổi mật khẩu lần đầu. 📧',
  '📊 Có thể xuất báo cáo ra Excel không?': 'Tính năng xuất Excel đang được phát triển và sẽ có trong phiên bản tiếp theo. Hiện tại bạn có thể xem báo cáo trực tiếp trên dashboard. 📈',
}

function ContactView() {
  const [messages, setMessages] = React.useState([
    {
      id: 1, from: 'bot',
      text: 'Xin chào! 👋 Tôi là trợ lý hỗ trợ của Kinder Care. Bạn cần giúp gì hôm nay?',
      time: new Date(),
    },
  ])
  const [input, setInput] = React.useState('')
  const [typing, setTyping] = React.useState(false)
  const bottomRef = React.useRef(null)
  const replyIndex = React.useRef(0)

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  function sendMessage(text) {
    const msg = text || input.trim()
    if (!msg) return
    setInput('')

    const userMsg = { id: Date.now(), from: 'user', text: msg, time: new Date() }
    setMessages(prev => [...prev, userMsg])

    // Bot typing
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      const reply = QUICK_ANSWERS[msg] || AUTO_REPLIES[replyIndex.current % AUTO_REPLIES.length]
      replyIndex.current++
      setMessages(prev => [...prev, { id: Date.now() + 1, from: 'bot', text: reply, time: new Date() }])
    }, 1200)
  }

  function formatTime(date) {
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <PublicLayout>
      <div style={{ background: '#f0fdf4', minHeight: 'calc(100vh - 68px)', padding: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span style={{ display: 'inline-block', background: '#fff', color: '#16a34a', fontSize: 12, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', padding: '6px 16px', borderRadius: 20, border: '1px solid #bbf7d0', marginBottom: 12 }}>
            Liên hệ
          </span>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: '#1a1a1a', margin: '0 0 6px' }}>Hỗ trợ trực tuyến</h1>
          <p style={{ color: '#6b7280', fontSize: 14, margin: 0 }}>Đội ngũ hỗ trợ luôn sẵn sàng giải đáp thắc mắc của bạn</p>
        </div>

        {/* Chat window */}
        <div style={{ width: '100%', maxWidth: 680, background: '#fff', borderRadius: 20, boxShadow: '0 8px 32px rgba(0,0,0,0.10)', border: '1px solid #e8f5e9', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

          {/* Chat header */}
          <div style={{ background: 'linear-gradient(135deg, #43a047, #2e7d32)', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
              {BOT_AVATAR}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: '#fff' }}>Kinder Care Support</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#86efac' }} />
                <span style={{ fontSize: 12, color: '#bbf7d0' }}>Đang hoạt động</span>
              </div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              {['📞', '📧'].map(icon => (
                <div key={icon} style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, cursor: 'pointer' }}>
                  {icon}
                </div>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 12, minHeight: 380, maxHeight: 420, background: '#fafafa' }}>
            {messages.map(msg => (
              <div key={msg.id} style={{ display: 'flex', flexDirection: msg.from === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8 }}>
                {/* Avatar */}
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: msg.from === 'bot' ? '#dcfce7' : '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                  {msg.from === 'bot' ? BOT_AVATAR : USER_AVATAR}
                </div>
                {/* Bubble */}
                <div style={{ maxWidth: '72%' }}>
                  <div style={{
                    background: msg.from === 'user' ? 'linear-gradient(135deg, #43a047, #2e7d32)' : '#fff',
                    color: msg.from === 'user' ? '#fff' : '#1a1a1a',
                    borderRadius: msg.from === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    padding: '10px 14px',
                    fontSize: 14,
                    lineHeight: 1.6,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    border: msg.from === 'bot' ? '1px solid #e8f5e9' : 'none',
                  }}>
                    {msg.text}
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4, textAlign: msg.from === 'user' ? 'right' : 'left' }}>
                    {formatTime(msg.time)}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {typing && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                  {BOT_AVATAR}
                </div>
                <div style={{ background: '#fff', border: '1px solid #e8f5e9', borderRadius: '18px 18px 18px 4px', padding: '12px 16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#4caf50', animation: `bounce 1.2s ${i * 0.2}s infinite` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick questions */}
          <div style={{ padding: '10px 16px', borderTop: '1px solid #f0fdf4', background: '#fff', display: 'flex', gap: 8, overflowX: 'auto' }}>
            {QUICK_QUESTIONS.map(q => (
              <button key={q} onClick={() => sendMessage(q)}
                style={{ flexShrink: 0, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 20, padding: '6px 12px', fontSize: 12, color: '#16a34a', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#dcfce7' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#f0fdf4' }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: '12px 16px', borderTop: '1px solid #e8f5e9', background: '#fff', display: 'flex', gap: 10, alignItems: 'center' }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Nhập tin nhắn..."
              style={{ flex: 1, padding: '10px 16px', borderRadius: 24, border: '1.5px solid #e5e7eb', fontSize: 14, outline: 'none', background: '#fafafa', transition: 'all 0.18s' }}
              onFocus={e => { e.target.style.borderColor = '#4caf50'; e.target.style.background = '#f0fdf4' }}
              onBlur={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.background = '#fafafa' }}
            />
            <button onClick={() => sendMessage()}
              style={{ width: 44, height: 44, borderRadius: '50%', background: input.trim() ? 'linear-gradient(135deg, #43a047, #2e7d32)' : '#e5e7eb', border: 'none', cursor: input.trim() ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, transition: 'all 0.18s', boxShadow: input.trim() ? '0 4px 12px rgba(46,125,50,0.30)' : 'none' }}
            >
              ➤
            </button>
          </div>
        </div>

        {/* Contact info below */}
        <div style={{ display: 'flex', gap: 20, marginTop: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { icon: '📧', label: 'support@kindercare.vn' },
            { icon: '📞', label: '0901 234 567' },
            { icon: '🕐', label: 'T2–T7, 8:00–17:00' },
          ].map(c => (
            <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 12, padding: '10px 16px', border: '1px solid #e8f5e9', fontSize: 13, color: '#374151', fontWeight: 500 }}>
              <span>{c.icon}</span> {c.label}
            </div>
          ))}
        </div>

        <style>{`
          @keyframes bounce {
            0%, 60%, 100% { transform: translateY(0); }
            30% { transform: translateY(-6px); }
          }
        `}</style>
      </div>
    </PublicLayout>
  )
}

export default ContactView
