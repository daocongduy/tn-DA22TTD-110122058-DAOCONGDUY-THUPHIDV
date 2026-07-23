import { useState, useEffect } from 'react'
import { Search, Download } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatCurrency, formatDate } from '../../utils/format'
import PaymentReceipt from '../../components/PaymentReceipt'

const BLUE = '#1565c0'

const METHOD_LABEL = {
  bank_transfer: 'Chuyển khoản',
  cash: 'Tiền mặt',
  qr_code: 'QR Code',
  other: 'Khác',
}

export default function ParentHistoryView() {
  const [payments, setPayments] = useState([])
  const [children, setChildren] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterChild, setFilterChild] = useState('')
  const [dateFrom, setDateFrom] = useState('2023-01-01')
  const [dateTo, setDateTo] = useState('2099-12-31') // Đặt xa để không lọc payments tương lai
  const [search, setSearch] = useState('')
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [school, setSchool] = useState(null)

  useEffect(() => {
    Promise.all([
      apiClient.get('/parent/payments'),
      apiClient.get('/parent/children'),
      apiClient.get('/auth/me'),
    ])
      .then(([p, c, me]) => {
        setPayments(p.data ?? [])
        setChildren(c.data ?? [])
        // Lấy thông tin trường từ user
        if (me.data?.school_id) {
          apiClient.get(`/schools`).then(res => {
            const schools = res.data ?? []
            const userSchool = schools.find(s => s.id === me.data.school_id)
            setSchool(userSchool)
          })
        }
      }).finally(() => setLoading(false))
  }, [])

  const filtered = payments.filter(p => {
    const matchChild = !filterChild || p.student_name === filterChild
    const matchSearch = !search || p.student_name?.toLowerCase().includes(search.toLowerCase())
      || (p.fee_name || p.fee_type || '').toLowerCase().includes(search.toLowerCase())
    const payDate = p.payment_date?.split('T')[0] || ''
    const matchFrom = !dateFrom || payDate >= dateFrom
    const matchTo = !dateTo || payDate <= dateTo
    return matchChild && matchSearch && matchFrom && matchTo
  })

  // Tạo nội dung thanh toán
  function getContent(p) {
    const feeName = p.fee_name || p.fee_type || 'Học phí'
    const month = p.month ? `tháng ${p.month}/${p.year}` : ''
    return `${feeName} ${month}`.trim()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>4. LỊCH SỬ THANH TOÁN</h1>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>Chọn con</span>
          <select value={filterChild} onChange={e => setFilterChild(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#374151', minWidth: 180 }}>
            <option value="">Tất cả</option>
            {children.map(c => <option key={c.id} value={c.full_name}>{c.full_name}</option>)}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>Từ ngày</span>
          <div style={{ position: 'relative' }}>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#374151' }}
              onFocus={e => e.target.style.borderColor = BLUE}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>Đến ngày</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#374151' }}
            onFocus={e => e.target.style.borderColor = BLUE}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>

        <div style={{ position: 'relative', flex: 1, maxWidth: 220 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Tìm kiếm..."
            style={{ width: '100%', paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#111827' }}
            onFocus={e => e.target.style.borderColor = BLUE}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #dbeafe', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#eff6ff', borderBottom: '1px solid #dbeafe' }}>
              {['STT', 'Ngày thanh toán', 'Nội dung', 'Số tiền', 'Phương thức', 'Trạng thái', 'Biên lai'].map(h => (
                <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Chưa có lịch sử thanh toán</td></tr>
            ) : filtered.map((p, i) => (
              <tr key={p.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                onMouseEnter={e => e.currentTarget.style.background = '#eff6ff'}
                onMouseLeave={e => e.currentTarget.style.background = '#fff'}
              >
                <td style={{ padding: '11px 14px', color: '#9ca3af' }}>{i + 1}</td>
                <td style={{ padding: '11px 14px', color: '#374151', whiteSpace: 'nowrap' }}>
                  {p.payment_date ? formatDate(p.payment_date) : '—'}
                </td>
                <td style={{ padding: '11px 14px', color: '#374151' }}>{getContent(p)}</td>
                <td style={{ padding: '11px 14px', fontWeight: 700, color: '#111827' }}>
                  {formatCurrency(Number(p.amount))}
                </td>
                <td style={{ padding: '11px 14px', color: '#374151' }}>
                  {METHOD_LABEL[p.payment_method] || p.payment_method || 'Chuyển khoản'}
                </td>
                <td style={{ padding: '11px 14px' }}>
                  <span style={{
                    display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                    background: p.status === 'confirmed' ? '#dcfce7' : p.status === 'rejected' ? '#fef2f2' : '#dbeafe',
                    color: p.status === 'confirmed' ? '#16a34a' : p.status === 'rejected' ? '#dc2626' : BLUE,
                  }}>
                    {p.status === 'confirmed' ? 'Thành công' : p.status === 'rejected' ? 'Từ chối' : 'Chờ xác nhận'}
                  </span>
                </td>
                <td style={{ padding: '11px 14px' }}>
                  {p.status === 'confirmed' && (
                    <button 
                      onClick={() => setSelectedReceipt(p)}
                      style={{ width: 30, height: 30, borderRadius: 6, border: `1px solid #bfdbfe`, background: '#eff6ff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      title="In biên lai"
                    >
                      <Download size={14} color={BLUE} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer */}
        <div style={{ padding: '10px 14px', borderTop: '1px solid #f3f4f6', fontSize: 12, color: '#9ca3af' }}>
          Hiển thị 1 đến {filtered.length} trong tổng số {filtered.length} bản ghi
        </div>
      </div>

      {/* Receipt Modal */}
      {selectedReceipt && (
        <PaymentReceipt
          payment={selectedReceipt}
          school={school}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  )
}
