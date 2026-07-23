import { useState, useEffect } from 'react'
import { Search, ChevronLeft, ChevronRight, Plus, X, CheckCircle, Bell } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/format'
import PaymentReceipt from '../../components/PaymentReceipt'

const ORANGE = '#e65100'
const PAGE_SIZE = 8

const STATUS_STYLE = {
  pending: { label: 'Cần thu',   bg: '#fef2f2', color: '#dc2626' },
  overdue: { label: 'Quá hạn',  bg: '#fef2f2', color: '#dc2626' },
  paid:    { label: 'Đã thu đủ', bg: '#dcfce7', color: '#16a34a' },
  partial: { label: 'Còn nợ',   bg: '#fef2f2', color: '#dc2626' },
}

export default function StaffFeesView() {
  const [tab, setTab] = useState('fees')
  const [studentFees, setStudentFees] = useState([])
  const [feeTypes, setFeeTypes] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [month, setMonth] = useState(String(new Date().getMonth() + 1).padStart(2, '0'))
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [filterClass, setFilterClass] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [payingFee, setPayingFee] = useState(null)
  const [payMethod, setPayMethod] = useState('cash')
  const [paying, setPaying] = useState(false)
  const [receipt, setReceipt] = useState(null) // payment vừa thu để in biên lai
  const [selectedFees, setSelectedFees] = useState([])
  const [bulkClass, setBulkClass] = useState('all')
  const [assigning, setAssigning] = useState(false)
  const [assignResult, setAssignResult] = useState(null)
  const [toast, setToast] = useState(null)

  // Gán theo học sinh
  const [students, setStudents] = useState([])
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [studentSearch, setStudentSearch] = useState('')
  const [studentSelectedFees, setStudentSelectedFees] = useState([])
  const [assigningStudent, setAssigningStudent] = useState(false)
  const [studentAssignResult, setStudentAssignResult] = useState(null)

  // Yêu cầu đăng ký
  const [registrations, setRegistrations] = useState([])
  const [regLoading, setRegLoading] = useState(false)
  const [regFilter, setRegFilter] = useState('pending')
  const [processing, setProcessing] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3500)
  }

  function fetchRegistrations() {
    setRegLoading(true)
    apiClient.get(`/fee-registrations/pending?status=${regFilter}`)
      .then(res => setRegistrations(res.data ?? []))
      .catch(() => showToast('Lỗi tải yêu cầu', false))
      .finally(() => setRegLoading(false))
  }

  useEffect(() => {
    if (tab === 'registrations') fetchRegistrations()
  }, [tab, regFilter])

  async function handleApprove(id) {
    setProcessing(id)
    try {
      await apiClient.post(`/fee-registrations/${id}/approve`)
      showToast('Đã duyệt và gán khoản phí thành công')
      fetchRegistrations()
    } catch (e) {
      showToast(e?.message || 'Lỗi duyệt', false)
    } finally { setProcessing(null) }
  }

  async function handleReject(id) {
    const reason = prompt('Lý do từ chối (tùy chọn):') ?? ''
    setProcessing(id)
    try {
      await apiClient.post(`/fee-registrations/${id}/reject`, { reason })
      showToast('Đã từ chối yêu cầu')
      fetchRegistrations()
    } catch (e) {
      showToast(e?.message || 'Lỗi từ chối', false)
    } finally { setProcessing(null) }
  }

  function fetchFees() {
    setLoading(true)
    Promise.all([
      apiClient.get(`/student-fees?month=${parseInt(month)}&year=${year}`),
      apiClient.get('/fees'),
      apiClient.get('/classes'),
      apiClient.get('/students'),
    ])
      .then(([f, ft, c, s]) => {
        setStudentFees(f.data ?? [])
        setFeeTypes(ft.data ?? [])
        setClasses(c.data ?? [])
        setStudents(s.data ?? [])
      })
      .catch(e => showToast(e?.message || 'Lỗi tải dữ liệu', false))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchFees() }, [month, year])

  async function handleBulkAssign() {
    if (!selectedFees.length) { showToast('Vui lòng chọn ít nhất 1 khoản thu', false); return }
    setAssigning(true)
    setAssignResult(null)
    try {
      const payload = { month: parseInt(month), year: parseInt(year), fee_type_ids: selectedFees }
      if (bulkClass !== 'all') payload.class_id = bulkClass
      const res = await apiClient.post('/student-fees/bulk', payload)
      setAssignResult({ ok: true, message: res.message })
      setSelectedFees([])
      setTimeout(() => { setTab('fees'); fetchFees() }, 1200)
    } catch (e) {
      setAssignResult({ ok: false, message: e?.message || 'Lỗi gán khoản thu' })
    } finally { setAssigning(false) }
  }

  async function handleStudentAssign() {
    if (!selectedStudent || !studentSelectedFees.length) {
      showToast('Vui lòng chọn học sinh và ít nhất 1 khoản thu', false); return
    }
    setAssigningStudent(true)
    setStudentAssignResult(null)
    try {
      // Gán từng khoản phí cho học sinh đã chọn
      for (const feeId of studentSelectedFees) {
        await apiClient.post('/student-fees', {
          student_id: selectedStudent.id,
          fee_type_id: feeId,
          month: parseInt(month),
          year: parseInt(year),
        })
      }
      setStudentAssignResult({ ok: true, message: `Đã gán ${studentSelectedFees.length} khoản thu cho ${selectedStudent.full_name}` })
      setStudentSelectedFees([])
      fetchFees()
    } catch (e) {
      setStudentAssignResult({ ok: false, message: e?.message || 'Lỗi gán khoản thu' })
    } finally { setAssigningStudent(false) }
  }

  async function confirmPayment() {
    if (!payingFee) return
    setPaying(true)
    try {
      await apiClient.put(`/student-fees/${payingFee.id}`, { status: 'paid', payment_method: payMethod })
      showToast(`Đã thu phí: ${payingFee.student_name}`)
      // Tạo object receipt để in biên lai ngay
      setReceipt({
        transaction_id: `TXN-CASH-${payingFee.id}`,
        student_name: payingFee.student_name,
        fee_name: payingFee.fee_name,
        amount: payingFee.amount,
        payment_method: payMethod,
        payment_date: new Date().toISOString(),
        confirmed_at: new Date().toISOString(),
        status: 'confirmed',
        month: payingFee.month,
        year: payingFee.year,
      })
      setPayingFee(null)
      fetchFees()
    } catch (e) {
      showToast(e?.message || 'Lỗi thu phí', false)
    } finally { setPaying(false) }
  }

  const totalAmount   = studentFees.reduce((s, f) => s + Number(f.amount || 0), 0)
  const paidAmount    = studentFees.filter(f => f.status === 'paid').reduce((s, f) => s + Number(f.amount || 0), 0)
  const pendingAmount = studentFees.filter(f => f.status !== 'paid').reduce((s, f) => s + Number(f.amount || 0), 0)
  const needPayCount  = studentFees.filter(f => f.status !== 'paid').length
  const paidRate      = totalAmount > 0 ? Math.round(paidAmount / totalAmount * 100 * 10) / 10 : 0

  const filtered = studentFees.filter(f => {
    const matchClass  = !filterClass  || f.class_name === filterClass
    const matchStatus = !filterStatus || f.status === filterStatus
    const matchSearch = !search || f.student_name?.toLowerCase().includes(search.toLowerCase())
    return matchClass && matchStatus && matchSearch
  })
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#fff3e0' : '#fef2f2', border: `1px solid ${toast.ok ? '#ffcc80' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? ORANGE : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: 10 }}>
          {toast.msg}
          {toast.ok && receipt && (
            <button onClick={() => setReceipt({ ...receipt })}
              style={{ background: ORANGE, color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
              🖨️ In biên lai
            </button>
          )}
        </div>
      )}

      {receipt && (
        <PaymentReceipt payment={receipt} onClose={() => setReceipt(null)} />
      )}

      {/* Header */}
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>3. THU PHÍ</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #ffe0b2' }}>
        {[
          { id: 'fees',          label: 'Danh sách thu phí' },
          { id: 'assign',        label: '+ Gán hàng loạt' },
          { id: 'assign_single', label: '+ Gán theo học sinh' },
          { id: 'registrations', label: '📋 Yêu cầu đăng ký' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: '9px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t.id ? 700 : 500, color: tab === t.id ? ORANGE : '#6b7280', borderBottom: tab === t.id ? `2px solid ${ORANGE}` : '2px solid transparent', marginBottom: -2 }}>
            {t.label}
          </button>
        ))}

        {/* Month/Year selector — luôn hiện */}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center', paddingBottom: 4 }}>
          <select value={month} onChange={e => { setMonth(e.target.value); setPage(1) }}
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12, outline: 'none', background: '#fff', color: '#374151' }}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
              <option key={m} value={String(m).padStart(2, '0')}>T{m}</option>
            ))}
          </select>
          <select value={year} onChange={e => { setYear(e.target.value); setPage(1) }}
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12, outline: 'none', background: '#fff', color: '#374151' }}>
            {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* ===== TAB: DANH SÁCH THU PHÍ ===== */}
      {tab === 'fees' && (
        <>
          {/* Filters */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select value={filterClass} onChange={e => { setFilterClass(e.target.value); setPage(1) }}
              style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#374151', minWidth: 130 }}>
              <option value="">Tất cả lớp</option>
              {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
              style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#374151', minWidth: 150 }}>
              <option value="">Tất cả trạng thái</option>
              <option value="pending">Cần thu</option>
              <option value="paid">Đã thu đủ</option>
              <option value="overdue">Quá hạn</option>
            </select>
            <div style={{ position: 'relative', flex: 1, maxWidth: 260 }}>
              <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
                placeholder="Tìm kiếm học sinh..."
                style={{ width: '100%', paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#111827' }}
                onFocus={e => e.target.style.borderColor = ORANGE}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>
            <button onClick={() => setTab('assign')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: ORANGE, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer', marginLeft: 'auto' }}>
              <Plus size={15} /> Thu phí
            </button>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 10 }}>
            {[
              { label: 'Tổng phải thu', value: formatCurrency(totalAmount), color: ORANGE },
              { label: 'Cần thu', value: needPayCount, sub: 'Học sinh', color: ORANGE },
              { label: 'Còn phải thu', value: formatCurrency(pendingAmount), color: '#dc2626' },
              { label: 'Đã thu', value: formatCurrency(paidAmount), color: '#16a34a' },
            ].map(s => (
              <div key={s.label} style={{ background: '#fff', borderRadius: 10, padding: '14px 18px', flex: 1, border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>{s.label}</p>
                <p style={{ fontSize: 17, fontWeight: 900, color: s.color, margin: '0 0 2px' }}>{s.value}</p>
                {s.sub && <p style={{ fontSize: 10, color: '#9ca3af', margin: 0 }}>{s.sub}</p>}
              </div>
            ))}
            <div style={{ background: '#fff', borderRadius: 10, padding: '14px 18px', flex: 1, border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>Tỷ lệ thu</p>
              <p style={{ fontSize: 17, fontWeight: 900, color: ORANGE, margin: '0 0 6px' }}>{paidRate}%</p>
              <div style={{ height: 4, background: '#ffe0b2', borderRadius: 2 }}>
                <div style={{ height: '100%', width: `${paidRate}%`, background: '#16a34a', borderRadius: 2 }} />
              </div>
            </div>
          </div>

          {/* Table */}
          <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #ffe0b2', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#fff8f0', borderBottom: '1px solid #ffe0b2' }}>
                  {['STT', 'Họ và tên', 'Lớp', 'Tháng', 'Số tiền phải thu', 'Còn phải thu', 'Trạng thái', 'Thao tác'].map(h => (
                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
                ) : paged.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ padding: 32, textAlign: 'center' }}>
                      <p style={{ color: '#9ca3af', margin: '0 0 12px' }}>Chưa có khoản thu tháng {parseInt(month)}/{year}</p>
                      <button onClick={() => setTab('assign')}
                        style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: ORANGE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        + Gán khoản thu ngay
                      </button>
                    </td>
                  </tr>
                ) : paged.map((f, i) => {
                  const st = STATUS_STYLE[f.status] || STATUS_STYLE.pending
                  const remaining = f.status === 'paid' ? 0 : Number(f.amount || 0)
                  return (
                    <tr key={f.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fff8f0'}
                      onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                    >
                      <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{f.student_name}</td>
                      <td style={{ padding: '10px 12px', color: '#374151' }}>{f.class_name}</td>
                      <td style={{ padding: '10px 12px', color: '#6b7280' }}>{f.month}/{f.year}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{formatCurrency(Number(f.amount))}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 700, color: remaining > 0 ? '#dc2626' : '#16a34a' }}>
                        {formatCurrency(remaining)}
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: st.bg, color: st.color }}>
                          {st.label}
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        {f.status !== 'paid' ? (
                          <button onClick={() => setPayingFee(f)}
                            style={{ padding: '5px 14px', borderRadius: 6, border: 'none', background: ORANGE, color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                            Thu phí
                          </button>
                        ) : (
                          <button onClick={() => setReceipt({
                            transaction_id: `TXN-${f.id}`,
                            student_name: f.student_name,
                            fee_name: f.fee_name,
                            amount: f.amount,
                            payment_method: 'cash',
                            payment_date: new Date().toISOString(),
                            confirmed_at: new Date().toISOString(),
                            status: 'confirmed',
                            month: f.month,
                            year: f.year,
                          })}
                            style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid #ffe0b2', background: '#fff8f0', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: ORANGE }}>
                            🖨️ Biên lai
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '14px', borderTop: '1px solid #f3f4f6' }}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    style={{ width: 30, height: 30, borderRadius: 6, border: p === page ? 'none' : '1px solid #e5e7eb', background: p === page ? ORANGE : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 13 }}>
                    {p}
                  </button>
                ))}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* ===== TAB: GÁN KHOẢN THU ===== */}
      {tab === 'assign' && (
        <div style={{ background: '#fff', borderRadius: 10, padding: '20px 24px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>Gán khoản thu hàng loạt</h3>
          <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 8px' }}>
            Gán khoản thu tháng <strong>{parseInt(month)}/{year}</strong> cho tất cả học sinh đang học.
          </p>
          <div style={{ background: '#fff3e0', border: '1px solid #ffcc80', borderRadius: 8, padding: '8px 12px', marginBottom: 12, fontSize: 12, color: '#e65100' }}>
            💡 Dùng tab này cho các khoản phí <strong>bắt buộc</strong> (học phí, tiền ăn, bán trú...). Với dịch vụ tùy chọn như xe đưa đón, hoạt động ngoại khóa → dùng tab <strong>"Gán theo học sinh"</strong>.
          </div>

          {/* Chọn lớp */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Gán cho:</span>
            <select value={bulkClass} onChange={e => setBulkClass(e.target.value)}
              style={{ padding: '7px 12px', borderRadius: 7, border: '1px solid #ffe0b2', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
              <option value="all">Tất cả lớp</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {feeTypes.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: '#9ca3af', background: '#f9fafb', borderRadius: 8 }}>
              Chưa có loại khoản thu nào. Vui lòng liên hệ Admin trường để tạo khoản thu.
            </div>
          ) : (
            <>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: '0 0 10px' }}>Chọn khoản thu cần gán:</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 20 }}>
                {feeTypes.filter(f => f.is_required === 1 || f.is_required === true).map(f => (
                  <button key={f.id} onClick={() => setSelectedFees(prev => prev.includes(f.id) ? prev.filter(x => x !== f.id) : [...prev, f.id])}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 8, border: `1.5px solid ${selectedFees.includes(f.id) ? ORANGE : '#e5e7eb'}`, background: selectedFees.includes(f.id) ? '#fff3e0' : '#fff', cursor: 'pointer', transition: 'all 0.15s' }}>
                    <div style={{ textAlign: 'left' }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: 0 }}>{f.name}</p>
                      {f.description && <p style={{ fontSize: 11, color: '#9ca3af', margin: '2px 0 0' }}>{f.description}</p>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: ORANGE }}>{formatCurrency(Number(f.amount))}</span>
                      {selectedFees.includes(f.id) && <CheckCircle size={16} color={ORANGE} />}
                    </div>
                  </button>
                ))}
              </div>

              {assignResult && (
                <div style={{ padding: '10px 14px', borderRadius: 8, background: assignResult.ok ? '#fff3e0' : '#fef2f2', border: `1px solid ${assignResult.ok ? '#ffcc80' : '#fecaca'}`, fontSize: 13, color: assignResult.ok ? ORANGE : '#dc2626', marginBottom: 16 }}>
                  {assignResult.ok ? '✓ ' : '⚠️ '}{assignResult.message}
                </div>
              )}

              <button onClick={handleBulkAssign} disabled={assigning || !selectedFees.length}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: assigning || !selectedFees.length ? '#ffcc80' : ORANGE, color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 13, fontWeight: 700, cursor: assigning || !selectedFees.length ? 'not-allowed' : 'pointer' }}>
                {assigning ? 'Đang gán...' : `Gán cho ${bulkClass === 'all' ? 'tất cả học sinh' : `lớp ${classes.find(c => String(c.id) === String(bulkClass))?.name || ''}`} — T${parseInt(month)}/${year}`}
              </button>
            </>
          )}
        </div>
      )}

      {/* ===== TAB: GÁN THEO HỌC SINH ===== */}
      {tab === 'assign_single' && (
        <div style={{ background: '#fff', borderRadius: 10, padding: '20px 24px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>Gán khoản thu theo học sinh</h3>
          <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 8px' }}>
            Mỗi học sinh có thể đăng ký dịch vụ khác nhau. Chọn học sinh → chọn khoản phí → gán.
          </p>
          <div style={{ background: '#fff3e0', border: '1px solid #ffcc80', borderRadius: 8, padding: '8px 12px', marginBottom: 16, fontSize: 12, color: '#e65100' }}>
            💡 Dùng tab này cho các dịch vụ <strong>tùy chọn</strong> như xe đưa đón, hoạt động ngoại khóa... mà không phải học sinh nào cũng đăng ký.
          </div>

          {/* Bước 1: Chọn học sinh */}
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#374151', margin: '0 0 8px' }}>1. Chọn học sinh</p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <select
                onChange={e => setStudentSearch('')}
                style={{ padding: '7px 12px', borderRadius: 7, border: '1px solid #ffe0b2', fontSize: 12, outline: 'none', background: '#fff', color: '#374151' }}
                id="staff-class-filter"
              >
                <option value="">Tất cả lớp</option>
                {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <div style={{ position: 'relative', flex: 1 }}>
                <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  value={studentSearch} onChange={e => setStudentSearch(e.target.value)}
                  placeholder="Tìm theo tên học sinh..."
                  style={{ width: '100%', paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => e.target.style.borderColor = ORANGE}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, maxHeight: 160, overflowY: 'auto' }}>
              {students
                .filter(s => {
                  const classFilter = document.getElementById('staff-class-filter')?.value || ''
                  const matchClass = !classFilter || s.class_name === classFilter
                  const matchSearch = !studentSearch || s.full_name?.toLowerCase().includes(studentSearch.toLowerCase())
                  return matchClass && matchSearch
                })
                .map(s => (
                  <button key={s.id} onClick={() => { setSelectedStudent(s); setStudentSelectedFees([]); setStudentAssignResult(null) }}
                    style={{ padding: '7px 14px', borderRadius: 20, border: `1.5px solid ${selectedStudent?.id === s.id ? ORANGE : '#e5e7eb'}`, background: selectedStudent?.id === s.id ? '#fff3e0' : '#fff', color: selectedStudent?.id === s.id ? ORANGE : '#374151', fontSize: 12, fontWeight: selectedStudent?.id === s.id ? 700 : 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {selectedStudent?.id === s.id && <CheckCircle size={13} color={ORANGE} />}
                    {s.full_name}
                    <span style={{ fontSize: 10, color: '#9ca3af' }}>({s.class_name})</span>
                  </button>
                ))}
            </div>
          </div>

          {/* Bước 2: Chọn khoản phí */}
          {selectedStudent && (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#374151', margin: '0 0 8px' }}>
                2. Chọn dịch vụ cho <span style={{ color: ORANGE }}>{selectedStudent.full_name}</span>
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                {feeTypes.map(f => {
                  // Kiểm tra đã gán chưa — dùng student_id để chính xác
                  const alreadyAssigned = studentFees.some(sf =>
                    Number(sf.student_id) === Number(selectedStudent.id) &&
                    sf.fee_name === f.name &&
                    Number(sf.month) === parseInt(month) &&
                    String(sf.year) === String(year)
                  )
                  return (
                    <button key={f.id}
                      onClick={() => !alreadyAssigned && setStudentSelectedFees(prev =>
                        prev.includes(f.id) ? prev.filter(x => x !== f.id) : [...prev, f.id]
                      )}
                      disabled={alreadyAssigned}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 8, border: `1.5px solid ${alreadyAssigned ? '#bbf7d0' : studentSelectedFees.includes(f.id) ? ORANGE : '#e5e7eb'}`, background: alreadyAssigned ? '#f0fdf4' : studentSelectedFees.includes(f.id) ? '#fff3e0' : '#fff', cursor: alreadyAssigned ? 'default' : 'pointer', opacity: alreadyAssigned ? 0.8 : 1 }}>
                      <div style={{ textAlign: 'left' }}>
                        <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: 0 }}>{f.name}</p>
                        {alreadyAssigned && <p style={{ fontSize: 10, color: '#16a34a', margin: '2px 0 0' }}>✓ Đã gán tháng này</p>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: alreadyAssigned ? '#16a34a' : ORANGE }}>
                          {formatCurrency(Number(f.amount))}
                        </span>
                        {studentSelectedFees.includes(f.id) && <CheckCircle size={16} color={ORANGE} />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {studentAssignResult && (
            <div style={{ padding: '10px 14px', borderRadius: 8, background: studentAssignResult.ok ? '#fff3e0' : '#fef2f2', border: `1px solid ${studentAssignResult.ok ? '#ffcc80' : '#fecaca'}`, fontSize: 13, color: studentAssignResult.ok ? ORANGE : '#dc2626', marginBottom: 16 }}>
              {studentAssignResult.ok ? '✓ ' : '⚠️ '}{studentAssignResult.message}
            </div>
          )}

          <button onClick={handleStudentAssign} disabled={assigningStudent || !selectedStudent || !studentSelectedFees.length}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: assigningStudent || !selectedStudent || !studentSelectedFees.length ? '#ffcc80' : ORANGE, color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 13, fontWeight: 700, cursor: assigningStudent || !selectedStudent || !studentSelectedFees.length ? 'not-allowed' : 'pointer' }}>
            {assigningStudent ? 'Đang gán...' : selectedStudent ? `Gán cho ${selectedStudent.full_name} — T${parseInt(month)}/${year}` : 'Chọn học sinh trước'}
          </button>
        </div>
      )}

      {/* ===== TAB: YÊU CẦU ĐĂNG KÝ ===== */}
      {tab === 'registrations' && (
        <div style={{ background: '#fff', borderRadius: 10, padding: '20px 24px', border: '1px solid #ffe0b2', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>Yêu cầu đăng ký dịch vụ từ phụ huynh</h3>
            <div style={{ display: 'flex', gap: 6 }}>
              {[
                { value: 'pending',  label: 'Chờ duyệt' },
                { value: 'approved', label: 'Đã duyệt' },
                { value: 'rejected', label: 'Từ chối' },
              ].map(s => (
                <button key={s.value} onClick={() => setRegFilter(s.value)}
                  style={{ padding: '6px 14px', borderRadius: 20, border: `1.5px solid ${regFilter === s.value ? ORANGE : '#e5e7eb'}`, background: regFilter === s.value ? '#fff3e0' : '#fff', color: regFilter === s.value ? ORANGE : '#6b7280', fontSize: 12, fontWeight: regFilter === s.value ? 700 : 500, cursor: 'pointer' }}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {regLoading ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</div>
          ) : registrations.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#9ca3af', background: '#f9fafb', borderRadius: 8 }}>
              {regFilter === 'pending' ? 'Không có yêu cầu nào đang chờ duyệt' : 'Không có dữ liệu'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {registrations.map(r => (
                <div key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderRadius: 10, border: '1px solid #ffe0b2', background: '#fff8f0' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{r.student_name}</span>
                      <span style={{ fontSize: 11, color: '#9ca3af' }}>({r.class_name})</span>
                      <span style={{ fontSize: 11, color: '#6b7280' }}>— PH: {r.parent_name}</span>
                      {r.parent_phone && <span style={{ fontSize: 11, color: '#9ca3af' }}>{r.parent_phone}</span>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: ORANGE }}>{r.fee_name}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{formatCurrency(Number(r.amount))}</span>
                      <span style={{ fontSize: 11, color: '#6b7280' }}>T{r.month}/{r.year}</span>
                      {r.note && <span style={{ fontSize: 11, color: '#9ca3af', fontStyle: 'italic' }}>"{r.note}"</span>}
                    </div>
                  </div>

                  {regFilter === 'pending' && (
                    <div style={{ display: 'flex', gap: 8, marginLeft: 16 }}>
                      <button onClick={() => handleApprove(r.id)} disabled={processing === r.id}
                        style={{ padding: '7px 18px', borderRadius: 7, border: 'none', background: processing === r.id ? '#86efac' : '#16a34a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: processing === r.id ? 'not-allowed' : 'pointer' }}>
                        {processing === r.id ? '...' : '✓ Duyệt'}
                      </button>
                      <button onClick={() => handleReject(r.id)} disabled={processing === r.id}
                        style={{ padding: '7px 18px', borderRadius: 7, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 13, fontWeight: 700, cursor: processing === r.id ? 'not-allowed' : 'pointer' }}>
                        Từ chối
                      </button>
                    </div>
                  )}
                  {regFilter !== 'pending' && (
                    <span style={{ fontSize: 11, fontWeight: 700, color: regFilter === 'approved' ? '#16a34a' : '#dc2626', padding: '4px 10px', borderRadius: 20, background: regFilter === 'approved' ? '#dcfce7' : '#fef2f2' }}>
                      {regFilter === 'approved' ? '✓ Đã duyệt' : '✗ Từ chối'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Thu phí */}
      {payingFee && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.45)', padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h4 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: 0 }}>Thu phí học sinh</h4>
              <button onClick={() => setPayingFee(null)} style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} color="#6b7280" />
              </button>
            </div>

            <div style={{ background: '#fff8f0', borderRadius: 10, padding: '14px 16px', marginBottom: 16, border: '1px solid #ffe0b2' }}>
              {[
                { label: 'Học sinh', value: payingFee.student_name, bold: true },
                { label: 'Lớp',      value: payingFee.class_name },
                { label: 'Khoản thu',value: payingFee.fee_name },
                { label: 'Tháng',    value: `${payingFee.month}/${payingFee.year}` },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: '#6b7280' }}>{r.label}</span>
                  <span style={{ fontSize: 13, fontWeight: r.bold ? 700 : 400, color: '#111827' }}>{r.value}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #ffe0b2', paddingTop: 8, marginTop: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>Số tiền</span>
                <span style={{ fontSize: 18, fontWeight: 900, color: ORANGE }}>{formatCurrency(Number(payingFee.amount))}</span>
              </div>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Phương thức thanh toán</span>
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { value: 'cash', label: '💵 Tiền mặt' },
                  { value: 'bank_transfer', label: '🏦 Chuyển khoản' },
                  { value: 'qr_code', label: '📱 QR Code' },
                ].map(m => (
                  <button key={m.value} onClick={() => setPayMethod(m.value)}
                    style={{ flex: 1, padding: '8px 4px', borderRadius: 8, border: `1.5px solid ${payMethod === m.value ? ORANGE : '#e5e7eb'}`, background: payMethod === m.value ? '#fff3e0' : '#fff', color: payMethod === m.value ? ORANGE : '#374151', fontSize: 11, fontWeight: payMethod === m.value ? 700 : 500, cursor: 'pointer' }}>
                    {m.label}
                  </button>
                ))}
              </div>
            </label>

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setPayingFee(null)}
                style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                Hủy
              </button>
              <button onClick={confirmPayment} disabled={paying}
                style={{ flex: 2, padding: '10px', borderRadius: 8, border: 'none', background: paying ? '#ffcc80' : ORANGE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: paying ? 'not-allowed' : 'pointer' }}>
                {paying ? 'Đang xử lý...' : '✓ Xác nhận & In biên lai'}
              </button>
            </div>
          </div>
        </div>
      )}

      {receipt && (
        <PaymentReceipt payment={receipt} onClose={() => setReceipt(null)} />
      )}
    </div>
  )
}
