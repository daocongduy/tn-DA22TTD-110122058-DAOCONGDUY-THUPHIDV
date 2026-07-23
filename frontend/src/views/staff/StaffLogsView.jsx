import { useState } from 'react'
import { Search, ChevronLeft, ChevronRight } from 'lucide-react'

const ORANGE = '#e65100'
const PAGE_SIZE = 8

const MOCK_LOGS = [
  { id: 1, time: '06/05/2024 10:30', action: 'Thu phí', content: 'Thu học phí lớp Lá 1 - Nguyễn Minh Khoa', amount: 1200000 },
  { id: 2, time: '06/05/2024 09:15', action: 'Xác nhận TT', content: 'Xác nhận thanh toán chuyển khoản - Trần Thị Lan', amount: 800000 },
  { id: 3, time: '05/05/2024 16:45', action: 'Thu phí', content: 'Thu tiền ăn tháng 5 - Lê Hoàng Nam', amount: 600000 },
  { id: 4, time: '05/05/2024 14:20', action: 'Gửi TB', content: 'Gửi thông báo nhắc học phí tháng 5 đến 45 phụ huynh', amount: null },
  { id: 5, time: '04/05/2024 11:05', action: 'Thu phí', content: 'Thu học phí lớp Chồi 2 - Phạm Thị Hoa', amount: 1200000 },
  { id: 6, time: '04/05/2024 09:30', action: 'Xác nhận TT', content: 'Xác nhận thanh toán tiền mặt - Nguyễn Văn B', amount: 1800000 },
  { id: 7, time: '03/05/2024 15:00', action: 'Thu phí', content: 'Thu bán trú tháng 5 - Lớp Mầm A1', amount: 2400000 },
  { id: 8, time: '02/05/2024 10:00', action: 'Gửi TB', content: 'Gửi thông báo họp phụ huynh ngày 15/5', amount: null },
]

const ACTION_STYLE = {
  'Thu phí':     { bg: '#fff3e0', color: ORANGE },
  'Xác nhận TT': { bg: '#dcfce7', color: '#16a34a' },
  'Gửi TB':      { bg: '#dbeafe', color: '#2563eb' },
}

export default function StaffLogsView() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const filtered = MOCK_LOGS.filter(l =>
    !search || l.content.toLowerCase().includes(search.toLowerCase()) || l.action.toLowerCase().includes(search.toLowerCase())
  )
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>9. NHẬT KÝ HOẠT ĐỘNG</h1>
        <div style={{ position: 'relative' }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Tìm kiếm..."
            style={{ paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', width: 200, color: '#111827' }}
            onFocus={e => e.target.style.borderColor = ORANGE}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #ffe0b2', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#fff8f0', borderBottom: '1px solid #ffe0b2' }}>
              {['STT', 'Thời gian', 'Hành động', 'Nội dung', 'Số tiền'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((log, i) => {
              const as = ACTION_STYLE[log.action] || { bg: '#f3f4f6', color: '#6b7280' }
              return (
                <tr key={log.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fff8f0'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                  <td style={{ padding: '10px 12px', color: '#6b7280', whiteSpace: 'nowrap', fontSize: 12 }}>{log.time}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: as.bg, color: as.color, whiteSpace: 'nowrap' }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>{log.content}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: log.amount ? ORANGE : '#9ca3af' }}>
                    {log.amount ? `${(log.amount / 1000).toFixed(0)}.000đ` : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '12px', borderTop: '1px solid #f3f4f6' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                style={{ width: 28, height: 28, borderRadius: 6, border: p === page ? 'none' : '1px solid #e5e7eb', background: p === page ? ORANGE : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 12 }}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
