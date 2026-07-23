import { useState, useEffect } from 'react'
import { Plus, Pencil, Power, X, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import apiClient from '../../services/apiClient'

const GREEN = '#2e7d32'
const PAGE_SIZE = 8

const initialForm = { full_name: '', email: '', phone: '', role: 'staff', password: '123456', username: '' }

const ROLE_LABEL = {
  admin_school: 'Admin trường',
  staff: 'Nhân viên',
  teacher: 'Giáo viên CN',
}
const ROLE_COLOR = {
  admin_school: { bg: '#ede9fe', color: '#7c3aed' },
  staff:        { bg: '#dcfce7', color: GREEN },
  teacher:      { bg: '#dbeafe', color: '#1d4ed8' },
}

export default function SchoolStaffView() {
  const [staffList, setStaffList] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  function fetchStaff() {
    setLoading(true)
    apiClient.get('/staff')
      .then(res => setStaffList(res.data ?? []))
      .catch(() => showToast('Lỗi tải dữ liệu', false))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchStaff() }, [])

  function openCreate() { setForm(initialForm); setEditId(null); setIsModalOpen(true) }
  function openEdit(row) {
    setForm({ full_name: row.full_name, email: row.email, phone: row.phone ?? '', role: row.role, password: '', username: row.username ?? '' })
    setEditId(row.id)
    setIsModalOpen(true)
  }

  async function save() {
    if (!form.full_name || !form.email) { showToast('Vui lòng nhập đủ thông tin', false); return }
    if (!editId && !form.username) { showToast('Vui lòng nhập tên đăng nhập', false); return }
    setSaving(true)
    try {
      if (editId) {
        await apiClient.put(`/staff/${editId}`, form)
        showToast('Cập nhật thành công')
      } else {
        await apiClient.post('/staff', form)
        showToast('Thêm nhân viên thành công')
      }
      setIsModalOpen(false)
      fetchStaff()
    } catch (e) {
      showToast(e?.message || 'Lỗi lưu dữ liệu', false)
    } finally { setSaving(false) }
  }

  async function toggle(id) {
    try {
      await apiClient.post(`/staff/${id}/toggle`)
      showToast('Đã cập nhật trạng thái')
      fetchStaff()
    } catch { showToast('Lỗi', false) }
  }

  const filtered = staffList.filter(s => !search || s.full_name?.toLowerCase().includes(search.toLowerCase()) || s.email?.toLowerCase().includes(search.toLowerCase()))
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const active = staffList.filter(s => s.status === 'active').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? GREEN : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>4. QUẢN LÝ NHÂN VIÊN</h1>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Tổng: {staffList.length} | Hoạt động: {active}</span>
          <button onClick={openCreate}
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            <Plus size={15} /> Thêm nhân viên
          </button>
        </div>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: 280 }}>
        <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
          placeholder="Tìm kiếm nhân viên..."
          style={{ width: '100%', paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
          onFocus={e => e.target.style.borderColor = GREEN}
          onBlur={e => e.target.style.borderColor = '#e5e7eb'}
        />
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e8f5e9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              {['STT', 'Họ tên', 'Email', 'SĐT', 'Vai trò', 'Trạng thái', 'Hành động'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Không có dữ liệu</td></tr>
            ) : paged.map((s, i) => {
              const roleStyle = ROLE_COLOR[s.role] || { bg: '#f3f4f6', color: '#6b7280' }
              return (
                <tr key={s.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{s.full_name}</td>
                  <td style={{ padding: '10px 12px', color: '#6b7280' }}>{s.email}</td>
                  <td style={{ padding: '10px 12px', color: '#6b7280' }}>{s.phone || '—'}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: roleStyle.bg, color: roleStyle.color }}>
                      {ROLE_LABEL[s.role] || s.role}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: s.status === 'active' ? '#dcfce7' : '#fee2e2', color: s.status === 'active' ? GREEN : '#dc2626' }}>
                      {s.status === 'active' ? 'Đang làm' : 'Tạm dừng'}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => openEdit(s)} style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid #bbf7d0`, background: '#f0fdf4', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Pencil size={13} color={GREEN} />
                      </button>
                      <button onClick={() => toggle(s.id)} style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid ${s.status === 'active' ? '#fecaca' : '#bbf7d0'}`, background: s.status === 'active' ? '#fef2f2' : '#f0fdf4', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Power size={13} color={s.status === 'active' ? '#dc2626' : GREEN} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '12px', borderTop: '1px solid #f3f4f6' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                style={{ width: 28, height: 28, borderRadius: 6, border: p === page ? 'none' : '1px solid #e5e7eb', background: p === page ? GREEN : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 12 }}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h4 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: 0 }}>{editId ? 'Cập nhật nhân viên' : 'Thêm nhân viên'}</h4>
              <button onClick={() => setIsModalOpen(false)} style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} color="#6b7280" />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <label style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Họ tên *</span>
                <input value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Email *</span>
                <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  disabled={!!editId}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: editId ? '#f9fafb' : '#fff' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Điện thoại</span>
                <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Vai trò</span>
                <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}>
                  <option value="staff">Nhân viên</option>
                  <option value="teacher">Giáo viên chủ nhiệm</option>
                  <option value="admin_school">Admin trường</option>
                </select>
              </label>
              {!editId && (
                <>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Tên đăng nhập *</span>
                    <input value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                      placeholder="VD: nguyen_thi_lan"
                      style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                      onFocus={e => e.target.style.borderColor = GREEN}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Mật khẩu *</span>
                    <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                      placeholder="Mặc định: 123456"
                      style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                      onFocus={e => e.target.style.borderColor = GREEN}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </label>
                </>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button onClick={() => setIsModalOpen(false)}
                style={{ padding: '8px 18px', borderRadius: 7, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                Hủy
              </button>
              <button onClick={save} disabled={saving}
                style={{ padding: '8px 22px', borderRadius: 7, border: 'none', background: saving ? '#86efac' : GREEN, color: '#fff', fontSize: 13, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}>
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
