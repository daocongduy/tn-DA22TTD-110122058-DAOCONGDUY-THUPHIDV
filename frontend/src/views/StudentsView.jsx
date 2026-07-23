import { Pencil, Plus, Trash2, X, Users, Banknote, TrendingUp, AlertCircle } from 'lucide-react'
import DataTable from '../components/DataTable'
import StatCard from '../components/StatCard'
import useStudentsController from '../controllers/useStudentsController'
import { formatCurrency, formatDate } from '../utils/format'

function StudentsView() {
  const {
    students, loading, error, totalDebt,
    isOpenModal, form,
    openCreateModal, openEditModal, closeModal,
    deleteStudent, updateForm, submitForm,
  } = useStudentsController()

  const paidStudents   = students.filter((s) => !s.total_debt || Number(s.total_debt) === 0).length
  const unpaidStudents = students.filter((s) => s.total_debt && Number(s.total_debt) > 0).length

  // Thống kê theo lớp
  const classMap = {}
  students.forEach((s) => {
    const key = s.class_name || 'Chưa phân lớp'
    if (!classMap[key]) classMap[key] = { className: key, total: 0, paid: 0, unpaid: 0, totalDebt: 0 }
    classMap[key].total++
    const debt = Number(s.total_debt || 0)
    if (debt === 0) classMap[key].paid++
    else { classMap[key].unpaid++; classMap[key].totalDebt += debt }
  })
  const classStats = Object.values(classMap)

  const columns = [
    { key: 'full_name', title: 'Tên học sinh' },
    { key: 'class_name', title: 'Lớp' },
    { key: 'date_of_birth', title: 'Ngày sinh', render: (v) => formatDate(v) },
    { key: 'gender', title: 'Giới tính', render: (v) => v === 'male' ? 'Nam' : v === 'female' ? 'Nữ' : '' },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (v) => (
        <span className={[
          'rounded-full px-3 py-1 text-xs font-semibold',
          v === 'active' ? 'bg-emerald-500/15 text-emerald-200' : 'bg-rose-500/15 text-rose-200',
        ].join(' ')}>
          {v === 'active' ? 'Đang học' : 'Tạm nghỉ'}
        </span>
      ),
    },
    {
      key: 'total_debt',
      title: 'Công nợ',
      render: (v) => formatCurrency(Number(v || 0)),
    },
    {
      key: 'actions',
      title: 'Tùy chọn',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEditModal(row)}
            className="rounded-xl border border-cyan-300/30 bg-cyan-400/10 p-2 text-cyan-100 transition hover:scale-105 hover:bg-cyan-400/20"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => deleteStudent(row.id)}
            className="rounded-xl border border-rose-300/30 bg-rose-400/10 p-2 text-rose-100 transition hover:scale-105 hover:bg-rose-400/20"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ]

  const classColumns = [
    { key: 'className', title: 'Lớp' },
    { key: 'total', title: 'Tổng HS' },
    { key: 'paid', title: 'Đã đóng' },
    { key: 'unpaid', title: 'Chưa đóng' },
    { key: 'totalDebt', title: 'Công nợ', render: (v) => formatCurrency(v) },
  ]

  if (loading) return <p className="p-6 text-slate-300">Đang tải...</p>
  if (error)   return <p className="p-6 text-red-400">{error}</p>

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Tổng học sinh"  value={students.length} subtitle="Đang học" icon={Users} />
        <StatCard title="Đã đóng phí"   value={paidStudents}    subtitle="Tháng này" icon={TrendingUp} />
        <StatCard title="Chưa đóng phí" value={unpaidStudents}  subtitle="Cần nhắc"  icon={AlertCircle} />
        <StatCard title="Tổng công nợ"  value={formatCurrency(totalDebt)} subtitle="Toàn trường" icon={Banknote} />
      </div>

      <article className="glass-panel rounded-3xl p-5">
        <h3 className="text-lg font-semibold text-white">Thống kê theo lớp</h3>
        <div className="mt-4">
          <DataTable columns={classColumns} rows={classStats} />
        </div>
      </article>

      <article className="glass-panel rounded-3xl p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Danh sách học sinh</h3>
            <p className="text-sm text-slate-300">Quản lý thông tin từng học sinh.</p>
          </div>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:scale-105"
          >
            <Plus size={16} /> Thêm học sinh
          </button>
        </div>
        <div className="mt-4">
          <DataTable columns={columns} rows={students} />
        </div>
      </article>

      {isOpenModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-5">
            <div className="mb-5 flex items-center justify-between">
              <h4 className="text-lg font-semibold text-white">
                {form.id ? 'Cập nhật học sinh' : 'Thêm học sinh mới'}
              </h4>
              <button onClick={closeModal} className="rounded-full p-2 text-slate-300 hover:bg-white/10">
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4">
              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Tên học sinh</span>
                <input
                  value={form.full_name || ''}
                  onChange={(e) => updateForm('full_name', e.target.value)}
                  className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-cyan-300/40 transition focus:ring"
                />
              </label>

              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Ngày sinh</span>
                <input
                  type="date"
                  value={form.date_of_birth || ''}
                  onChange={(e) => updateForm('date_of_birth', e.target.value)}
                  className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white outline-none ring-cyan-300/40 transition focus:ring"
                />
              </label>

              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Giới tính</span>
                <select
                  value={form.gender || ''}
                  onChange={(e) => updateForm('gender', e.target.value)}
                  className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-white outline-none ring-cyan-300/40 transition focus:ring"
                >
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                </select>
              </label>

              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Trạng thái</span>
                <select
                  value={form.status || 'active'}
                  onChange={(e) => updateForm('status', e.target.value)}
                  className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-white outline-none ring-cyan-300/40 transition focus:ring"
                >
                  <option value="active">Đang học</option>
                  <option value="suspended">Tạm nghỉ</option>
                </select>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={closeModal}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/20"
              >
                Hủy
              </button>
              <button
                onClick={submitForm}
                className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:scale-105"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default StudentsView
