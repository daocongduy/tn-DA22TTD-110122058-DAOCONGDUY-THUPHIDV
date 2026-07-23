import { useState, useEffect } from 'react'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/format'

const BLUE = '#1565c0'

export default function ParentPaymentView() {
  const [children, setChildren] = useState([])
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedChild, setSelectedChild] = useState(null)
  const [selectedFee, setSelectedFee] = useState(null)
  const [payMethod, setPayMethod] = useState('bank_transfer')
  const [paying, setPaying] = useState(false)
  const [toast, setToast] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3500)
  }

  useEffect(() => {
    Promise.all([apiClient.get('/parent/children'), apiClient.get('/parent/fees')])
      .then(([c, f]) => {
        const kids = c.data ?? []
        const allFees = f.data ?? []
        setChildren(kids)
        setFees(allFees)
        if (kids.length > 0) {
          setSelectedChild(kids[0])
          const unpaid = allFees.find(fee => fee.student_name === kids[0].full_name && fee.status !== 'paid')
          setSelectedFee(unpaid || null)
        }
      }).finally(() => setLoading(false))
  }, [])

  // Khi đổi con
  function handleChildChange(child) {
    setSelectedChild(child)
    const unpaid = fees.find(f => f.student_name === child.full_name && f.status !== 'paid')
    setSelectedFee(unpaid || null)
  }

  const unpaidFees = fees.filter(f => selectedChild && f.student_name === selectedChild.full_name && f.status !== 'paid')
  const totalDebt = unpaidFees.reduce((s, f) => s + Number(f.amount || 0), 0)
  const lateFee = 0 // phí phạt (có thể tính sau)
  const totalPayment = totalDebt + lateFee

  const initials = selectedChild?.full_name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'HS'
  const transferContent = selectedChild
    ? `HP${new Date().getMonth() + 1}${new Date().getFullYear()} - ${selectedChild.full_name} - Lớp ${selectedChild.class_name}`
    : ''

  async function handlePay() {
    if (!selectedFee && unpaidFees.length === 0) {
      showToast('Không có khoản phí cần đóng', false)
      return
    }
    setPaying(true)
    try {
      // Tạo payment cho tất cả khoản chưa đóng
      const feeToProcess = selectedFee || unpaidFees[0]
      await apiClient.post('/payments', {
        student_fee_id: feeToProcess.id,
        amount: Number(feeToProcess.amount),
        payment_method: payMethod,
        note: transferContent,
      })
      showToast('Đã gửi yêu cầu thanh toán! Nhà trường sẽ xác nhận sớm.')
    } catch (e) {
      showToast(e?.message || 'Lỗi thanh toán', false)
    } finally { setPaying(false) }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#eff6ff' : '#fef2f2', border: `1px solid ${toast.ok ? '#bfdbfe' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? BLUE : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>3. THANH TOÁN HỌC PHÍ</h1>

      {/* Chọn con nếu có nhiều */}
      {children.length > 1 && (
        <div style={{ display: 'flex', gap: 8 }}>
          {children.map(c => (
            <button key={c.id} onClick={() => handleChildChange(c)}
              style={{ padding: '7px 16px', borderRadius: 8, border: `1.5px solid ${selectedChild?.id === c.id ? BLUE : '#e5e7eb'}`, background: selectedChild?.id === c.id ? BLUE : '#fff', color: selectedChild?.id === c.id ? '#fff' : '#374151', fontSize: 13, fontWeight: selectedChild?.id === c.id ? 700 : 500, cursor: 'pointer' }}>
              {c.full_name}
            </button>
          ))}
        </div>
      )}

      {/* Top: thông tin con + số tiền còn lại */}
      <div style={{ background: '#fff', borderRadius: 12, padding: '18px 24px', border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#dbeafe', border: `3px solid ${BLUE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 900, color: BLUE, flexShrink: 0 }}>
            {initials}
          </div>
          <div>
            <p style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: '0 0 3px' }}>{selectedChild?.full_name || '—'}</p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
              Lớp {selectedChild?.class_name} — {selectedChild?.class_name ? 'Mầm non Hoa Sen' : '—'}
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 4px' }}>Còn phải thanh toán</p>
          <p style={{ fontSize: 24, fontWeight: 900, color: '#dc2626', margin: 0 }}>{formatCurrency(totalDebt)}</p>
        </div>
      </div>

      {totalDebt === 0 ? (
        <div style={{ background: '#f0fdf4', borderRadius: 12, padding: '24px', textAlign: 'center', border: '1px solid #bbf7d0' }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#16a34a', margin: '0 0 6px' }}>✓ Đã đóng đầy đủ học phí!</p>
          <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Không có khoản phí nào cần thanh toán.</p>
        </div>
      ) : (
        <>
          {/* 2 cột: Thông tin TT + Phương thức */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

            {/* Left: Thông tin thanh toán */}
            <div style={{ background: '#fff', borderRadius: 12, padding: '20px 24px', border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: '0 0 16px' }}>Thông tin thanh toán</h3>

              {/* Chọn tháng cần thanh toán */}
              {unpaidFees.length > 1 && (
                <div style={{ marginBottom: 14 }}>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 6px' }}>Chọn khoản cần thanh toán:</p>
                  <select value={selectedFee?.id || ''} onChange={e => setSelectedFee(unpaidFees.find(f => String(f.id) === e.target.value) || null)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}
                    onFocus={e => e.target.style.borderColor = BLUE}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  >
                    {unpaidFees.map(f => (
                      <option key={f.id} value={f.id}>{f.fee_name} — T{f.month}/{f.year}</option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[
                  { label: 'Tháng cần thanh toán', value: selectedFee ? `${String(selectedFee.month).padStart(2,'0')}/${selectedFee.year}` : `${new Date().getMonth()+1}/${new Date().getFullYear()}` },
                  { label: 'Tổng tiền cần thanh toán', value: formatCurrency(selectedFee ? Number(selectedFee.amount) : totalDebt) },
                  { label: 'Phí phạt (nếu có)', value: formatCurrency(lateFee) },
                ].map((r, i) => (
                  <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                    <span style={{ fontSize: 13, color: '#6b7280' }}>{r.label}</span>
                    <span style={{ fontSize: 13, color: '#374151' }}>{r.value}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0' }}>
                  <span style={{ fontSize: 14, fontWeight: 800, color: '#111827' }}>Tổng thanh toán</span>
                  <span style={{ fontSize: 16, fontWeight: 900, color: '#111827' }}>{formatCurrency(selectedFee ? Number(selectedFee.amount) + lateFee : totalPayment)}</span>
                </div>
              </div>
            </div>

            {/* Right: Phương thức thanh toán */}
            <div style={{ background: '#fff', borderRadius: 12, padding: '20px 24px', border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: '0 0 16px' }}>Phương thức thanh toán</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* Chuyển khoản */}
                <label style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', borderRadius: 10, border: `1.5px solid ${payMethod === 'bank_transfer' ? BLUE : '#e5e7eb'}`, background: payMethod === 'bank_transfer' ? '#eff6ff' : '#fff', transition: 'all 0.15s' }}
                    onClick={() => setPayMethod('bank_transfer')}>
                    <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${payMethod === 'bank_transfer' ? BLUE : '#d1d5db'}`, background: payMethod === 'bank_transfer' ? BLUE : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                      {payMethod === 'bank_transfer' && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }} />}
                    </div>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>Chuyển khoản ngân hàng</p>
                      {payMethod === 'bank_transfer' && (
                        <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.7 }}>
                          <p style={{ margin: 0 }}>Ngân hàng: Vietcombank</p>
                          <p style={{ margin: 0 }}>Số tài khoản: 1234 5678 9999</p>
                          <p style={{ margin: 0 }}>Chủ tài khoản: Mầm non Hoa Sen</p>
                        </div>
                      )}
                    </div>
                  </div>
                </label>

                {/* Ví điện tử */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 10, border: `1.5px solid ${payMethod === 'qr_code' ? BLUE : '#e5e7eb'}`, background: payMethod === 'qr_code' ? '#eff6ff' : '#fff', cursor: 'pointer', transition: 'all 0.15s' }}
                  onClick={() => setPayMethod('qr_code')}>
                  <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${payMethod === 'qr_code' ? BLUE : '#d1d5db'}`, background: payMethod === 'qr_code' ? BLUE : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {payMethod === 'qr_code' && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }} />}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Ví điện tử (Momo, ZaloPay, VNPay)</span>
                </div>

                {/* Thẻ ATM */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 10, border: `1.5px solid ${payMethod === 'other' ? BLUE : '#e5e7eb'}`, background: payMethod === 'other' ? '#eff6ff' : '#fff', cursor: 'pointer', transition: 'all 0.15s' }}
                  onClick={() => setPayMethod('other')}>
                  <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${payMethod === 'other' ? BLUE : '#d1d5db'}`, background: payMethod === 'other' ? BLUE : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {payMethod === 'other' && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }} />}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Thẻ ATM / Thẻ quốc tế</span>
                </div>
              </div>
            </div>
          </div>

          {/* Nội dung chuyển khoản + nút xác nhận */}
          <div style={{ background: '#fff', borderRadius: 12, padding: '18px 24px', border: '1px solid #dbeafe', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: BLUE, margin: '0 0 4px' }}>Nội dung chuyển khoản</p>
              <p style={{ fontSize: 13, color: '#374151', margin: 0, fontFamily: 'monospace', background: '#f8faff', padding: '6px 12px', borderRadius: 6, border: '1px solid #dbeafe' }}>
                {transferContent || 'HP052026 - Nguyễn Hoàng An - Lớp Lá 1'}
              </p>
            </div>
            <button onClick={handlePay} disabled={paying}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 28px', borderRadius: 10, border: 'none', background: paying ? '#bfdbfe' : BLUE, color: '#fff', fontSize: 14, fontWeight: 700, cursor: paying ? 'not-allowed' : 'pointer', boxShadow: '0 4px 14px rgba(21,101,192,0.35)', whiteSpace: 'nowrap', flexShrink: 0 }}>
              🔒 {paying ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
