import { useState, useEffect } from 'react'
import { Search, ChevronLeft, ChevronRight, ArrowLeft, Printer } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatCurrency, formatDate } from '../../utils/format'
import PaymentReceipt from '../../components/PaymentReceipt'

const ORANGE = '#e65100'
const PAGE_SIZE = 8

const METHOD_LABEL = { bank_transfer: 'Chuyển khoản', cash: 'Tiền mặt', qr_code: 'QR Code', other: 'Khác' }

// ── Tab: Giao dịch chờ xác nhận từ phụ huynh ───────────────
function PendingPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [receipt, setReceipt] = useState(null) // payment vừa xác nhận để in biên lai

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  function fetchPending() {
    setLoading(true)
    apiClient.get('/payments')
      .then(res => setPayments((res.data ?? []).filter(p => p.status === 'pending')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchPending()
    // Auto refresh mỗi 30 giây
    const interval = setInterval(fetchPending, 30000)
    return () => clearInterval(interval)
  }, [])

  async function confirm(id, studentName) {
    try {
      await apiClient.post(`/payments/${id}/confirm`)
      showToast(`Đã xác nhận thanh toán của ${studentName}`)
      // Lấy thông tin payment vừa xác nhận để in biên lai
      const res = await apiClient.get('/payments')
      const confirmed = (res.data ?? []).find(p => p.id === id)
      if (confirmed) setReceipt(confirmed)
      fetchPending()
    } catch (e) { showToast(e?.message || 'Lỗi', false) }
  }

  async function reject(id) {
    try {
      await apiClient.post(`/payments/${id}/reject`)
      showToast('Đã từ chối thanh toán')
      fetchPending()
    } catch (e) { showToast(e?.message || 'Lỗi', false) }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#fff3e0' : '#fef2f2', border: `1px solid ${toast.ok ? '#ffcc80' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? ORANGE : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
          {toast.ok && receipt && (
            <button onClick={() => setReceipt(receipt)}
              style={{ marginLeft: 12, background: ORANGE, color: '#fff', border: 'none', borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              🖨️ In biên lai
            </button>
          )}
        </div>
      )}

      {receipt && (
        <PaymentReceipt payment={receipt} onClose={() => setReceipt(null)} />
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: 0 }}>Giao dịch chờ xác nhận</h2>
          {payments.length > 0 && (
            <span style={{ background: '#dc2626', color: '#fff', borderRadius: 20, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>{payments.length}</span>
          )}
        </div>
        <button onClick={fetchPending} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', fontSize: 12, color: '#374151', cursor: 'pointer' }}>
          🔄 Làm mới
        </button>
      </div>

      {loading ? (
        <div style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</div>
      ) : payments.length === 0 ? (
        <div style={{ padding: 32, textAlign: 'center', background: '#fff', borderRadius: 10, border: '1px solid #ffe0b2' }}>
          <p style={{ fontSize: 14, color: '#9ca3af', margin: '0 0 6px' }}>✓ Không có giao dịch nào chờ xác nhận</p>
          <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>Trang tự động cập nhật mỗi 30 giây</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {payments.map(p => (
            <div key={p.id} style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#fff3e0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                💳
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: '0 0 3px' }}>{p.student_name}</p>
                <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 2px' }}>
                  {p.fee_type || p.fee_name} — {METHOD_LABEL[p.payment_method] || p.payment_method}
                </p>
                <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{formatDate(p.payment_date)}</p>
              </div>
              <div style={{ textAlign: 'right', marginRight: 16 }}>
                <p style={{ fontSize: 18, fontWeight: 900, color: ORANGE, margin: 0 }}>{formatCurrency(Number(p.amount))}</p>
                <span style={{ fontSize: 11, color: '#ea580c', background: '#fff7ed', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>Chờ xác nhận</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button onClick={() => confirm(p.id, p.student_name)}
                  style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: ORANGE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                  Xác nhận
                </button>
                <button onClick={() => reject(p.id)}
                  style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  Từ chối
                </button>
              </div>            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Màn hình chọn học sinh ──────────────────────────────────
function StudentList({ onSelect }) {
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterClass, setFilterClass] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    Promise.all([apiClient.get('/students'), apiClient.get('/classes')])
      .then(([s, c]) => { setStudents(s.data ?? []); setClasses(c.data ?? []) })
      .finally(() => setLoading(false))
  }, [])

  const filtered = students.filter(s => {
    const matchSearch = !search || s.full_name?.toLowerCase().includes(search.toLowerCase())
    const matchClass = !filterClass || String(s.class_id) === filterClass
    return matchSearch && matchClass
  })
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>4. THANH TOÁN</h1>
      <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Chọn học sinh để thực hiện thu phí</p>

      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 280 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Tìm kiếm học sinh..."
            style={{ width: '100%', paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#111827' }}
            onFocus={e => e.target.style.borderColor = ORANGE}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>
        <select value={filterClass} onChange={e => { setFilterClass(e.target.value); setPage(1) }}
          style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#374151' }}>
          <option value="">Tất cả lớp</option>
          {classes.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
        </select>
      </div>

      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #ffe0b2', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#fff8f0', borderBottom: '1px solid #ffe0b2' }}>
              {['STT', 'Họ và tên', 'Lớp', 'Phụ huynh', 'SĐT', 'Công nợ', ''].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Không có dữ liệu</td></tr>
            ) : paged.map((s, i) => (
              <tr key={s.id} style={{ borderBottom: '1px solid #f3f4f6', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fff8f0'}
                onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                onClick={() => onSelect(s)}
              >
                <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{s.full_name}</td>
                <td style={{ padding: '10px 12px', color: '#374151' }}>{s.class_name || '—'}</td>
                <td style={{ padding: '10px 12px', color: '#374151' }}>{s.parent_name || '—'}</td>
                <td style={{ padding: '10px 12px', color: '#6b7280' }}>{s.parent_phone || '—'}</td>
                <td style={{ padding: '10px 12px', fontWeight: 700, color: Number(s.total_debt) > 0 ? '#dc2626' : '#16a34a' }}>
                  {formatCurrency(Number(s.total_debt || 0))}
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <button onClick={e => { e.stopPropagation(); onSelect(s) }}
                    style={{ padding: '5px 14px', borderRadius: 6, border: 'none', background: ORANGE, color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                    Thu phí
                  </button>
                </td>
              </tr>
            ))}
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

// ── Màn hình thu phí chi tiết ───────────────────────────────
function PaymentDetail({ student, onBack }) {
  const [fees, setFees] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedFee, setSelectedFee] = useState(null)
  const [payAmount, setPayAmount] = useState('')
  const [payMethod, setPayMethod] = useState('cash')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    Promise.all([
      apiClient.get(`/student-fees?month=4&year=2026`),
      apiClient.get('/payments'),
    ]).then(([sf, p]) => {
      const myFees = (sf.data ?? []).filter(f => f.student_name === student.full_name)
      setFees(myFees)
      if (myFees.length > 0) {
        const unpaid = myFees.find(f => f.status !== 'paid') || myFees[0]
        setSelectedFee(unpaid)
        setPayAmount(String(unpaid.amount))
      }
      const myPayments = (p.data ?? []).filter(pay => pay.student_name === student.full_name)
      setPayments(myPayments)
    }).finally(() => setLoading(false))
  }, [student])

  async function handlePay() {
    if (!selectedFee) { showToast('Vui lòng chọn khoản thu', false); return }
    if (!payAmount || Number(payAmount) <= 0) { showToast('Vui lòng nhập số tiền', false); return }
    setSaving(true)
    try {
      await apiClient.put(`/student-fees/${selectedFee.id}`, { status: 'paid' })
      showToast('Xác nhận thu phí thành công!')
      // Reload
      const sf = await apiClient.get(`/student-fees?month=4&year=2026`)
      const myFees = (sf.data ?? []).filter(f => f.student_name === student.full_name)
      setFees(myFees)
      const nextUnpaid = myFees.find(f => f.status !== 'paid')
      setSelectedFee(nextUnpaid || null)
      setPayAmount(nextUnpaid ? String(nextUnpaid.amount) : '')
      setNote('')
    } catch (e) {
      showToast(e?.message || 'Lỗi thu phí', false)
    } finally { setSaving(false) }
  }

  const initials = student.full_name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()
  const alreadyPaid = selectedFee ? (selectedFee.status === 'paid' ? Number(selectedFee.amount) : 0) : 0
  const remaining = selectedFee ? Number(selectedFee.amount) - alreadyPaid : 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#fff3e0' : '#fef2f2', border: `1px solid ${toast.ok ? '#ffcc80' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? ORANGE : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onBack}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '7px 14px', fontSize: 13, color: '#374151', cursor: 'pointer', fontWeight: 600 }}>
          <ArrowLeft size={14} /> Quay lại
        </button>
        <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>4. THANH TOÁN</h1>
      </div>

      {/* 2-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'start' }}>

        {/* LEFT: Thông tin học sinh + Lịch sử */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Student info card */}
          <div style={{ background: '#fff', borderRadius: 10, padding: '20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 16px' }}>Thông tin học sinh</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {/* Avatar */}
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#fff3e0', border: `3px solid ${ORANGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900, color: ORANGE, flexShrink: 0 }}>
                {initials}
              </div>
              <div>
                <p style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: '0 0 4px' }}>{student.full_name}</p>
                <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 2px' }}>Lớp: {student.class_name || '—'}</p>
                <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 2px' }}>Phụ huynh: {student.parent_name || '—'}</p>
                <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>SĐT: {student.parent_phone || '—'}</p>
              </div>
            </div>

            {/* Khoản thu chưa đóng */}
            {fees.filter(f => f.status !== 'paid').length > 0 && (
              <div style={{ marginTop: 14, padding: '10px 14px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca' }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#dc2626', margin: '0 0 6px', textTransform: 'uppercase' }}>Khoản chưa đóng</p>
                {fees.filter(f => f.status !== 'paid').map(f => (
                  <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: '#374151' }}>{f.fee_name} T{f.month}/{f.year}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#dc2626' }}>{formatCurrency(Number(f.amount))}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment history */}
          <div style={{ background: '#fff', borderRadius: 10, padding: '20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 12px' }}>Lịch sử thanh toán</h3>
            {payments.length === 0 ? (
              <p style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center', padding: '12px 0' }}>Chưa có lịch sử thanh toán</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: '#fff8f0', borderBottom: '1px solid #ffe0b2' }}>
                    {['Tháng', 'Số tiền', 'Ngày thu', 'Hình thức'].map(h => (
                      <th key={h} style={{ padding: '7px 10px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {payments.slice(0, 5).map((p, i) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '7px 10px', color: '#374151' }}>{p.month}/{p.year}</td>
                      <td style={{ padding: '7px 10px', fontWeight: 700, color: ORANGE }}>{formatCurrency(Number(p.amount))}</td>
                      <td style={{ padding: '7px 10px', color: '#6b7280' }}>{formatDate(p.payment_date)}</td>
                      <td style={{ padding: '7px 10px', color: '#374151' }}>{METHOD_LABEL[p.payment_method] || p.payment_method}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* RIGHT: Form thanh toán */}
        <div style={{ background: '#fff', borderRadius: 10, padding: '20px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 20px' }}>Thông tin thanh toán</h3>

          {fees.length === 0 && !loading ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: '#9ca3af' }}>
              <p style={{ margin: '0 0 12px' }}>Không có khoản thu nào cần đóng</p>
              <p style={{ fontSize: 12 }}>Vui lòng gán khoản thu trước tại mục Thu phí</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Chọn khoản thu */}
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, color: '#374151' }}>Tháng thu <span style={{ color: '#dc2626' }}>*</span></span>
                <select value={selectedFee?.id || ''} onChange={e => {
                  const f = fees.find(x => String(x.id) === e.target.value)
                  setSelectedFee(f || null)
                  setPayAmount(f ? String(f.amount) : '')
                }}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = ORANGE}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                >
                  <option value="">-- Chọn khoản thu --</option>
                  {fees.map(f => (
                    <option key={f.id} value={f.id}>
                      Tháng {f.month}/{f.year} — {f.fee_name} {f.status === 'paid' ? '(Đã đóng)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Info rows */}
              {[
                { label: 'Số tiền phải thu', value: selectedFee ? formatCurrency(Number(selectedFee.amount)) : '—', red: false },
                { label: 'Số tiền đã thu trước đó', value: formatCurrency(alreadyPaid), red: false },
                { label: 'Số tiền cần thu', value: formatCurrency(remaining), red: remaining > 0 },
              ].map(r => (
                <div key={r.label} style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 13, color: '#374151' }}>{r.label}</span>
                  <div style={{ padding: '8px 12px', borderRadius: 7, background: '#f9fafb', border: '1px solid #e5e7eb', fontSize: 13, fontWeight: 600, color: r.red ? '#dc2626' : '#111827' }}>
                    {r.value}
                  </div>
                </div>
              ))}

              {/* Số tiền thu */}
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, color: '#374151' }}>Số tiền thu <span style={{ color: '#dc2626' }}>*</span></span>
                <input type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = ORANGE}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>

              {/* Hình thức */}
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, color: '#374151' }}>Hình thức thanh toán <span style={{ color: '#dc2626' }}>*</span></span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[
                    { value: 'cash', label: 'Tiền mặt' },
                    { value: 'bank_transfer', label: 'Chuyển khoản' },
                    { value: 'other', label: 'Khác' },
                  ].map(m => (
                    <button key={m.value} onClick={() => setPayMethod(m.value)}
                      style={{ flex: 1, padding: '7px 8px', borderRadius: 7, border: `1.5px solid ${payMethod === m.value ? ORANGE : '#e5e7eb'}`, background: payMethod === m.value ? ORANGE : '#fff', color: payMethod === m.value ? '#fff' : '#374151', fontSize: 12, fontWeight: payMethod === m.value ? 700 : 500, cursor: 'pointer' }}>
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ghi chú */}
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'flex-start', gap: 12 }}>
                <span style={{ fontSize: 13, color: '#374151', paddingTop: 8 }}>Ghi chú</span>
                <textarea value={note} onChange={e => setNote(e.target.value)}
                  placeholder="Nhập ghi chú (nếu có)" rows={3}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', resize: 'vertical', fontFamily: 'inherit', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = ORANGE}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>

              {/* Submit */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button onClick={handlePay} disabled={saving || !selectedFee || selectedFee?.status === 'paid'}
                  style={{ padding: '11px 32px', borderRadius: 8, border: 'none', background: saving || !selectedFee || selectedFee?.status === 'paid' ? '#ffcc80' : ORANGE, color: '#fff', fontSize: 14, fontWeight: 700, cursor: saving || !selectedFee || selectedFee?.status === 'paid' ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(230,81,0,0.3)' }}>
                  {saving ? 'Đang xử lý...' : 'Xác nhận thu phí'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main component ──────────────────────────────────────────
export default function StaffPaymentsView() {
  const [tab, setTab] = useState('pending')
  const [selectedStudent, setSelectedStudent] = useState(null)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>4. THANH TOÁN</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #ffe0b2' }}>
        {[
          { id: 'pending', label: '🔔 Chờ xác nhận' },
          { id: 'collect', label: '💵 Thu tiền mặt' },
        ].map(t => (
          <button key={t.id} onClick={() => { setTab(t.id); setSelectedStudent(null) }}
            style={{ padding: '9px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t.id ? 700 : 500, color: tab === t.id ? ORANGE : '#6b7280', borderBottom: tab === t.id ? `2px solid ${ORANGE}` : '2px solid transparent', marginBottom: -2 }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'pending' && <PendingPayments />}

      {tab === 'collect' && (
        selectedStudent
          ? <PaymentDetail student={selectedStudent} onBack={() => setSelectedStudent(null)} />
          : <StudentList onSelect={setSelectedStudent} />
      )}
    </div>
  )
}
