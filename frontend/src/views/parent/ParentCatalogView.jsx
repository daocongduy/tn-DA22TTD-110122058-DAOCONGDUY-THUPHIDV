import { useState, useEffect } from 'react'
import { CheckCircle, Clock, AlertCircle, BookOpen } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/format'

const BLUE = '#1565c0'

const REG_STATUS = {
  pending:  { label: 'Chờ duyệt', bg: '#fef9c3', color: '#ca8a04', icon: <Clock size={12} /> },
  approved: { label: 'Đã duyệt',  bg: '#dcfce7', color: '#16a34a', icon: <CheckCircle size={12} /> },
  rejected: { label: 'Từ chối',   bg: '#fef2f2', color: '#dc2626', icon: <AlertCircle size={12} /> },
}

export default function ParentCatalogView() {
  const [catalog, setCatalog] = useState([])
  const [children, setChildren] = useState([])
  const [catMonth, setCatMonth] = useState(String(new Date().getMonth() + 1).padStart(2, '0'))
  const [catYear, setCatYear] = useState(String(new Date().getFullYear()))
  const [loading, setLoading] = useState(false)
  const [registering, setRegistering] = useState(null)
  const [toast, setToast] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3500)
  }

  function fetchCatalog() {
    setLoading(true)
    Promise.all([
      apiClient.get(`/fee-registrations/catalog?month=${parseInt(catMonth)}&year=${catYear}`),
      apiClient.get('/parent/children'),
    ])
      .then(([res, c]) => {
        setCatalog(res.data ?? [])
        setChildren(c.data ?? [])
      })
      .catch(() => showToast('Lỗi tải danh mục', false))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchCatalog() }, [catMonth, catYear])

  async function handleRegister(item) {
    const key = `${item.student_id}-${item.fee_type_id}`
    setRegistering(key)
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
    const key = `${item.student_id}-${item.fee_type_id}`
    setRegistering(key)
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

  // Group by student
  const catalogByStudent = {}
  catalog.forEach(item => {
    if (!catalogByStudent[item.student_id]) catalogByStudent[item.student_id] = { required: [], optional: [] }
    if (item.is_required) catalogByStudent[item.student_id].required.push(item)
    else catalogByStudent[item.student_id].optional.push(item)
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? '#16a34a' : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>📋 DANH MỤC DỊCH VỤ</h1>

      {/* Picker */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <select value={catMonth} onChange={e => setCatMonth(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
            <option key={m} value={String(m).padStart(2, '0')}>Tháng {m}</option>
          ))}
        </select>
        <select value={catYear} onChange={e => setCatYear(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}>
          {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <span style={{ fontSize: 12, color: '#6b7280' }}>Tháng {parseInt(catMonth)}/{catYear}</span>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</div>
      ) : Object.keys(catalogByStudent).length === 0 ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af', background: '#fff', borderRadius: 10, border: '1px solid #dbeafe' }}>
          Chưa có danh mục dịch vụ nào cho tháng này
        </div>
      ) : Object.entries(catalogByStudent).map(([studentId, { required, optional }]) => {
        const studentName = catalog.find(c => String(c.student_id) === studentId)?.student_name
          || children.find(c => String(c.id) === studentId)?.full_name || 'Con'
        return (
          <div key={studentId} style={{ background: '#fff', borderRadius: 12, border: '1px solid #dbeafe', padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <p style={{ fontSize: 14, fontWeight: 800, color: '#111827', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              👧 {studentName}
            </p>

            {/* Bắt buộc */}
            {required.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', letterSpacing: 0.6, margin: '0 0 10px' }}>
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
                        <span style={{ fontSize: 15, fontWeight: 700, color: BLUE }}>{formatCurrency(Number(item.amount))}</span>
                        {item.assigned
                          ? <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#16a34a', padding: '4px 10px', borderRadius: 20, background: '#dcfce7' }}><CheckCircle size={12} /> Đã gán</span>
                          : <span style={{ fontSize: 11, color: '#9ca3af', padding: '4px 10px', borderRadius: 20, background: '#f3f4f6' }}>Chờ gán</span>
                        }
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tùy chọn */}
            {optional.length > 0 && (
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#e65100', textTransform: 'uppercase', letterSpacing: 0.6, margin: '0 0 10px' }}>
                  ⚙️ Dịch vụ tùy chọn — đăng ký theo nhu cầu
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {optional.map(item => {
                    const key = `${item.student_id}-${item.fee_type_id}`
                    const isLoading = registering === key
                    const st = item.reg_status ? REG_STATUS[item.reg_status] : null
                    return (
                      <div key={item.fee_type_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 10, border: `1.5px solid ${item.assigned ? '#bbf7d0' : item.reg_status === 'pending' ? '#fde68a' : item.reg_status === 'approved' ? '#bbf7d0' : '#e5e7eb'}`, background: item.assigned ? '#f0fdf4' : item.reg_status === 'pending' ? '#fffbeb' : '#fff' }}>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: 0 }}>{item.name}</p>
                          {item.description && <p style={{ fontSize: 11, color: '#6b7280', margin: '2px 0 0' }}>{item.description}</p>}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span style={{ fontSize: 15, fontWeight: 700, color: '#e65100' }}>{formatCurrency(Number(item.amount))}</span>
                          {item.assigned ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, color: '#16a34a', padding: '4px 10px', borderRadius: 20, background: '#dcfce7' }}>
                              <CheckCircle size={12} /> Đã gán
                            </span>
                          ) : st ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: st.bg, color: st.color }}>
                              {st.icon} {st.label}
                              {item.reg_status === 'pending' && (
                                <button onClick={() => handleCancel(item)} disabled={isLoading}
                                  style={{ marginLeft: 8, background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 11, fontWeight: 700, padding: 0 }}>
                                  Hủy
                                </button>
                              )}
                            </span>
                          ) : (
                            <button onClick={() => handleRegister(item)} disabled={isLoading}
                              style={{ padding: '7px 18px', borderRadius: 8, border: 'none', background: isLoading ? '#fed7aa' : '#e65100', color: '#fff', fontSize: 13, fontWeight: 700, cursor: isLoading ? 'not-allowed' : 'pointer' }}>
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
          </div>
        )
      })}

      <div style={{ background: '#eff6ff', borderRadius: 10, padding: '12px 16px', fontSize: 12, color: '#1e40af', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <BookOpen size={14} style={{ flexShrink: 0, marginTop: 1 }} />
        Sau khi đăng ký, nhân viên nhà trường sẽ xem xét và xác nhận. Bạn sẽ nhận thông báo khi được duyệt.
      </div>
    </div>
  )
}
