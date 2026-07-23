import { useState, useEffect, useRef, useCallback } from 'react'
import { Send } from 'lucide-react'
import { useAuth } from '../../controllers/AuthProvider'
import apiClient from '../../services/apiClient'

const BLUE = '#1565c0'

const ROLE_LABEL = { admin_school: 'Quản lý trường', staff: 'Nhân viên', parent: 'Phụ huynh' }

function formatTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const isToday = d.toDateString() === now.toDateString()
  if (isToday) return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1)
  if (d.toDateString() === yesterday.toDateString()) return 'Hôm qua'
  return `${d.getDate()}/${d.getMonth() + 1}`
}

function Avatar({ name, size = 40, fontSize = 15 }) {
  const initials = name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || '??'
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#dbeafe', border: `2px solid #bfdbfe`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize, fontWeight: 700, color: BLUE, flexShrink: 0 }}>
      {initials}
    </div>
  )
}

export default function ParentContactView() {
  const { user } = useAuth()
  const [contacts, setContacts] = useState([])
  const [active, setActive] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loadingContacts, setLoadingContacts] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [sending, setSending] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [search, setSearch] = useState('')
  const bottomRef = useRef(null)
  const pollRef = useRef(null)

  const myInitials = user?.name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'PH'

  // Load danh sách contacts
  function fetchContacts() {
    apiClient.get('/messages/contacts')
      .then(res => setContacts(res.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingContacts(false))
  }

  useEffect(() => {
    fetchContacts()
  }, [])

  // Load messages khi chọn contact
  const fetchMessages = useCallback((contactId, p = 1, append = false) => {
    if (!contactId) return
    if (!append) setLoadingMsgs(true)
    apiClient.get(`/messages?with=${contactId}&page=${p}`)
      .then(res => {
        const data = res.data
        setMessages(prev => append ? [...(data.messages ?? []), ...prev] : (data.messages ?? []))
        setHasMore(data.hasMore ?? false)
        setPage(p)
        // Cập nhật unread về 0 cho contact này
        setContacts(prev => prev.map(c => c.id == contactId ? { ...c, unread: 0 } : c))
      })
      .catch(() => {})
      .finally(() => setLoadingMsgs(false))
  }, [])

  useEffect(() => {
    if (!active) return
    fetchMessages(active.id, 1, false)

    // Polling mỗi 4s
    pollRef.current = setInterval(() => {
      fetchMessages(active.id, 1, false)
      fetchContacts()
    }, 4000)

    return () => clearInterval(pollRef.current)
  }, [active?.id])

  // Scroll xuống cuối khi có tin mới
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage() {
    const text = input.trim()
    if (!text || !active) return
    setSending(true)
    setInput('')
    try {
      await apiClient.post('/messages', { receiver_id: active.id, content: text })
      fetchMessages(active.id, 1, false)
      fetchContacts()
    } catch (e) {
      setInput(text) // khôi phục nếu lỗi
    } finally { setSending(false) }
  }

  function loadMore() {
    fetchMessages(active.id, page + 1, true)
  }

  const filtered = contacts.filter(c =>
    !search || c.full_name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: '0 0 16px' }}>8. TIN NHẮN</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', height: 580, background: '#fff', borderRadius: 12, border: '1px solid #dbeafe', overflow: 'hidden', boxShadow: '0 2px 8px rgba(21,101,192,0.08)' }}>

        {/* LEFT: Contacts */}
        <div style={{ borderRight: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #f3f4f6' }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: '#111827', margin: '0 0 10px' }}>Tin nhắn</h3>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Tìm kiếm..."
              style={{ width: '100%', padding: '7px 12px', borderRadius: 20, border: '1px solid #e5e7eb', fontSize: 12, outline: 'none', background: '#f8faff', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loadingContacts ? (
              <p style={{ padding: 20, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Đang tải...</p>
            ) : filtered.length === 0 ? (
              <p style={{ padding: 20, textAlign: 'center', color: '#9ca3af', fontSize: 12 }}>Không có liên hệ</p>
            ) : filtered.map(c => (
              <div key={c.id} onClick={() => setActive(c)}
                style={{ display: 'flex', gap: 10, padding: '12px 14px', cursor: 'pointer', background: active?.id === c.id ? '#eff6ff' : '#fff', borderLeft: active?.id === c.id ? `3px solid ${BLUE}` : '3px solid transparent', transition: 'all 0.15s' }}
                onMouseEnter={e => { if (active?.id !== c.id) e.currentTarget.style.background = '#f8faff' }}
                onMouseLeave={e => { if (active?.id !== c.id) e.currentTarget.style.background = '#fff' }}
              >
                <div style={{ position: 'relative' }}>
                  <Avatar name={c.full_name} size={42} />
                  {Number(c.unread) > 0 && (
                    <div style={{ position: 'absolute', top: -2, right: -2, width: 16, height: 16, borderRadius: '50%', background: '#dc2626', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 900, color: '#fff' }}>
                      {c.unread}
                    </div>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                    <span style={{ fontSize: 13, fontWeight: Number(c.unread) > 0 ? 800 : 600, color: '#111827' }}>{c.full_name}</span>
                    <span style={{ fontSize: 10, color: '#9ca3af', flexShrink: 0 }}>{formatTime(c.last_time)}</span>
                  </div>
                  <p style={{ fontSize: 11, color: Number(c.unread) > 0 ? '#1565c0' : '#9ca3af', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: Number(c.unread) > 0 ? 600 : 400 }}>
                    {c.last_message || ROLE_LABEL[c.role] || ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Chat */}
        {!active ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: '#9ca3af' }}>
            <span style={{ fontSize: 40 }}>💬</span>
            <p style={{ fontSize: 13, margin: 0 }}>Chọn một cuộc trò chuyện để bắt đầu</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div style={{ padding: '12px 18px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar name={active.full_name} size={38} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{active.full_name}</p>
                <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{ROLE_LABEL[active.role] || active.role}</p>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8, background: '#f8faff' }}>
              {hasMore && (
                <button onClick={loadMore}
                  style={{ alignSelf: 'center', padding: '5px 16px', borderRadius: 20, border: '1px solid #bfdbfe', background: '#eff6ff', color: BLUE, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                  Tải tin nhắn cũ hơn
                </button>
              )}
              {loadingMsgs ? (
                <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Đang tải...</p>
              ) : messages.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13, marginTop: 40 }}>Chưa có tin nhắn. Hãy bắt đầu cuộc trò chuyện!</p>
              ) : messages.map(msg => {
                const isMe = msg.sender_id == user?.id
                return (
                  <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', gap: 8, alignItems: 'flex-end' }}>
                    {!isMe && <Avatar name={active.full_name} size={28} fontSize={11} />}
                    <div style={{ maxWidth: '65%' }}>
                      <div style={{
                        padding: '10px 14px',
                        borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        background: isMe ? BLUE : '#fff',
                        color: isMe ? '#fff' : '#111827',
                        fontSize: 13, lineHeight: 1.5,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                      }}>
                        {msg.content}
                      </div>
                      <p style={{ fontSize: 10, color: '#9ca3af', margin: '3px 4px 0', textAlign: isMe ? 'right' : 'left' }}>
                        {formatTime(msg.created_at)}
                      </p>
                    </div>
                    {isMe && (
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, color: '#fff', flexShrink: 0 }}>
                        {myInitials}
                      </div>
                    )}
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '10px 14px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: 10, alignItems: 'center', background: '#fff' }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                placeholder="Nhập tin nhắn..."
                style={{ flex: 1, padding: '10px 16px', borderRadius: 24, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#f8faff' }}
                onFocus={e => e.target.style.borderColor = BLUE}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
              <button onClick={sendMessage} disabled={!input.trim() || sending}
                style={{ width: 40, height: 40, borderRadius: '50%', border: 'none', background: input.trim() && !sending ? BLUE : '#e5e7eb', cursor: input.trim() && !sending ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Send size={16} color={input.trim() && !sending ? '#fff' : '#9ca3af'} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
