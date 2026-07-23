import { useState, useEffect } from 'react'
import { Plus, Power, X, UserRoundCheck } from 'lucide-react'
import StatCard from '../components/StatCard'
import DataTable from '../components/DataTable'
import apiClient from '../services/apiClient'

const initialForm = { full_name: '', email: '', phone: '', role: 'staff', password: '123456' }

const ROLE_LABEL = { admin_school: 'Admin trường', staff: 'Nhân viên' }
const ROLE_CLASS = { admin_school: 'bg-violet-500/15 text-violet-200', staff: 'bg-cyan-500/15 text-cyan-200' }

function StaffView() {
  const [staffList, setStaffList] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)

  function fetchStaff() {
    setLoading(true)
    apiClient.get('/staff')
      .then((res) => setStaffList(res.data ?? []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchStaff() }, [])

  function openCreate() { setForm(initialForm); setEditId(null); setIsModalOpen(true) }
  function openEdit(row) {
    setForm({ full_name: row.full_name, email: row.email, phone: row.phone ?? '', role: row.role, password: '' })
    setEditId(row.id)
    setIsModalOpen(true)
  }

  async function save() {
    if (!form.full_name || !form.email) return
    setSaving(true)
    try {
      if (editId) await apiClient.put(`/staff/${editId}`, form)
      else await apiClient.post('/staff', form)
      setIsModalOpen(false)
      fetchStaff()
    } finally { setSaving(false) }
  }

  async function toggle(id) {
    await apiClient.post(`/staff/${id}/toggle`)
    fetchStaff()
  }

  const active = staffList.filter((s) => s.status === 'active').length

  const columns = [
    { key: 'full_name', title: 'Họ tên' },
    { key: 'email',     title: 'Email' },
    { key: 'phone',     title: 'Điện thoại' },
    {
      key: 'role',
      title: 'Vai trò',
      render: (v) => (
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ROLE_CLASS[v] || ''}`}>
          {ROLE_LABEL[v] || v}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (v) => (
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          v === 'active' ? 'bg-emerald-500/15 text-emerald-200' : 'bg-slate-500/15 text-slate-400'
        }`}>
          {v === 'active' ? 'Hoạt động' : 'Tạm dừng'}
        </span>
      ),
    },
    { key: 'last_login', title: 'Đăng nhập cuối', render: (v) => v ? new Date(v).toLocaleDateString('vi-VN') : '—' },
    {
      key: 'actions',
      title: '',
      render: (_, row) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(row)}
            className="rounded-lg border border-cyan-300/30 bg-cyan-400/10 px-3 py-1.5 text-xs text-cyan-200 transition hover:bg-cyan-400/20">
            Sửa
          </button>
          <button onClick={() => toggle(row.id)}
            className={`rounded-lg border p-1.5 transition ${
              row.status === 'active'
                ? 'border-rose-300/30 bg-rose-400/10 text-rose-300 hover:bg-rose-400/20'
                : 'border-emerald-300/30 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20'
            }`}>
            <Power size={14} />
          </button>
        </div>
      ),
    },
  ]

  if (loading) return <p className="p-6 text-slate-300">Đang tải...</p>

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Tổng nhân viên" value={staffList.length} subtitle="Trong trường" icon={UserRoundCheck} />
        <StatCard title="Đang hoạt động" value={active}           subtitle="Tài khoản active" icon={UserRoundCheck} />
        <StatCard title="Tạm dừng"       value={staffList.length - active} subtitle="Bị khóa" icon={UserRoundCheck} />
      </div>

      <article className="glass-panel rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Danh sách nhân viên</h3>
            <p className="text-sm text-slate-300">Quản lý tài khoản nhân viên và admin trường.</p>
          </div>
          <button onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:scale-105">
            <Plus size={16} /> Thêm nhân viên
          </button>
        </div>
        <DataTable columns={columns} rows={staffList} />
      </article>

      {isModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6">
            <div className="mb-5 flex items-center justify-between">
              <h4 className="text-lg font-semibold text-white">{editId ? 'Cập nhật nhân viên' : 'Thêm nhân viên'}</h4>
              <button onClick={() => setIsModalOpen(false)} className="rounded-full p-2 text-slate-300 hover:bg-white/10">
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm sm:col-span-2">
                <span className="text-slate-300">Họ tên *</span>
                <input value={form.full_name} onChange={(e) => setForm(p => ({ ...p, full_name: e.target.value }))}
                  className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40" />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Email *</span>
                <input type="email" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))}
                  disabled={!!editId}
                  className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40 disabled:opacity-50" />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Điện thoại</span>
                <input value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))}
                  className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40" />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="text-slate-300">Vai trò</span>
                <select value={form.role} onChange={(e) => setForm(p => ({ ...p, role: e.target.value }))}
                  className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40">
                  <option value="staff">Nhân viên</option>
                  <option value="admin_school">Admin trường</option>
                </select>
              </label>
              {!editId && (
                <label className="grid gap-1 text-sm">
                  <span className="text-slate-300">Mật khẩu</span>
                  <input type="password" value={form.password} onChange={(e) => setForm(p => ({ ...p, password: e.target.value }))}
                    className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white outline-none focus:ring focus:ring-cyan-300/40" />
                </label>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setIsModalOpen(false)}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/20">
                Hủy
              </button>
              <button onClick={save} disabled={saving || !form.full_name || !form.email}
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

export default StaffView
