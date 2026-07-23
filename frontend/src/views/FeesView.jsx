import { useState, useEffect } from 'react'
import { PlusCircle, BarChart3, Zap, Trash2, Users, CheckCircle } from 'lucide-react'
import DataTable from '../components/DataTable'
import StatCard from '../components/StatCard'
import useFeesController from '../controllers/useFeesController'
import apiClient from '../services/apiClient'
import { formatCurrency, formatDate } from '../utils/format'

const TABS = [
  { id: 'types',  label: 'Loại khoản thu' },
  { id: 'assign', label: 'Gán khoản thu' },
  { id: 'list',   label: 'Danh sách đã gán' },
]

const STATUS_LABEL = { pending: 'Chờ đóng', overdue: 'Quá hạn', paid: 'Đã đóng', partial: 'Một phần' }
const STATUS_CLASS = {
  pending: 'bg-amber-500/15 text-amber-200',
  overdue: 'bg-rose-500/15 text-rose-300',
  paid:    'bg-emerald-500/15 text-emerald-200',
  partial: 'bg-blue-500/15 text-blue-200',
}

function FeesView() {
  const [tab, setTab] = useState('types')
  const { fees, loading, error, newFee, updateNewFee, addFee, updateFee, deleteFee } = useFeesController()

  // Gán khoản thu
  const [month, setMonth]           = useState(String(new Date().getMonth() + 1).padStart(2, '0'))
  const [year, setYear]             = useState(String(new Date().getFullYear()))
  const [selectedFees, setSelectedFees] = useState([])
  const [assigning, setAssigning]   = useState(false)
  const [assignResult, setAssignResult] = useState(null)

  // Danh sách đã gán
  const [studentFees, setStudentFees] = useState([])
  const [sfLoading, setSfLoading]   = useState(false)

  function toggleFee(id) {
    setSelectedFees(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  async function handleBulkAssign() {
    if (!selectedFees.length) return
    setAssigning(true)
    setAssignResult(null)
    try {
      const res = await apiClient.post('/student-fees/bulk', {
        month: parseInt(month),
        year: parseInt(year),
        fee_type_ids: selectedFees,
      })
      setAssignResult({ ok: true, message: res.message })
      setSelectedFees([])
    } catch (e) {
      setAssignResult({ ok: false, message: e?.message || 'Lỗi gán khoản thu' })
    } finally { setAssigning(false) }
  }

  function fetchStudentFees() {
    setSfLoading(true)
    apiClient.get(`/student-fees?month=${parseInt(month)}&year=${year}`)
      .then(res => setStudentFees(res.data ?? []))
      .finally(() => setSfLoading(false))
  }

  useEffect(() => {
    if (tab === 'list') fetchStudentFees()
  }, [tab, month, year])

  const totalMonthly = fees.reduce((sum, f) => sum + Number(f.amount || 0), 0)

  const feeTypeColumns = [
    { key: 'name',        title: 'Tên khoản thu' },
    { key: 'description', title: 'Mô tả' },
    { key: 'amount',      title: 'Số tiền/tháng', render: v => formatCurrency(Number(v)) },
    { key: 'due_day',     title: 'Hạn ngày', render: v => `Ngày ${v}` },
    {
      key: 'actions', title: '',
      render: (_, row) => (
        <div className="flex gap-2">
          <input type="number" defaultValue={row.amount}
            onBlur={e => { if (Number(e.target.value) !== Number(row.amount)) updateFee(row.id, e.target.value) }}
            className="w-28 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-sm text-white outline-none focus:ring focus:ring-cyan-300/40"
          />
          <button onClick={() => deleteFee(row.id)}
            className="rounded-lg border border-rose-300/30 bg-rose-400/10 p-1.5 text-rose-200 hover:bg-rose-400/20 transition">
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ]

  const sfColumns = [
    { key: 'class_name',   title: 'Lớp' },
    { key: 'student_name', title: 'Học sinh' },
    { key: 'fee_name',     title: 'Khoản thu' },
    { key: 'amount',       title: 'Số tiền', render: v => formatCurrency(Number(v)) },
    { key: 'due_date',     title: 'Hạn đóng', render: v => formatDate(v) },
    {
      key: 'status', title: 'Trạng thái',
      render: v => (
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_CLASS[v] || ''}`}>
          {STATUS_LABEL[v] || v}
        </span>
      ),
    },
    {
      key: 'actions', title: '',
      render: (_, row) => row.status !== 'paid' && (
        <button
          onClick={async () => {
            await apiClient.put(`/student-fees/${row.id}`, { status: 'paid' })
            fetchStudentFees()
          }}
          className="rounded-lg border border-emerald-300/30 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-400/20 transition"
        >
          Đánh dấu đã thu
        </button>
      ),
    },
  ]

  if (loading) return <p className="p-6 text-slate-300">Đang tải...</p>
  if (error)   return <p className="p-6 text-red-400">{error}</p>

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Loại khoản thu" value={fees.length}               subtitle="Đang áp dụng" icon={BarChart3} />
        <StatCard title="Tổng/học sinh"  value={formatCurrency(totalMonthly)} subtitle="Mỗi tháng" icon={Zap} />
        <StatCard title="Đã chọn gán"    value={selectedFees.length}       subtitle="Khoản thu"    icon={Users} />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-3">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-cyan-400/20 to-violet-500/20 text-white ring-1 ring-cyan-200/30'
                : 'text-slate-300 hover:bg-white/10'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Loại khoản thu */}
      {tab === 'types' && (
        <>
          <article className="glass-panel rounded-3xl p-5">
            <h3 className="mb-4 text-lg font-semibold text-white">Thêm loại khoản thu</h3>
            <div className="grid gap-3 md:grid-cols-4">
              <input placeholder="Tên khoản thu" value={newFee.name}
                onChange={e => updateNewFee('name', e.target.value)}
                className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white outline-none focus:ring focus:ring-cyan-300/40" />
              <input type="number" placeholder="Số tiền" value={newFee.amount || ''}
                onChange={e => updateNewFee('amount', e.target.value)}
                className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white outline-none focus:ring focus:ring-cyan-300/40" />
              <input placeholder="Mô tả" value={newFee.description}
                onChange={e => updateNewFee('description', e.target.value)}
                className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white outline-none focus:ring focus:ring-cyan-300/40" />
              <button onClick={addFee}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:scale-105 transition">
                <PlusCircle size={16} /> Thêm
              </button>
            </div>
          </article>
          <article className="glass-panel rounded-3xl p-5">
            <h3 className="mb-4 text-lg font-semibold text-white">Danh sách loại khoản thu</h3>
            <DataTable columns={feeTypeColumns} rows={fees} />
          </article>
        </>
      )}

      {/* Tab: Gán khoản thu */}
      {tab === 'assign' && (
        <article className="glass-panel rounded-3xl p-5 space-y-5">
          <h3 className="text-lg font-semibold text-white">Gán khoản thu hàng loạt</h3>
          <p className="text-sm text-slate-300">Chọn tháng, năm và các khoản thu — hệ thống sẽ gán cho tất cả học sinh đang học.</p>

          <div className="flex flex-wrap gap-3">
            <label className="grid gap-1 text-sm">
              <span className="text-slate-300">Tháng</span>
              <select value={month} onChange={e => setMonth(e.target.value)}
                className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40">
                {Array.from({length:12},(_,i)=>i+1).map(m => (
                  <option key={m} value={String(m).padStart(2,'0')}>Tháng {m}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span className="text-slate-300">Năm</span>
              <select value={year} onChange={e => setYear(e.target.value)}
                className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40">
                {[2024,2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </label>
          </div>

          <div>
            <p className="text-sm text-slate-300 mb-3">Chọn khoản thu cần gán:</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {fees.map(f => (
                <button key={f.id} onClick={() => toggleFee(f.id)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition ${
                    selectedFees.includes(f.id)
                      ? 'border-cyan-400/50 bg-cyan-400/10 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}>
                  <span className="font-medium">{f.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-cyan-300">{formatCurrency(Number(f.amount))}</span>
                    {selectedFees.includes(f.id) && <CheckCircle size={16} className="text-cyan-400" />}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {assignResult && (
            <p className={`rounded-xl px-4 py-2 text-sm ${assignResult.ok ? 'bg-emerald-500/15 text-emerald-200' : 'bg-rose-500/15 text-rose-300'}`}>
              {assignResult.message}
            </p>
          )}

          <button onClick={handleBulkAssign}
            disabled={assigning || !selectedFees.length}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:scale-105 transition disabled:opacity-60 disabled:cursor-not-allowed">
            <Users size={16} />
            {assigning ? 'Đang gán...' : `Gán cho tất cả học sinh — T${parseInt(month)}/${year}`}
          </button>
        </article>
      )}

      {/* Tab: Danh sách đã gán */}
      {tab === 'list' && (
        <article className="glass-panel rounded-3xl p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-semibold text-white">Khoản thu đã gán</h3>
            <div className="flex gap-2 ml-auto">
              <select value={month} onChange={e => setMonth(e.target.value)}
                className="rounded-xl border border-white/20 bg-slate-900 px-3 py-1.5 text-sm text-white outline-none focus:ring focus:ring-cyan-300/40">
                {Array.from({length:12},(_,i)=>i+1).map(m => (
                  <option key={m} value={String(m).padStart(2,'0')}>T{m}</option>
                ))}
              </select>
              <select value={year} onChange={e => setYear(e.target.value)}
                className="rounded-xl border border-white/20 bg-slate-900 px-3 py-1.5 text-sm text-white outline-none focus:ring focus:ring-cyan-300/40">
                {[2024,2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          {sfLoading
            ? <p className="text-slate-300 text-sm">Đang tải...</p>
            : studentFees.length === 0
              ? <p className="text-slate-400 text-sm">Chưa có khoản thu nào được gán tháng này.</p>
              : <DataTable columns={sfColumns} rows={studentFees} />
          }
        </article>
      )}
    </section>
  )
}

export default FeesView
