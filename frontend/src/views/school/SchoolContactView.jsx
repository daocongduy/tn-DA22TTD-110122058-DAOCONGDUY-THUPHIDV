import { useState, useEffect, useRef, useCallback } from 'react'
import { Send } from 'lucide-react'
import { useAuth } from '../../controllers/AuthProvider'
import apiClient from '../../services/apiClient'

const GREEN = '#2e7d32'

function formatTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  if (d.toDateString() === now.toDateString())
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1)
  if (d.toDateString() === yesterday.toDateString()) return 'Hôm qua'
  return `${d.getDate()}/${d.getMonth() + 1}`
}

function Avatar({ name, size = 40 }) {
  const initials = name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || '??'
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#dcfce7', border: '2px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.35, fontWeight: 700, color: GREEN, flexShrink: 0 }}>
      {initials}
    </div>
  )
}

export default function SchoolContactView() {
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

  const myInitials = user?.name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'AD'

  function fetchContacts() {
    apiClient.get('/messages/contacts')
      .then(res => setContacts(res.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingContacts(false))
  }

  useEffect(() => { fetchContacts() }, [])

  const fetchMessages = useCallback((contactId, p = 1, append = false) => {
    if (!contactId) return
    if (!append) setLoadingMsgs(true)
    apiClient.get(`/messages?with=${contactId}&page=${p}`)
      .then(res => {
        const data = res.data
        setMessages(prev => append ? [...(data.messages ?? []), ...prev] : (data.messages ?? []))
        setHasMore(data.hasMore ?? false)
        setPage(p)
        setContacts(prev => prev.map(c => c.id == contactId ? { ...c, unread: 0 } : c))
      })
      .catch(() => {})
      .finally(() => setLoadingMsgs(false))
  }, [])

  useEffect(() => {
    if (!active) return
    fetchMessages(active.id, 1, false)
    pollRef.current = setInterval(() => {
      fetchMessages(active.id, 1, false)
      fetchContacts()
    }, 4000)
    return () => clearInterval(pollRef.current)
  }, [active?.id])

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
    } catch { setInput(text) }
    finally { setSending(false) }
  }

  const filtered = contacts.filter(c =>
    !search || c.full_name?.toLowerCase().includes(search.toLowerCase())
  )

  // tổng unread
  const totalUnread = contacts.reduce((s, c) => s + Number(c.unread || 0), 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>TIN NHẮN PHỤ HUYNH</h1>
        {totalUnread > 0 && (
          <span style={{ background: '#dc2626', color: '#fff', borderRadius: 20, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>
            {totalUnread} mới
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', height: 580, background: '#fff', borderRadius: 10, border: '1px solid #e8f5e9', overflow: 'hidden', boxShadow: '0 2px 8px rgba(46,125,50,0.08)' }}>

        {/* LEFT */}
        <div style={{ borderRight: '1px solid #e8f5e9', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0fdf4' }}>
            <h3 style={{ fontSize: 13, fontWeight: 800, color: '#111827', margin: '0 0 10px' }}>Danh sách phụ huynh</h3>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm kiếm..."
              style={{ width: '100%', padding: '7px 12px', borderRadius: 20, border: '1px solid #bbf7d0', fontSize: 12, outline: 'none', background: '#f0fdf4', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loadingContacts ? (
              <p style={{ padding: 20, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Đang tải...</p>
            ) : filtered.length === 0 ? (
              <p style={{ padding: 20, textAlign: 'center', color: '#9ca3af', fontSize: 12 }}>Không có phụ huynh nào</p>
            ) : filtered.map(c => (
              <div key={c.id} onClick={() => setActive(c)}
                style={{ display: 'flex', gap: 10, padding: '12px 14px', cursor: 'pointer', background: active?.id === c.id ? '#f0fdf4' : '#fff', borderLeft: active?.id === c.id ? `3px solid ${GREEN}` : '3px solid transparent', transition: 'all 0.15s' }}
                onMouseEnter={e => { if (active?.id !== c.id) e.currentTarget.style.background = '#f9fafb' }}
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
                  <p style={{ fontSize: 11, color: Number(c.unread) > 0 ? GREEN : '#9ca3af', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: Number(c.unread) > 0 ? 600 : 400 }}>
                    {c.last_message || 'Phụ huynh'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        {!active ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: '#9ca3af' }}>
            <span style={{ fontSize: 40 }}>💬</span>
            <p style={{ fontSize: 13, margin: 0 }}>Chọn phụ huynh để bắt đầu nhắn tin</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 18px', borderBottom: '1px solid #e8f5e9', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar name={active.full_name} size={36} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{active.full_name}</p>
                <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>Phụ huynh</p>
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8, background: '#f0fdf4' }}>
              {hasMore && (
                <button onClick={() => fetchMessages(active.id, page + 1, true)}
                  style={{ alignSelf: 'center', padding: '5px 16px', borderRadius: 20, border: `1px solid #bbf7d0`, background: '#dcfce7', color: GREEN, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                  Tải tin nhắn cũ hơn
                </button>
              )}
              {loadingMsgs ? (
                <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Đang tải...</p>
              ) : messages.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13, marginTop: 40 }}>Chưa có tin nhắn nào</p>
              ) : messages.map(msg => {
                const isMe = msg.sender_id == user?.id
                return (
                  <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', gap: 8, alignItems: 'flex-end' }}>
                    {!isMe && <Avatar name={active.full_name} size={28} />}
                    <div style={{ maxWidth: '65%' }}>
                      <div style={{
                        padding: '10px 14px',
                        borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        background: isMe ? GREEN : '#fff',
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
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, color: '#fff', flexShrink: 0 }}>
                        {myInitials}
                      </div>
                    )}
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            <div style={{ padding: '10px 14px', borderTop: '1px solid #e8f5e9', display: 'flex', gap: 10, alignItems: 'center', background: '#fff' }}>
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                placeholder="Nhập tin nhắn..."
                style={{ flex: 1, padding: '10px 16px', borderRadius: 24, border: '1px solid #bbf7d0', fontSize: 13, outline: 'none', background: '#f0fdf4' }}
                onFocus={e => e.target.style.borderColor = GREEN}
                onBlur={e => e.target.style.borderColor = '#bbf7d0'}
              />
              <button onClick={sendMessage} disabled={!input.trim() || sending}
                style={{ width: 40, height: 40, borderRadius: '50%', border: 'none', background: input.trim() && !sending ? GREEN : '#e5e7eb', cursor: input.trim() && !sending ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Send size={16} color={input.trim() && !sending ? '#fff' : '#9ca3af'} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
