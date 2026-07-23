import { useState, useEffect } from 'react'
import { Search, RefreshCw } from 'lucide-react'
import apiClient from '../services/apiClient'

const PAGE_SIZE = 15

const ACTION_STYLE = {
  'Xác nhận thanh toán': { bg: '#dcfce7', color: '#16a34a', icon: '✅' },
  'Gửi thanh toán':      { bg: '#dbeafe', color: '#2563eb', icon: '💳' },
  'Thêm học sinh':       { bg: '#ede9fe', color: '#7c3aed', icon: '👶' },
  'Thêm trường':         { bg: '#fce7f3', color: '#db2777', icon: '🏫' },
  'Thêm người dùng':     { bg: '#ffedd5', color: '#ea580c', icon: '👤' },
  'Gán khoản thu':       { bg: '#fef9c3', color: '#ca8a04', icon: '📋' },
  'Gửi thông báo':       { bg: '#ecfeff', color: '#0891b2', icon: '🔔' },
}

function formatTime(t) {
  if (!t) return '—'
  const d = new Date(t)
  if (isNaN(d)) return t
  return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function LogsView() {
  const [logs, setLogs] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState('')
  const [page, setPage] = useState(1)

  function fetchLogs() {
    setLoading(true)
    Promise.all([
      apiClient.get('/logs'),
      apiClient.get('/logs/stats'),
    ])
      .then(([l, s]) => {
        setLogs(l.data ?? [])
        setStats(s.data ?? null)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchLogs() }, [])

  const allActions = [...new Set(logs.map(l => l.action))]

  const filtered = logs.filter(l => {
    const matchSearch = !search ||
      l.actor?.toLowerCase().includes(search.toLowerCase()) ||
      l.content?.toLowerCase().includes(search.toLowerCase()) ||
      l.school_name?.toLowerCase().includes(search.toLowerCase())
    const matchAction = !filterAction || l.action === filterAction
    return matchSearch && matchAction
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Nhật ký hoạt động</h1>
        <button onClick={fetchLogs} disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#374151' }}>
          <RefreshCw size={14} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          Làm mới
        </button>
      </div>

      {/* Stats hôm nay */}
      {stats && (
        <div style={{ display: 'flex', gap: 12 }}>
          {[
            { label: 'Giao dịch hôm nay',   value: stats.today_payments,  color: '#2563eb', icon: '💳' },
            { label: 'Đã xác nhận hôm nay',  value: stats.today_confirmed, color: '#16a34a', icon: '✅' },
            { label: 'Học sinh mới hôm nay', value: stats.today_students,  color: '#7c3aed', icon: '👶' },
            { label: 'Người dùng mới',       value: stats.today_users,     color: '#ea580c', icon: '👤' },
          ].map(s => (
            <div key={s.label} style={{ background: '#fff', borderRadius: 12, padding: '14px 18px', flex: 1, border: '1px solid #f0f0f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 6px', fontWeight: 500 }}>{s.icon} {s.label}</p>
              <p style={{ fontSize: 24, fontWeight: 900, color: s.color, margin: 0 }}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <select value={filterAction} onChange={e => { setFilterAction(e.target.value); setPage(1) }}
          style={{ padding: '9px 14px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, color: '#374151', background: '#fff', outline: 'none', minWidth: 200 }}>
          <option value="">Tất cả hành động</option>
          {allActions.map(a => <option key={a} value={a}>{a}</option>)}
        </select>

        <div style={{ position: 'relative', marginLeft: 'auto' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Tìm người thực hiện, nội dung..."
            style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', width: 260, color: '#111827' }}
            onFocus={e => e.target.style.borderColor = '#7c3aed'}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
              {['STT', 'Thời gian', 'Người thực hiện', 'Hành động', 'Nội dung', 'Trường'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Đang tải dữ liệu...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Không có dữ liệu</td></tr>
            ) : paged.map((log, i) => {
              const st = ACTION_STYLE[log.action] || { bg: '#f3f4f6', color: '#6b7280', icon: '📝' }
              return (
                <tr key={i} style={{ borderBottom: '1px solid #f9fafb' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '11px 16px', color: '#9ca3af', fontWeight: 500 }}>
                    {(page - 1) * PAGE_SIZE + i + 1}
                  </td>
                  <td style={{ padding: '11px 16px', color: '#6b7280', whiteSpace: 'nowrap', fontSize: 12 }}>
                    {formatTime(log.time)}
                  </td>
                  <td style={{ padding: '11px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: st.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>
                        {st.icon}
                      </div>
                      <span style={{ fontWeight: 600, color: '#111827', fontSize: 13 }}>{log.actor || '—'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '11px 16px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: st.bg, color: st.color, whiteSpace: 'nowrap' }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '11px 16px', color: '#374151', maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>
                    {log.content}
                  </td>
                  <td style={{ padding: '11px 16px', color: '#6b7280', fontSize: 12, whiteSpace: 'nowrap' }}>
                    {log.school_name || '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderTop: '1px solid #f0f0f0' }}>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>
              Hiển thị {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} bản ghi
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                ‹
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page - 2 + i
                if (p > totalPages) return null
                return (
                  <button key={p} onClick={() => setPage(p)}
                    style={{ width: 32, height: 32, borderRadius: 8, border: p === page ? 'none' : '1px solid #e5e7eb', background: p === page ? '#7c3aed' : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 13 }}>
                    {p}
                  </button>
                )
              })}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
