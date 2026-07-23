import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, Clock, AlertCircle, BookOpen } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/format'

const BLUE = '#1565c0'

const TABS = [
  { id: 'fees',    label: 'Lịch sử học phí' },
  { id: 'catalog', label: 'Danh mục dịch vụ' },
]

function groupFeesByMonth(fees) {
  const map = {}
  fees.forEach(f => {
    const key = `${f.year}-${String(f.month).padStart(2, '0')}`
    if (!map[key]) map[key] = { month: f.month, year: f.year, key, items: [], total: 0, allPaid: true }
    map[key].items.push(f)
    map[key].total += Number(f.amount || 0)
    if (f.status !== 'paid') map[key].allPaid = false
  })
  return Object.values(map).sort((a, b) => b.key.localeCompare(a.key))
}

export default function ParentFeesView() {
  const [tab, setTab] = useState('fees')
  const [children, setChildren] = useState([])
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterChild, setFilterChild] = useState('')
  const [filterYear, setFilterYear] = useState('2026')

  // Catalog state
  const [catalog, setCatalog] = useState([])
  const [catMonth, setCatMonth] = useState(String(new Date().getMonth() + 1).padStart(2, '0'))
  const [catYear, setCatYear] = useState(String(new Date().getFullYear()))
  const [catLoading, setCatLoading] = useState(false)
  const [registering, setRegistering] = useState(null) // fee_type_id đang xử lý
  const [toast, setToast] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3500)
  }

  useEffect(() => {
    Promise.all([apiClient.get('/parent/fees'), apiClient.get('/parent/children')])
      .then(([f, c]) => {
        setFees(f.data ?? [])
        setChildren(c.data ?? [])
        if (c.data?.length > 0) setFilterChild(c.data[0].full_name)
      }).finally(() => setLoading(false))
  }, [])

  function fetchCatalog() {
    setCatLoading(true)
    apiClient.get(`/fee-registrations/catalog?month=${parseInt(catMonth)}&year=${catYear}`)
      .then(res => setCatalog(res.data ?? []))
      .catch(() => showToast('Lỗi tải danh mục', false))
      .finally(() => setCatLoading(false))
  }

  useEffect(() => {
    if (tab === 'catalog') fetchCatalog()
  }, [tab, catMonth, catYear])

  async function handleRegister(item) {
    setRegistering(`${item.student_id}-${item.fee_type_id}`)
    try {
      await apiClient.post('/fee-registrations/register', {
        student_id: item.student_id,
        fee_type_id: item.fee_type_id,
        month: parseInt(catMonth),
        year: parseInt(catYear),
      })
      showToast('Đã gửi yêu cầu. Nhân viên sẽ xác nhận sớm.')
      fetchCatalog()
    } catch (e) {
      showToast(e?.message || 'Lỗi đăng ký', false)
    } finally { setRegistering(null) }
  }

  async function handleCancel(item) {
    setRegistering(`${item.student_id}-${item.fee_type_id}`)
    try {
      await apiClient.post('/fee-registrations/cancel', {
        student_id: item.student_id,
        fee_type_id: item.fee_type_id,
        month: parseInt(catMonth),
        year: parseInt(catYear),
      })
      showToast('Đã hủy đăng ký')
      fetchCatalog()
    } catch (e) {
      showToast(e?.message || 'Lỗi hủy', false)
    } finally { setRegistering(null) }
  }

  const filtered = fees.filter(f => {
    const matchChild = !filterChild || f.student_name === filterChild
    const matchYear = !filterYear || String(f.year) === filterYear
    return matchChild && matchYear
  })
  const grouped = groupFeesByMonth(filtered)
  const feeTypeNames = [...new Set(filtered.map(f => f.fee_name).filter(Boolean))]
  const totalAll  = filtered.reduce((s, f) => s + Number(f.amount || 0), 0)
  const totalPaid = filtered.filter(f => f.status === 'paid').reduce((s, f) => s + Number(f.amount || 0), 0)
  const totalDebt = totalAll - totalPaid
  const paidRate  = totalAll > 0 ? (totalPaid / totalAll * 100).toFixed(1) : '0'

  // Group catalog by student
  const catalogByStudent = {}
  catalog.forEach(item => {
    if (!catalogByStudent[item.student_id]) catalogByStudent[item.student_id] = { required: [], optional: [] }
    if (item.is_required) catalogByStudent[item.student_id].required.push(item)
    else catalogByStudent[item.student_id].optional.push(item)
  })

  const REG_STATUS = {
    pending:  { label: 'Chờ duyệt', bg: '#fef9c3', color: '#ca8a04', icon: <Clock size={12} /> },
    approved: { label: 'Đã duyệt',  bg: '#dcfce7', color: '#16a34a', icon: <CheckCircle size={12} /> },
    rejected: { label: 'Từ chối',   bg: '#fef2f2', color: '#dc2626', icon: <AlertCircle size={12} /> },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? '#16a34a' : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>2. HỌC PHÍ</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '2px solid #dbeafe' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t.id ? 700 : 500, color: tab === t.id ? BLUE : '#6b7280', borderBottom: tab === t.id ? `2px solid ${BLUE}` : '2px solid transparent', marginBottom: -2 }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ===== TAB: LỊCH SỬ ===== */}
      {tab === 'fees' && (
        <>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>Chọn con</span>
              <select value={filterChild} onChange={e => setFilterChild(e.target.value)}
                style={{ padding: '7px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#374151', minWidth: 160 }}>
                <option value="">Tất cả</option>
                {children.map(c => <option key={c.id} value={c.full_name}>{c.full_name}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>Năm học</span>
              <select value={filterYear} onChange={e => setFilterYear(e.target.value)}
                style={{ padding: '7px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#374151' }}>
                <option value="2026">2025 - 2026</option>
                <option value="2025">2024 - 2025</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            {[
              { label: 'Tổng phải thu', value: formatCurrency(totalAll),  color: '#dc2626' },
              { label: 'Đã thanh toán', value: formatCurrency(totalPaid), color: '#16a34a' },
              { label: 'Còn phải thu',  value: formatCurrency(totalDebt), color: '#f59e0b' },
            ].map(s => (
              <div key={s.label} style={{ background: '#fff', borderRadius: 10, padding: '14px 20px', flex: 1, border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>{s.label}</p>
                <p style={{ fontSize: 20, fontWeight: 900, color: s.color, margin: 0 }}>{s.value}</p>
              </div>
            ))}
            <div style={{ background: '#fff', borderRadius: 10, padding: '14px 20px', flex: 1, border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>Tỷ lệ</p>
              <p style={{ fontSize: 20, fontWeight: 900, color: BLUE, margin: '0 0 6px' }}>{paidRate}%</p>
              <div style={{ height: 5, background: '#dbeafe', borderRadius: 3 }}>
                <div style={{ height: '100%', width: `${paidRate}%`, background: '#16a34a', borderRadius: 3 }} />
              </div>
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #dbeafe', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#eff6ff', borderBottom: '1px solid #dbeafe' }}>
                  {['Tháng', ...( feeTypeNames.length > 0 ? feeTypeNames : ['Học phí']), 'Tổng', 'Trạng thái', 'Thao tác'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: h === 'Tháng' ? 'left' : 'right', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={10} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
                ) : grouped.length === 0 ? (
                  <tr><td colSpan={10} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Chưa có dữ liệu học phí</td></tr>
                ) : grouped.map(g => {
                  const feeMap = {}
                  g.items.forEach(f => { feeMap[f.fee_name] = Number(f.amount || 0) })
                  const cols = feeTypeNames.length > 0 ? feeTypeNames : ['Học phí']
                  return (
                    <tr key={g.key} style={{ borderBottom: '1px solid #f3f4f6' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#eff6ff'}
                      onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                    >
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: '#374151' }}>{String(g.month).padStart(2,'0')}/{g.year}</td>
                      {cols.map(name => (
                        <td key={name} style={{ padding: '10px 14px', textAlign: 'right', color: '#374151' }}>
                          {feeMap[name] ? formatCurrency(feeMap[name]) : '—'}
                        </td>
                      ))}
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: '#111827' }}>{formatCurrency(g.total)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                        <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: g.allPaid ? '#dcfce7' : '#fef2f2', color: g.allPaid ? '#16a34a' : '#dc2626' }}>
                          {g.allPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                        {!g.allPaid && (
                          <Link to="/parent/payment" style={{ padding: '5px 14px', borderRadius: 6, background: BLUE, color: '#fff', fontSize: 12, fontWeight: 700, textDecoration: 'none', display: 'inline-block' }}>
                            Thanh toán
                          </Link>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ===== TAB: DANH MỤC DỊCH VỤ ===== */}
      {tab === 'catalog' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Month/Year picker */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <select value={catMonth} onChange={e => setCatMonth(e.target.value)}
              style={{ padding: '7px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={String(m).padStart(2,'0')}>Tháng {m}</option>
              ))}
            </select>
            <select value={catYear} onChange={e => setCatYear(e.target.value)}
              style={{ padding: '7px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}>
              {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <span style={{ fontSize: 12, color: '#6b7280' }}>— Đăng ký dịch vụ cho tháng {parseInt(catMonth)}/{catYear}</span>
          </div>

          {catLoading ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</div>
          ) : Object.keys(catalogByStudent).length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#9ca3af', background: '#fff', borderRadius: 10, border: '1px solid #dbeafe' }}>
              Chưa có danh mục dịch vụ nào
            </div>
          ) : Object.entries(catalogByStudent).map(([studentId, { required, optional }]) => {
            const studentName = catalog.find(c => String(c.student_id) === studentId)?.student_name
              || children.find(c => String(c.id) === studentId)?.full_name || 'Con'
            return (
              <div key={studentId}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#374151', margin: '0 0 10px' }}>
                  👧 {studentName}
                </p>

                {/* Khoản bắt buộc */}
                {required.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', letterSpacing: 0.5, margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 6 }}>
                      🔒 Khoản phí bắt buộc
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {required.map(item => (
                        <div key={item.fee_type_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 10, border: '1px solid #dbeafe', background: item.assigned ? '#f0fdf4' : '#eff6ff' }}>
                          <div>
                            <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: 0 }}>{item.name}</p>
                            {item.description && <p style={{ fontSize: 11, color: '#6b7280', margin: '2px 0 0' }}>{item.description}</p>}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{ fontSize: 14, fontWeight: 700, color: BLUE }}>{formatCurrency(Number(item.amount))}</span>
                            {item.assigned
                              ? <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#16a34a' }}><CheckCircle size={13} /> Đã gán</span>
                              : <span style={{ fontSize: 11, color: '#9ca3af' }}>Chờ gán</span>
                            }
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Khoản tùy chọn */}
                {optional.length > 0 && (
                  <div>
                    <p style={{ fontSize: 11, fontWeight: 700, color: '#e65100', textTransform: 'uppercase', letterSpacing: 0.5, margin: '0 0 8px' }}>
                      ⚙️ Dịch vụ tùy chọn — đăng ký theo nhu cầu
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {optional.map(item => {
                        const key = `${item.student_id}-${item.fee_type_id}`
                        const isLoading = registering === key
                        const st = item.reg_status ? REG_STATUS[item.reg_status] : null
                        return (
                          <div key={item.fee_type_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 10, border: `1px solid ${item.assigned ? '#bbf7d0' : item.reg_status === 'pending' ? '#fde68a' : '#e5e7eb'}`, background: item.assigned ? '#f0fdf4' : item.reg_status === 'pending' ? '#fffbeb' : '#fff' }}>
                            <div>
                              <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: 0 }}>{item.name}</p>
                              {item.description && <p style={{ fontSize: 11, color: '#6b7280', margin: '2px 0 0' }}>{item.description}</p>}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <span style={{ fontSize: 14, fontWeight: 700, color: '#e65100' }}>{formatCurrency(Number(item.amount))}</span>
                              {item.assigned ? (
                                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#16a34a' }}><CheckCircle size={13} /> Đã gán</span>
                              ) : st ? (
                                <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: st.bg, color: st.color }}>
                                  {st.icon} {st.label}
                                  {item.reg_status === 'pending' && (
                                    <button onClick={() => handleCancel(item)} disabled={isLoading}
                                      style={{ marginLeft: 6, background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: 0 }}>
                                      Hủy
                                    </button>
                                  )}
                                </span>
                              ) : (
                                <button onClick={() => handleRegister(item)} disabled={isLoading}
                                  style={{ padding: '6px 14px', borderRadius: 7, border: 'none', background: isLoading ? '#fed7aa' : '#e65100', color: '#fff', fontSize: 12, fontWeight: 700, cursor: isLoading ? 'not-allowed' : 'pointer' }}>
                                  {isLoading ? '...' : 'Đăng ký'}
                                </button>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
                <hr style={{ border: 'none', borderTop: '1px solid #f3f4f6', margin: '16px 0 0' }} />
              </div>
            )
          })}

          <div style={{ background: '#eff6ff', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#1e40af' }}>
            <BookOpen size={13} style={{ display: 'inline', marginRight: 6 }} />
            Sau khi đăng ký, nhân viên nhà trường sẽ xem xét và xác nhận. Bạn sẽ nhận thông báo khi được duyệt.
          </div>
        </div>
      )}
    </div>
  )
}
