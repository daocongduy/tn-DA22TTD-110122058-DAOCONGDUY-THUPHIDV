import { useState, useEffect } from 'react'
import { Wallet, History, Bell, GraduationCap, Calendar, QrCode, X, Check, AlertCircle } from 'lucide-react'
import StatCard from '../components/StatCard'
import DataTable from '../components/DataTable'
import apiClient from '../services/apiClient'
import { formatCurrency, formatDate } from '../utils/format'

const TABS = [
  { id: 'dashboard',   label: 'Tổng quan',       icon: GraduationCap },
  { id: 'fees',        label: 'Khoản phí',        icon: Wallet },
  { id: 'history',     label: 'Lịch sử TT',       icon: History },
  { id: 'attendance',  label: 'Điểm danh',        icon: Calendar },
  { id: 'notify',      label: 'Thông báo',        icon: Bell },
]

const STATUS_FEE = { pending: 'Chờ đóng', overdue: 'Quá hạn', paid: 'Đã đóng', partial: 'Đóng một phần' }
const STATUS_FEE_CLASS = {
  pending: 'bg-amber-500/15 text-amber-200',
  overdue: 'bg-rose-500/15 text-rose-300',
  paid: 'bg-emerald-500/15 text-emerald-200',
  partial: 'bg-blue-500/15 text-blue-200',
}
const STATUS_PAY = { confirmed: 'Đã xác nhận', pending: 'Chờ xác nhận', rejected: 'Từ chối' }
const STATUS_PAY_CLASS = {
  confirmed: 'bg-emerald-500/15 text-emerald-200',
  pending: 'bg-amber-500/15 text-amber-200',
  rejected: 'bg-rose-500/15 text-rose-300',
}

function useParentData() {
  const [children, setChildren]       = useState([])
  const [fees, setFees]               = useState([])
  const [payments, setPayments]       = useState([])
  const [attendance, setAttendance]   = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      apiClient.get('/parent/children'),
      apiClient.get('/parent/fees'),
      apiClient.get('/parent/payments'),
      apiClient.get('/parent/attendance'),
      apiClient.get('/parent/notifications'),
    ]).then(([c, f, p, a, n]) => {
      setChildren(c.data ?? [])
      setFees(f.data ?? [])
      setPayments(p.data ?? [])
      setAttendance(a.data ?? [])
      setNotifications(n.data ?? [])
    }).finally(() => setLoading(false))
  }, [])

  return { children, fees, payments, attendance, notifications, loading }
}

function ParentDashboard() {
  const [tab, setTab] = useState('dashboard')
  const [selectedChild, setSelectedChild] = useState(null)
  const [payingFee, setPayingFee] = useState(null)
  const { children, fees, payments, attendance, notifications, loading } = useParentData()

  const totalDebt    = fees.filter(f => ['pending','overdue'].includes(f.status)).reduce((s, f) => s + Number(f.amount), 0)
  const unpaidCount  = fees.filter(f => ['pending','overdue'].includes(f.status)).length
  const unreadNotify = notifications.filter(n => !n.is_read).length

  const feeColumns = [
    { key: 'student_name', title: 'Học sinh' },
    { key: 'fee_name',     title: 'Khoản phí' },
    { key: 'month',        title: 'Tháng', render: (v, r) => `T${v}/${r.year}` },
    { key: 'amount',       title: 'Số tiền', render: v => formatCurrency(Number(v)) },
    { key: 'due_date',     title: 'Hạn đóng', render: v => formatDate(v) },
    { key: 'status',       title: 'Trạng thái', render: v => (
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_FEE_CLASS[v] || ''}`}>
        {STATUS_FEE[v] || v}
      </span>
    )},
    { key: 'actions', title: '', render: (_, row) => row.status !== 'paid' && (
      <button onClick={() => setPayingFee(row)}
        className="rounded-lg border border-cyan-300/30 bg-cyan-400/10 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-400/20 transition">
        Thanh toán
      </button>
    )},
  ]

  const payColumns = [
    { key: 'student_name',   title: 'Học sinh' },
    { key: 'fee_name',       title: 'Khoản phí' },
    { key: 'month',          title: 'Tháng', render: (v, r) => `T${v}/${r.year}` },
    { key: 'amount',         title: 'Số tiền', render: v => formatCurrency(Number(v)) },
    { key: 'payment_date',   title: 'Ngày TT', render: v => formatDate(v) },
    { key: 'payment_method', title: 'Phương thức', render: v => ({ bank_transfer:'Chuyển khoản', cash:'Tiền mặt', qr_code:'QR Code', other:'Khác' }[v] || v) },
    { key: 'status', title: 'Trạng thái', render: v => (
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_PAY_CLASS[v] || ''}`}>
        {STATUS_PAY[v] || v}
      </span>
    )},
  ]

  const attendColumns = [
    { key: 'student_name',    title: 'Học sinh' },
    { key: 'attendance_date', title: 'Ngày', render: v => formatDate(v) },
    { key: 'status', title: 'Trạng thái', render: v => (
      <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
        v === 'present' ? 'bg-emerald-500/15 text-emerald-200' :
        v === 'absent'  ? 'bg-rose-500/15 text-rose-300' :
        v === 'late'    ? 'bg-amber-500/15 text-amber-200' : 'bg-slate-500/15 text-slate-300'
      }`}>
        {v === 'present' ? <Check size={11}/> : <X size={11}/>}
        {{ present:'Có mặt', absent:'Vắng', late:'Đi muộn', sick:'Nghỉ bệnh', excused:'Có phép' }[v] || v}
      </span>
    )},
    { key: 'notes', title: 'Ghi chú' },
  ]

  if (loading) return <p className="p-6 text-slate-300">Đang tải...</p>

  const filteredAttendance = selectedChild
    ? attendance.filter(a => a.student_name === selectedChild)
    : attendance

  return (
    <section className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              tab === id
                ? 'bg-gradient-to-r from-cyan-400/20 to-violet-500/20 text-white ring-1 ring-cyan-200/30'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}>
            <Icon size={16} />
            {label}
            {id === 'notify' && unreadNotify > 0 && (
              <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-xs text-white">{unreadNotify}</span>
            )}
          </button>
        ))}
      </div>

      {/* Dashboard */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Tổng công nợ"   value={formatCurrency(totalDebt)} subtitle="Chưa đóng"       icon={Wallet} />
            <StatCard title="Khoản chưa đóng" value={unpaidCount}              subtitle="Cần thanh toán"  icon={AlertCircle} />
            <StatCard title="Số con"          value={children.length}          subtitle="Đang học"        icon={GraduationCap} />
            <StatCard title="Thông báo mới"   value={unreadNotify}             subtitle="Chưa đọc"        icon={Bell} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {children.map(child => (
              <article key={child.id} className="glass-panel rounded-3xl p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-cyan-300 uppercase tracking-wider">Học sinh</p>
                    <h4 className="text-lg font-bold text-white mt-0.5">{child.full_name}</h4>
                    <p className="text-sm text-slate-300">{child.class_name}</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                    Đang học
                  </span>
                </div>
                {child.teacher_name && (
                  <p className="text-sm text-slate-300">
                    Giáo viên: <span className="text-white font-medium">{child.teacher_name}</span>
                    {child.teacher_phone && <span className="text-slate-400"> • {child.teacher_phone}</span>}
                  </p>
                )}
                {/* Phí chưa đóng của con này */}
                {(() => {
                  const childDebt = fees
                    .filter(f => f.student_name === child.full_name && ['pending','overdue'].includes(f.status))
                    .reduce((s, f) => s + Number(f.amount), 0)
                  return childDebt > 0 ? (
                    <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 px-4 py-2 flex justify-between items-center">
                      <span className="text-sm text-rose-200">Công nợ</span>
                      <span className="font-bold text-rose-300">{formatCurrency(childDebt)}</span>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2">
                      <span className="text-sm text-emerald-200">Đã đóng đầy đủ</span>
                    </div>
                  )
                })()}
              </article>
            ))}
          </div>

          {/* Phí sắp hết hạn */}
          {fees.filter(f => f.status === 'overdue').length > 0 && (
            <article className="glass-panel rounded-3xl p-5">
              <h3 className="text-lg font-semibold text-white mb-3">Khoản phí quá hạn</h3>
              <div className="space-y-2">
                {fees.filter(f => f.status === 'overdue').map(f => (
                  <div key={f.id} className="flex items-center justify-between rounded-xl bg-rose-500/10 border border-rose-500/20 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{f.student_name} — {f.fee_name}</p>
                      <p className="text-xs text-slate-400">Tháng {f.month}/{f.year} • Hạn: {formatDate(f.due_date)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-rose-300">{formatCurrency(Number(f.amount))}</span>
                      <button onClick={() => setPayingFee(f)}
                        className="rounded-lg bg-rose-500/20 border border-rose-400/30 px-3 py-1.5 text-xs text-rose-200 hover:bg-rose-500/30 transition">
                        Đóng ngay
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          )}
        </div>
      )}

      {/* Khoản phí */}
      {tab === 'fees' && (
        <article className="glass-panel rounded-3xl p-5">
          <h3 className="text-lg font-semibold text-white mb-4">Tất cả khoản phí</h3>
          <DataTable columns={feeColumns} rows={fees} />
        </article>
      )}

      {/* Lịch sử thanh toán */}
      {tab === 'history' && (
        <article className="glass-panel rounded-3xl p-5">
          <h3 className="text-lg font-semibold text-white mb-4">Lịch sử thanh toán</h3>
          <DataTable columns={payColumns} rows={payments} />
        </article>
      )}

      {/* Điểm danh */}
      {tab === 'attendance' && (
        <article className="glass-panel rounded-3xl p-5">
          <div className="mb-4 flex items-center gap-4">
            <h3 className="text-lg font-semibold text-white">Điểm danh</h3>
            {children.length > 1 && (
              <select value={selectedChild ?? ''} onChange={e => setSelectedChild(e.target.value || null)}
                className="rounded-xl border border-white/20 bg-slate-900 px-3 py-1.5 text-sm text-white outline-none focus:ring focus:ring-cyan-300/40">
                <option value="">Tất cả</option>
                {children.map(c => <option key={c.id} value={c.full_name}>{c.full_name}</option>)}
              </select>
            )}
          </div>
          <DataTable columns={attendColumns} rows={filteredAttendance} />
        </article>
      )}

      {/* Thông báo */}
      {tab === 'notify' && (
        <article className="glass-panel rounded-3xl p-5">
          <h3 className="text-lg font-semibold text-white mb-4">Thông báo</h3>
          {notifications.length === 0
            ? <p className="text-slate-400 text-sm">Chưa có thông báo.</p>
            : (
              <div className="space-y-3">
                {notifications.map(n => (
                  <div key={n.id} className={`rounded-xl border p-4 transition ${
                    !n.is_read ? 'bg-cyan-500/5 border-cyan-500/20' : 'bg-white/5 border-white/10'
                  }`}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-white">{n.title}</p>
                      {!n.is_read && <span className="shrink-0 rounded-full bg-cyan-500 w-2 h-2 mt-1.5" />}
                    </div>
                    <p className="text-sm text-slate-300 mt-1">{n.message}</p>
                    <p className="text-xs text-slate-500 mt-2">{formatDate(n.created_at)}</p>
                  </div>
                ))}
              </div>
            )
          }
        </article>
      )}

      {/* Modal thanh toán QR */}
      {payingFee && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-sm rounded-3xl p-6 text-center">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="text-lg font-semibold text-white">Thanh toán</h4>
              <button onClick={() => setPayingFee(null)} className="rounded-full p-2 text-slate-300 hover:bg-white/10">
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-slate-300">{payingFee.student_name} — {payingFee.fee_name}</p>
            <p className="text-2xl font-bold text-white mt-1">{formatCurrency(Number(payingFee.amount))}</p>

            <div className="mx-auto my-5 grid h-44 w-44 place-items-center rounded-3xl bg-gradient-to-br from-cyan-300 to-violet-400 p-4 shadow-2xl shadow-cyan-400/30">
              <div className="grid h-full w-full place-items-center rounded-2xl bg-white">
                <QrCode size={80} className="text-slate-900" />
                <p className="text-xs font-bold text-slate-700">SCAN TO PAY</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 mb-4">Quét mã QR để thanh toán. Sau khi thanh toán, nhân viên sẽ xác nhận.</p>
            <button onClick={() => setPayingFee(null)}
              className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white transition hover:bg-white/20">
              Đóng
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default ParentDashboard
