import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Bell, BellRing } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatCurrency, formatDate } from '../../utils/format'

const GREEN = '#2e7d32'
const PAGE_SIZE = 10

const STATUS_LABEL = { pending: 'Chờ đóng', overdue: 'Quá hạn', paid: 'Đã đóng', partial: 'Một phần' }
const STATUS_STYLE = {
  pending: { bg: '#fff7ed', color: '#ea580c' },
  overdue: { bg: '#fef2f2', color: '#dc2626' },
  paid: { bg: '#dcfce7', color: GREEN },
  partial: { bg: '#dbeafe', color: '#2563eb' },
}

export default function SchoolPaymentsView() {
  const [debtList, setDebtList] = useState([])
  const [studentFees, setStudentFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('debt')
  const [page, setPage] = useState(1)
  const [reminding, setReminding] = useState(null)
  const [remindingAll, setRemindingAll] = useState(false)
  const [toast, setToast] = useState(null)
  const [month, setMonth] = useState(String(new Date().getMonth() + 1).padStart(2, '0'))
  const [year, setYear] = useState(String(new Date().getFullYear()))

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  function fetchDebt() {
    setLoading(true)
    apiClient.get('/debt')
      .then(res => setDebtList(res.data ?? []))
      .catch(() => showToast('Lỗi tải dữ liệu', false))
      .finally(() => setLoading(false))
  }

  function fetchStudentFees() {
    setLoading(true)
    apiClient.get(`/student-fees?month=${parseInt(month)}&year=${year}`)
      .then(res => setStudentFees(res.data ?? []))
      .catch(() => showToast('Lỗi tải dữ liệu', false))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (tab === 'debt') fetchDebt()
    else fetchStudentFees()
  }, [tab, month, year])

  async function remind(parentId, parentName) {
    setReminding(parentId)
    try {
      await apiClient.post(`/debt/${parentId}/remind`)
      showToast(`Đã gửi nhắc nhở đến ${parentName}`)
    } catch (e) {
      showToast(e?.message || 'Lỗi gửi nhắc nhở', false)
    } finally { setReminding(null) }
  }

  async function remindAll() {
    setRemindingAll(true)
    try {
      const res = await apiClient.post('/debt/remind-all')
      showToast(res.message)
    } catch (e) {
      showToast(e?.message || 'Lỗi', false)
    } finally { setRemindingAll(false) }
  }

  async function markPaid(id) {
    try {
      await apiClient.put(`/student-fees/${id}`, { status: 'paid' })
      showToast('Đã đánh dấu đã thu')
      fetchStudentFees()
    } catch { showToast('Lỗi', false) }
  }

  const totalDebt = debtList.reduce((s, r) => s + Number(r.total_debt || 0), 0)
  const totalPaid = studentFees.filter(f => f.status === 'paid').reduce((s, f) => s + Number(f.amount || 0), 0)
  const totalPending = studentFees.filter(f => f.status !== 'paid').reduce((s, f) => s + Number(f.amount || 0), 0)
  const paidRate = (totalPaid + totalPending) > 0 ? Math.round(totalPaid / (totalPaid + totalPending) * 100) : 0

  const paged = debtList.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalPages = Math.ceil(debtList.length / PAGE_SIZE)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? GREEN : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>6. QUẢN LÝ THU PHÍ</h1>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select value={month} onChange={e => setMonth(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12, outline: 'none', background: '#fff' }}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
              <option key={m} value={String(m).padStart(2, '0')}>T{m}</option>
            ))}
          </select>
          <select value={year} onChange={e => setYear(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12, outline: 'none', background: '#fff' }}>
            {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ background: GREEN, borderRadius: 10, padding: '14px 20px', flex: 1, boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)', margin: '0 0 4px' }}>Tổng thu tháng</p>
          <p style={{ fontSize: 20, fontWeight: 900, color: '#fff', margin: 0 }}>{formatCurrency(totalPaid)}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '14px 20px', flex: 1, border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>Còn phải thu</p>
          <p style={{ fontSize: 20, fontWeight: 900, color: '#dc2626', margin: 0 }}>{formatCurrency(totalPending)}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '14px 20px', flex: 1, border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>Tổng công nợ</p>
          <p style={{ fontSize: 20, fontWeight: 900, color: '#ea580c', margin: 0 }}>{formatCurrency(totalDebt)}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '14px 20px', flex: 1, border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>Tỷ lệ thu</p>
          <p style={{ fontSize: 20, fontWeight: 900, color: GREEN, margin: 0 }}>{paidRate}%</p>
          <div style={{ marginTop: 6, height: 4, background: '#e5e7eb', borderRadius: 2 }}>
            <div style={{ height: '100%', width: `${paidRate}%`, background: GREEN, borderRadius: 2 }} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #e5e7eb' }}>
        {[
          { id: 'debt', label: 'Danh sách công nợ' },
          { id: 'fees', label: 'Chi tiết khoản thu' },
        ].map(t => (
          <button key={t.id} onClick={() => { setTab(t.id); setPage(1) }}
            style={{ padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t.id ? 700 : 500, color: tab === t.id ? GREEN : '#6b7280', borderBottom: tab === t.id ? `2px solid ${GREEN}` : '2px solid transparent', marginBottom: -2 }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Công nợ */}
      {tab === 'debt' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={remindAll} disabled={remindingAll || debtList.length === 0}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#ea580c', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: remindingAll || debtList.length === 0 ? 'not-allowed' : 'pointer', opacity: debtList.length === 0 ? 0.5 : 1 }}>
              <BellRing size={15} />
              {remindingAll ? 'Đang gửi...' : `Nhắc nhở tất cả (${debtList.length})`}
            </button>
          </div>

          <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e8f5e9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                  {['Học sinh', 'Lớp', 'Phụ huynh', 'SĐT', 'Số khoản', 'Tổng nợ', 'Quá hạn', 'Hành động'].map(h => (
                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
                ) : paged.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Không có công nợ</td></tr>
                ) : paged.map((r, i) => (
                  <tr key={r.student_id} style={{ borderBottom: '1px solid #f3f4f6' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                    onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                  >
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{r.student_name}</td>
                    <td style={{ padding: '10px 12px', color: '#6b7280' }}>{r.class_name}</td>
                    <td style={{ padding: '10px 12px', color: '#374151' }}>{r.parent_name}</td>
                    <td style={{ padding: '10px 12px', color: '#6b7280' }}>{r.parent_phone || '—'}</td>
                    <td style={{ padding: '10px 12px', color: '#374151' }}>{r.debt_count} khoản</td>
                    <td style={{ padding: '10px 12px', fontWeight: 700, color: '#dc2626' }}>{formatCurrency(Number(r.total_debt))}</td>
                    <td style={{ padding: '10px 12px' }}>
                      {Number(r.days_overdue) > 0
                        ? <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: '#fef2f2', color: '#dc2626' }}>{r.days_overdue} ngày</span>
                        : <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: '#fff7ed', color: '#ea580c' }}>Chưa quá hạn</span>
                      }
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <button onClick={() => remind(r.parent_id, r.parent_name)} disabled={reminding === r.parent_id}
                        style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 6, border: `1px solid #bbf7d0`, background: '#f0fdf4', cursor: reminding === r.parent_id ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 600, color: GREEN }}>
                        <Bell size={12} />
                        {reminding === r.parent_id ? '...' : 'Nhắc'}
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
                    style={{ width: 28, height: 28, borderRadius: 6, border: p === page ? 'none' : '1px solid #e5e7eb', background: p === page ? GREEN : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 12 }}>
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
        </>
      )}

      {/* Tab: Chi tiết khoản thu */}
      {tab === 'fees' && (
        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e8f5e9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                {['Học sinh', 'Lớp', 'Khoản thu', 'Số tiền', 'Hạn đóng', 'Trạng thái', 'Hành động'].map(h => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
              ) : studentFees.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Chưa có khoản thu nào tháng này</td></tr>
              ) : studentFees.map((f, i) => {
                const st = STATUS_STYLE[f.status] || { bg: '#f3f4f6', color: '#6b7280' }
                return (
                  <tr key={f.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                    onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                  >
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{f.student_name}</td>
                    <td style={{ padding: '10px 12px', color: '#6b7280' }}>{f.class_name}</td>
                    <td style={{ padding: '10px 12px', color: '#374151' }}>{f.fee_name}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 700, color: '#111827' }}>{formatCurrency(Number(f.amount))}</td>
                    <td style={{ padding: '10px 12px', color: '#6b7280' }}>{formatDate(f.due_date)}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: st.bg, color: st.color }}>
                        {STATUS_LABEL[f.status] || f.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      {f.status !== 'paid' && (
                        <button onClick={() => markPaid(f.id)}
                          style={{ padding: '5px 10px', borderRadius: 6, border: `1px solid #bbf7d0`, background: '#f0fdf4', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: GREEN }}>
                          Đánh dấu đã thu
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
