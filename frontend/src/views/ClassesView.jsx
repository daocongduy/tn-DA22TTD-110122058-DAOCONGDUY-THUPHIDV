import { useState, useEffect } from 'react'
import { Plus, Pencil, X, School } from 'lucide-react'
import StatCard from '../components/StatCard'
import DataTable from '../components/DataTable'
import apiClient from '../services/apiClient'

const initialForm = { name: '', code: '', level: '', capacity: 30, teacher_id: '' }

const LEVELS = ['Mầm', 'Chồi', 'Lá']

function ClassesView() {
  const [classes, setClasses] = useState([])
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)

  function fetchAll() {
    setLoading(true)
    Promise.all([apiClient.get('/classes'), apiClient.get('/staff')])
      .then(([c, s]) => { setClasses(c.data ?? []); setStaff(s.data ?? []) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchAll() }, [])

  function openCreate() { setForm(initialForm); setEditId(null); setIsModalOpen(true) }
  function openEdit(row) {
    setForm({ name: row.name, code: row.code, level: row.level ?? '', capacity: row.capacity ?? 30, teacher_id: row.teacher_id ?? '' })
    setEditId(row.id)
    setIsModalOpen(true)
  }

  async function save() {
    if (!form.name || !form.code) return
    setSaving(true)
    try {
      if (editId) await apiClient.put(`/classes/${editId}`, form)
      else await apiClient.post('/classes', form)
      setIsModalOpen(false)
      fetchAll()
    } finally { setSaving(false) }
  }

  const totalStudents = classes.reduce((s, c) => s + Number(c.total_students || 0), 0)

  const columns = [
    { key: 'name',           title: 'Tên lớp' },
    { key: 'code',           title: 'Mã' },
    { key: 'level',          title: 'Khối' },
    { key: 'teacher_name',   title: 'Giáo viên chủ nhiệm' },
    { key: 'total_students', title: 'Học sinh' },
    { key: 'capacity',       title: 'Sĩ số tối đa' },
    {
      key: 'active',
      title: 'Trạng thái',
      render: (v) => (
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          v == 1 ? 'bg-emerald-500/15 text-emerald-200' : 'bg-slate-500/15 text-slate-400'
        }`}>
          {v == 1 ? 'Hoạt động' : 'Tạm dừng'}
        </span>
      ),
    },
    {
      key: 'actions',
      title: '',
      render: (_, row) => (
        <button
          onClick={() => openEdit(row)}
          className="rounded-lg border border-cyan-300/30 bg-cyan-400/10 p-1.5 text-cyan-200 transition hover:bg-cyan-400/20"
        >
          <Pencil size={14} />
        </button>
      ),
    },
  ]

  if (loading) return <p className="p-6 text-slate-300">Đang tải...</p>

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Tổng lớp"      value={classes.length} subtitle="Đang hoạt động" icon={School} />
        <StatCard title="Tổng học sinh" value={totalStudents}   subtitle="Đang học"       icon={School} />
        <StatCard title="Trung bình"    value={classes.length ? Math.round(totalStudents / classes.length) : 0} subtitle="HS/lớp" icon={School} />
      </div>

      <article className="glass-panel rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Danh sách lớp học</h3>
            <p className="text-sm text-slate-300">Quản lý lớp và phân công giáo viên.</p>
          </div>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:scale-105"
          >
            <Plus size={16} /> Thêm lớp
          </button>
        </div>
        <DataTable columns={columns} rows={classes} />
      </article>

      {isModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6">
            <div className="mb-5 flex items-center justify-between">
              <h4 className="text-lg font-semibold text-white">{editId ? 'Cập nhật lớp' : 'Thêm lớp mới'}</h4>
              <button onClick={() => setIsModalOpen(false)} className="rounded-full p-2 text-slate-300 hover:bg-white/10">
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Tên lớp *</span>
                <input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
                  className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40" />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Mã lớp *</span>
                <input value={form.code} onChange={(e) => setForm(p => ({ ...p, code: e.target.value }))}
                  className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40" />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Khối</span>
                <select value={form.level} onChange={(e) => setForm(p => ({ ...p, level: e.target.value }))}
                  className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40">
                  <option value="">-- Chọn khối --</option>
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Sĩ số tối đa</span>
                <input type="number" value={form.capacity} onChange={(e) => setForm(p => ({ ...p, capacity: e.target.value }))}
                  className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40" />
              </label>
              <label className="grid gap-1 text-sm sm:col-span-2">
                <span className="text-slate-300">Giáo viên chủ nhiệm</span>
                <select value={form.teacher_id} onChange={(e) => setForm(p => ({ ...p, teacher_id: e.target.value }))}
                  className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40">
                  <option value="">-- Chưa phân công --</option>
                  {staff.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
                </select>
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setIsModalOpen(false)}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/20">
                Hủy
              </button>
              <button onClick={save} disabled={saving || !form.name || !form.code}
                className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:scale-105 disabled:opacity-60">
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default ClassesView
