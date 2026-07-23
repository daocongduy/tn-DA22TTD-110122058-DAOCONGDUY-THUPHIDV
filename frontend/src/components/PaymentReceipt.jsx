import { X, Printer, Download } from 'lucide-react'
import { formatCurrency, formatDate } from '../utils/format'

const METHOD_LABEL = {
  bank_transfer: 'Chuyển khoản',
  cash: 'Tiền mặt',
  qr_code: 'Mã QR',
  check: 'Séc',
  other: 'Khác',
}

export default function PaymentReceipt({ payment, school, onClose }) {
  if (!payment) return null

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    // Sử dụng window.print() với CSS @media print
    // Hoặc tích hợp thư viện jsPDF/html2pdf nếu cần
    window.print()
  }

  return (
    <>
      {/* Overlay */}
      <div 
        style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.5)' }}
        onClick={onClose}
      />

      {/* Modal */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 101, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div style={{ background: '#fff', borderRadius: 12, width: '100%', maxWidth: 800, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
          
          {/* Header actions - ẩn khi in */}
          <div className="no-print" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid #e5e7eb' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', margin: 0 }}>Biên lai thanh toán</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handlePrint}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#374151' }}>
                <Printer size={16} /> In
              </button>
              <button onClick={handleDownloadPDF}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: 'none', background: '#1565c0', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
                <Download size={16} /> Tải PDF
              </button>
              <button onClick={onClose}
                style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} color="#6b7280" />
              </button>
            </div>
          </div>

          {/* Receipt content */}
          <div id="receipt-content" style={{ padding: '32px 40px' }}>
            
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: 32, borderBottom: '2px solid #1565c0', paddingBottom: 20 }}>
              <h1 style={{ fontSize: 28, fontWeight: 900, color: '#1565c0', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 1 }}>
                Biên lai thanh toán
              </h1>
              <p style={{ fontSize: 14, color: '#6b7280', margin: 0 }}>Mã giao dịch: <strong>{payment.transaction_id}</strong></p>
            </div>

            {/* School info */}
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: '0 0 12px' }}>
                {school?.name || 'Trường Mầm Non ABC'}
              </h2>
              <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.8 }}>
                <p style={{ margin: '4px 0' }}><strong>Địa chỉ:</strong> {school?.address || '123 Đường ABC, Quận 1, TP.HCM'}</p>
                <p style={{ margin: '4px 0' }}><strong>Điện thoại:</strong> {school?.phone || '028-1234567'}</p>
                <p style={{ margin: '4px 0' }}><strong>Email:</strong> {school?.email || 'truong@abc.edu.vn'}</p>
              </div>
            </div>

            {/* Payment info */}
            <div style={{ background: '#f9fafb', borderRadius: 12, padding: 20, marginBottom: 24 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px', fontWeight: 600, textTransform: 'uppercase' }}>Học sinh</p>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: 0 }}>{payment.student_name}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px', fontWeight: 600, textTransform: 'uppercase' }}>Ngày thanh toán</p>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: 0 }}>{formatDate(payment.payment_date)}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px', fontWeight: 600, textTransform: 'uppercase' }}>Khoản thu</p>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: 0 }}>{payment.fee_name}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px', fontWeight: 600, textTransform: 'uppercase' }}>Tháng/Năm</p>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: 0 }}>Tháng {payment.month}/{payment.year}</p>
                </div>
              </div>
            </div>

            {/* Amount table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 24 }}>
              <thead>
                <tr style={{ background: '#f3f4f6', borderBottom: '2px solid #e5e7eb' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Nội dung</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Số tiền</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '16px', fontSize: 14, color: '#374151' }}>
                    {payment.fee_name} - Tháng {payment.month}/{payment.year}
                    {payment.note && <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>{payment.note}</div>}
                  </td>
                  <td style={{ padding: '16px', fontSize: 16, fontWeight: 700, color: '#111827', textAlign: 'right' }}>
                    {formatCurrency(Number(payment.amount))}
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr style={{ background: '#eff6ff', borderTop: '2px solid #1565c0' }}>
                  <td style={{ padding: '16px', fontSize: 15, fontWeight: 700, color: '#111827', textTransform: 'uppercase' }}>Tổng cộng</td>
                  <td style={{ padding: '16px', fontSize: 20, fontWeight: 900, color: '#1565c0', textAlign: 'right' }}>
                    {formatCurrency(Number(payment.amount))}
                  </td>
                </tr>
              </tfoot>
            </table>

            {/* Payment method */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 32, padding: '16px 0', borderTop: '1px solid #e5e7eb', borderBottom: '1px solid #e5e7eb' }}>
              <div>
                <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px', fontWeight: 600 }}>Phương thức thanh toán</p>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', margin: 0 }}>{METHOD_LABEL[payment.payment_method] || payment.payment_method}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px', fontWeight: 600 }}>Trạng thái</p>
                <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700, background: '#dcfce7', color: '#16a34a' }}>
                  Đã thanh toán
                </span>
              </div>
            </div>

            {/* Amount in words */}
            <div style={{ marginBottom: 32 }}>
              <p style={{ fontSize: 13, color: '#374151', margin: 0 }}>
                <strong>Bằng chữ:</strong> <em>{numberToWords(Number(payment.amount))} đồng</em>
              </p>
            </div>

            {/* Signatures */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 40 }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 60px' }}>Người nộp tiền</p>
                <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>(Ký, ghi rõ họ tên)</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 8px' }}>Người thu tiền</p>
                <p style={{ fontSize: 11, color: '#9ca3af', fontStyle: 'italic', margin: '0 0 52px' }}>
                  {formatDate(payment.confirmed_at || payment.payment_date)}
                </p>
                <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>(Ký, ghi rõ họ tên)</p>
              </div>
            </div>

            {/* Footer */}
            <div style={{ marginTop: 32, padding: '16px 0', borderTop: '1px solid #e5e7eb', textAlign: 'center' }}>
              <p style={{ fontSize: 11, color: '#9ca3af', margin: 0, fontStyle: 'italic' }}>
                Biên lai này được tạo tự động từ hệ thống quản lý thu phí
              </p>
              <p style={{ fontSize: 10, color: '#d1d5db', margin: '4px 0 0' }}>
                In lúc: {new Date().toLocaleString('vi-VN')}
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #receipt-content, #receipt-content * {
            visibility: visible;
          }
          #receipt-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </>
  )
}

// Hàm chuyển số thành chữ (tiếng Việt)
function numberToWords(num) {
  if (num === 0) return 'Không'
  
  const ones = ['', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']
  const tens = ['', 'mười', 'hai mươi', 'ba mươi', 'bốn mươi', 'năm mươi', 'sáu mươi', 'bảy mươi', 'tám mươi', 'chín mươi']
  const scale = ['', 'nghìn', 'triệu', 'tỷ']
  
  function convertGroup(n) {
    if (n === 0) return ''
    const hundred = Math.floor(n / 100)
    const ten = Math.floor((n % 100) / 10)
    const one = n % 10
    
    let result = ''
    if (hundred > 0) result += ones[hundred] + ' trăm '
    if (ten > 1) {
      result += tens[ten] + ' '
      if (one > 0) result += ones[one] + ' '
    } else if (ten === 1) {
      result += 'mười '
      if (one > 0) result += ones[one] + ' '
    } else if (one > 0 && hundred > 0) {
      result += 'lẻ ' + ones[one] + ' '
    } else if (one > 0) {
      result += ones[one] + ' '
    }
    
    return result.trim()
  }
  
  const groups = []
  let tempNum = Math.floor(num)
  
  while (tempNum > 0) {
    groups.push(tempNum % 1000)
    tempNum = Math.floor(tempNum / 1000)
  }
  
  let result = ''
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] > 0) {
      result += convertGroup(groups[i]) + ' ' + scale[i] + ' '
    }
  }
  
  // Viết hoa chữ cái đầu
  result = result.trim()
  return result.charAt(0).toUpperCase() + result.slice(1)
}
