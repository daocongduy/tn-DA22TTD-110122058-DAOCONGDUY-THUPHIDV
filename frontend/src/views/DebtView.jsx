import { useState, useEffect } from 'react'
import { AlertCircle, Bell, BellRing, Users } from 'lucide-react'
import StatCard from '../components/StatCard'
import DataTable from '../components/DataTable'
import apiClient from '../services/apiClient'
import { formatCurrency } from '../utils/format'

function DebtView() {
  const [debtList, setDebtList] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [reminding, setReminding] = useState(null) // id đang gửi
  const [remindingAll, setRemindingAll] = useState(false)
  const [toast, setToast]       = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  function fetchDebt() {
    setLoading(true)
    apiClient.get('/debt')
      .then(res => setDebtList(res.data ?? []))
      .catch(err => setError(err?.message || 'Lỗi tải công nợ'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchDebt() }, [])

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

  const totalDebt    = debtList.reduce((s, r) => s + Number(r.total_debt || 0), 0)
  const overdueCount = debtList.filter(r => Number(r.days_overdue) > 0).length

  const columns = [
    { key: 'class_name',    title: 'Lớp' },
    { key: 'student_name',  title: 'Học sinh' },
    { key: 'parent_name',   title: 'Phụ huynh' },
    { key: 'parent_phone',  title: 'SĐT' },
    { key: 'debt_count',    title: 'Số khoản', render: v => `${v} khoản` },
    { key: 'total_debt',    title: 'Tổng nợ', render: v => (
      <span className="font-bold text-rose-300">{formatCurrency(Number(v))}</span>
    )},
    {
      key: 'days_overdue',
      title: 'Quá hạn',
      render: v => Number(v) > 0
        ? <span className="rounded-full bg-rose-500/15 px-2 py-1 text-xs font-semibold text-rose-300">{v} ngày</span>
        : <span className="rounded-full bg-amber-500/15 px-2 py-1 text-xs font-semibold text-amber-200">Chưa quá hạn</span>,
    },
    { key: 'fee_details', title: 'Chi tiết', render: v => (
      <span className="text-xs text-slate-400">{v}</span>
    )},
    {
      key: 'actions', title: '',
      render: (_, row) => (
        <button
          onClick={() => remind(row.parent_id, row.parent_name)}
          disabled={reminding === row.parent_id}
          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20 disabled:opacity-50"
        >
          <Bell size={13} />
          {reminding === row.parent_id ? 'Đang gửi...' : 'Nhắc nhở'}
        </button>
      ),
    },
  ]

  if (loading) return <p className="p-6 text-slate-300">Đang tải...</p>
  if (error)   return <p className="p-6 text-red-400">{error}</p>

  return (
    <section className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 rounded-2xl px-5 py-3 text-sm font-semibold shadow-xl transition-all ${
          toast.ok ? 'bg-emerald-500/90 text-white' : 'bg-rose-500/90 text-white'
        }`}>
          {toast.msg}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Học sinh có nợ"  value={debtList.length} subtitle="Cần xử lý"       icon={Users} />
        <StatCard title="Tổng công nợ"    value={formatCurrency(totalDebt)} subtitle="Chưa thanh toán" icon={AlertCircle} />
        <StatCard title="Quá hạn"         value={overdueCount}   subtitle="Học sinh"          icon={BellRing} />
      </div>

      <article className="glass-panel rounded-3xl p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Danh sách công nợ</h3>
            <p className="text-sm text-slate-300">Học sinh chưa đóng phí, sắp xếp theo tổng nợ.</p>
          </div>
          <button
            onClick={remindAll}
            disabled={remindingAll || debtList.length === 0}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <BellRing size={16} />
            {remindingAll ? 'Đang gửi...' : `Nhắc nhở tất cả (${debtList.length})`}
          </button>
        </div>

        {debtList.length === 0
          ? <p className="text-slate-400 text-sm py-4 text-center">Không có học sinh nào có công nợ.</p>
          : <DataTable columns={columns} rows={debtList} />
        }
      </article>
    </section>
  )
}

export default DebtView
