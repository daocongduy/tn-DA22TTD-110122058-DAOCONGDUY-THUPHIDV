import { QrCode, Banknote, TrendingUp, DollarSign, AlertCircle } from 'lucide-react'
import { useState } from 'react'
import DataTable from '../components/DataTable'
import StatCard from '../components/StatCard'
import usePaymentsController from '../controllers/usePaymentsController'
import { formatCurrency, formatDate } from '../utils/format'

const STATUS_LABEL = {
  confirmed: 'Đã xác nhận',
  pending:   'Chờ xác nhận',
  rejected:  'Từ chối',
  refunded:  'Hoàn tiền',
}

const STATUS_CLASS = {
  confirmed: 'bg-emerald-500/15 text-emerald-200',
  pending:   'bg-amber-500/15 text-amber-200',
  rejected:  'bg-rose-500/15 text-rose-200',
  refunded:  'bg-slate-500/15 text-slate-300',
}

const METHOD_LABEL = {
  bank_transfer: 'Chuyển khoản',
  cash:          'Tiền mặt',
  qr_code:       'QR Code',
  check:         'Séc',
  other:         'Khác',
}

function PaymentsView() {
  const { invoices, loading, error, paymentStats, selectedInvoice, openPayment, closePayment, markPaid, rejectPayment } =
    usePaymentsController()
  const [filterStatus, setFilterStatus] = useState('all')

  const totalAmount  = invoices.reduce((sum, i) => sum + Number(i.amount || 0), 0)
  const paidAmount   = invoices.filter((i) => i.status === 'confirmed').reduce((sum, i) => sum + Number(i.amount || 0), 0)
  const unpaidAmount = invoices.filter((i) => i.status === 'pending').reduce((sum, i) => sum + Number(i.amount || 0), 0)
  const paymentRate  = invoices.length > 0 ? Math.round((paymentStats.paid / invoices.length) * 100) : 0

  const filtered = filterStatus === 'all' ? invoices : invoices.filter((i) => i.status === filterStatus)

  const columns = [
    { key: 'transaction_id', title: 'Mã GD' },
    { key: 'student_name',   title: 'Học sinh' },
    { key: 'fee_type',       title: 'Khoản thu' },
    { key: 'payment_date',   title: 'Ngày', render: (v) => formatDate(v) },
    { key: 'amount',         title: 'Số tiền', render: (v) => formatCurrency(Number(v)) },
    { key: 'payment_method', title: 'Phương thức', render: (v) => METHOD_LABEL[v] || v },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (v) => (
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_CLASS[v] || ''}`}>
          {STATUS_LABEL[v] || v}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (_, row) => row.status === 'pending' ? (
        <div className="flex gap-2">
          <button
            onClick={() => openPayment(row)}
            className="rounded-xl border border-cyan-300/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-400/20"
          >
            Xác nhận
          </button>
          <button
            onClick={() => rejectPayment(row.id)}
            className="rounded-xl border border-rose-300/30 bg-rose-400/10 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-400/20"
          >
            Từ chối
          </button>
        </div>
      ) : null,
    },
  ]

  if (loading) return <p className="p-6 text-slate-300">Đang tải...</p>
  if (error)   return <p className="p-6 text-red-400">{error}</p>

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Tổng giao dịch"    value={formatCurrency(totalAmount)}  subtitle="Tất cả" icon={DollarSign} />
        <StatCard title="Đã xác nhận"       value={formatCurrency(paidAmount)}   subtitle="Hoàn thành" icon={TrendingUp} />
        <StatCard title="Chờ xác nhận"      value={formatCurrency(unpaidAmount)} subtitle="Cần xử lý" icon={AlertCircle} />
        <StatCard title="Tỉ lệ xác nhận"   value={paymentRate + '%'}            subtitle="Xong/Tổng" icon={Banknote} />
      </div>

      <article className="glass-panel rounded-3xl p-5">
        <h3 className="mb-4 text-lg font-semibold text-white">Danh sách giao dịch</h3>

        <div className="mb-4 flex flex-wrap gap-2">
          {[
            { key: 'all',       label: 'Tất cả' },
            { key: 'pending',   label: 'Chờ xác nhận' },
            { key: 'confirmed', label: 'Đã xác nhận' },
            { key: 'rejected',  label: 'Từ chối' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilterStatus(key)}
              className={[
                'rounded-lg px-3 py-1.5 text-sm font-medium transition',
                filterStatus === key ? 'bg-cyan-500/50 text-white' : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>

        <DataTable columns={columns} rows={filtered} />
      </article>

      {selectedInvoice && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 text-center">
            <h4 className="text-xl font-semibold text-white">Xác nhận thanh toán</h4>
            <p className="mt-1 text-sm text-slate-300">
              {selectedInvoice.student_name} — {formatCurrency(Number(selectedInvoice.amount))}
            </p>
            <p className="mt-1 text-xs text-slate-400">Mã GD: {selectedInvoice.transaction_id}</p>

            <div className="mx-auto mt-5 grid h-48 w-48 place-items-center rounded-3xl bg-gradient-to-br from-cyan-300 to-violet-400 p-4 shadow-2xl shadow-cyan-400/30">
              <div className="grid h-full w-full place-items-center rounded-2xl bg-white">
                <QrCode size={80} />
                <p className="text-xs font-semibold text-slate-800">SCAN TO PAY</p>
              </div>
            </div>

            <div className="mt-6 flex justify-center gap-2">
              <button
                onClick={closePayment}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/20"
              >
                Đóng
              </button>
              <button
                onClick={() => markPaid(selectedInvoice.id)}
                className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:scale-105"
              >
                Xác nhận đã thanh toán
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default PaymentsView
