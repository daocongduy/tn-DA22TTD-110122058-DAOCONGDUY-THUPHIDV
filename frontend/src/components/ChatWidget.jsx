import { useState, useRef, useEffect } from 'react'

const GREEN = '#2e7d32'

const FAQS = [
  { q: '📅 Hạn đóng học phí?',         a: 'Học phí được đóng trước ngày 15 hàng tháng. Nếu quá hạn có thể phát sinh phí trễ hạn 5%.' },
  { q: '💳 Đóng phí bằng cách nào?',    a: 'Phụ huynh đăng nhập vào hệ thống → Thanh toán → chọn khoản phí → gửi thanh toán. Hỗ trợ chuyển khoản, QR code.' },
  { q: '🔔 Tôi chưa nhận được thông báo?', a: 'Vui lòng kiểm tra mục Thông báo trong hệ thống. Nếu vẫn không thấy, liên hệ nhà trường để kiểm tra thông tin tài khoản.' },
  { q: '👶 Xem thông tin con?',          a: 'Đăng nhập → Thông tin con để xem lớp học, điểm danh, kết quả học tập của bé.' },
  { q: '🔑 Quên mật khẩu?',             a: 'Liên hệ nhà trường hoặc admin hệ thống để được cấp lại mật khẩu mới.' },
  { q: '📞 Liên hệ hỗ trợ?',            a: 'Email: support@kinder.com | Hotline: 0123 456 789 | Giờ làm việc: 7:30 – 17:00, Thứ 2 – Thứ 6.' },
]

const WELCOME = { from: 'bot', text: 'Xin chào! Tôi là trợ lý KINDER 🌿\nBạn cần hỗ trợ gì hôm nay?' }

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  function sendFaq(faq) {
    const userMsg = { from: 'user', text: faq.q }
    const botMsg  = { from: 'bot',  text: faq.a }
    setMessages(prev => [...prev, userMsg, botMsg])
  }

  function sendInput() {
    const text = input.trim()
    if (!text) return
    setInput('')

    // Tìm FAQ gần nhất
    const lower = text.toLowerCase()
    const match = FAQS.find(f =>
      f.q.toLowerCase().includes(lower) ||
      lower.includes('phí') && f.q.includes('phí') ||
      lower.includes('mật khẩu') && f.q.includes('khẩu') ||
      lower.includes('liên hệ') && f.q.includes('hỗ trợ') ||
      lower.includes('thông báo') && f.q.includes('thông báo') ||
      lower.includes('con') && f.q.includes('con')
    )

    const botReply = match
      ? match.a
      : 'Xin lỗi, tôi chưa có câu trả lời cho câu hỏi này. Vui lòng liên hệ nhà trường qua email support@kinder.com hoặc hotline 0123 456 789.'

    setMessages(prev => [
      ...prev,
      { from: 'user', text },
      { from: 'bot',  text: botReply },
    ])
  }

  return (
    <>
      {/* Bubble button */}
      <button
        onClick={() => setOpen(o => !o)}
        title="Hỗ trợ trực tuyến"
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 999,
          width: 52, height: 52, borderRadius: '50%',
          background: `linear-gradient(135deg, ${GREEN}, #43a047)`,
          border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, boxShadow: '0 4px 16px rgba(46,125,50,0.4)',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        {open ? '✕' : '💬'}
      </button>

      {/* Chat window */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 88, right: 24, zIndex: 998,
          width: 340, background: '#fff', borderRadius: 16,
          boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden', fontFamily: "'Inter', sans-serif",
          border: '1px solid #e8f5e9',
        }}>
          {/* Header */}
          <div style={{ background: `linear-gradient(135deg, ${GREEN}, #43a047)`, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
              🌿
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#fff', margin: 0 }}>Trợ lý KINDER</p>
              <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.8)', margin: 0 }}>● Trực tuyến</p>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 320, minHeight: 200 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.from === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '80%', padding: '9px 13px', borderRadius: m.from === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  background: m.from === 'user' ? GREEN : '#f0fdf4',
                  color: m.from === 'user' ? '#fff' : '#1a1a1a',
                  fontSize: 12.5, lineHeight: 1.55,
                  border: m.from === 'bot' ? '1px solid #dcfce7' : 'none',
                  whiteSpace: 'pre-line',
                }}>
                  {m.text}
                </div>
              </div>
            ))}

            {/* FAQ suggestions — chỉ hiển thị khi chỉ có tin chào */}
            {messages.length === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>Câu hỏi thường gặp:</p>
                {FAQS.map((f, i) => (
                  <button key={i} onClick={() => sendFaq(f)}
                    style={{ textAlign: 'left', padding: '7px 11px', borderRadius: 8, border: '1px solid #bbf7d0', background: '#f0fdf4', cursor: 'pointer', fontSize: 12, color: '#1a5e20', fontWeight: 500, transition: 'all 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#dcfce7'}
                    onMouseLeave={e => e.currentTarget.style.background = '#f0fdf4'}
                  >
                    {f.q}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '10px 12px', borderTop: '1px solid #f0f0f0', display: 'flex', gap: 8 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendInput()}
              placeholder="Nhập câu hỏi..."
              style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 12.5, outline: 'none', color: '#111' }}
              onFocus={e => e.target.style.borderColor = GREEN}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            />
            <button onClick={sendInput}
              style={{ width: 34, height: 34, borderRadius: 8, border: 'none', background: GREEN, color: '#fff', cursor: 'pointer', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  )
}
