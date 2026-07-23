import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, X, Search, CheckCircle, AlertCircle } from 'lucide-react'
import apiClient from '../services/apiClient'

const PAGE_SIZE = 8

const ROLE_LABEL = {
  admin_system: 'Admin hệ thống',
  admin_school: 'Quản lý trường',
  staff: 'Nhân viên',
  parent: 'Phụ huynh',
}

const ROLE_COLOR = {
  admin_system: { bg: '#ede9fe', color: '#7c3aed' },
  admin_school: { bg: '#dcfce7', color: '#16a34a' },
  staff:        { bg: '#ffedd5', color: '#ea580c' },
  parent:       { bg: '#dbeafe', color: '#2563eb' },
}

const initialForm = { full_name: '', email: '', phone: '', role: 'staff', password: '123456', school_id: '' }

const MOCK_USERS = [
  { id: 1, full_name: 'Trần Thị Mai',   email: 'tranthimai@gmail.com',   role: 'admin_school', school_name: 'Mầm non Hoa Sen',   status: 'active' },
  { id: 2, full_name: 'Nguyễn Văn Nam', email: 'nguyenvannam@gmail.com', role: 'admin_school', school_name: 'Mầm non Bé Ngoan',  status: 'active' },
  { id: 3, full_name: 'Lê Văn Dũng',    email: 'levandung@gmail.com',    role: 'admin_school', school_name: 'Mầm non Ánh Dương', status: 'active' },
  { id: 4, full_name: 'Phạm Thị Hương', email: 'phamthuong@gmail.com',   role: 'staff',        school_name: 'Mầm non Hạnh Phúc', status: 'active' },
  { id: 5, full_name: 'Nguyễn Thị Lan', email: 'nguyenthilan@gmail.com', role: 'staff',        school_name: 'Mầm non Hoa Sen',   status: 'active' },
  { id: 6, full_name: 'Vũ Văn Thành',   email: 'vuvanhanh@gmail.com',    role: 'staff',        school_name: 'Mầm non Tuổi Thơ',  status: 'inactive' },
  { id: 7, full_name: 'Đỗ Thị Hằng',    email: 'dothihang@gmail.com',    role: 'staff',        school_name: 'Mầm non Hạnh Phúc', status: 'active' },
  { id: 8, full_name: 'Bùi Thị Loan',   email: 'buthiloan@gmail.com',    role: 'staff',        school_name: 'Mầm non Tuổi Thơ',  status: 'active' },
  { id: 9, full_name: 'Hoàng Văn Hòa',  email: 'hoangvanhoa@gmail.com',  role: 'parent',       school_name: 'Mầm non Hoa Sen',   status: 'active' },
  { id: 10, full_name: 'Lý Thị Bích',   email: 'lythibich@gmail.com',    role: 'parent',       school_name: 'Mầm non Bé Ngoan',  status: 'active' },
]

function UsersView() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [toast, setToast] = useState(null)
  const [confirmToggle, setConfirmToggle] = useState(null) // { id, isActive, name }

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  function fetchUsers() {
    setLoading(true)
    apiClient.get('/users')
      .then(res => {
        const data = res.data ?? []
        setUsers(data.length > 0 ? data : MOCK_USERS)
      })
      .catch(() => setUsers(MOCK_USERS))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchUsers() }, [])

  function openCreate() { setForm(initialForm); setEditId(null); setSaveError(''); setIsModalOpen(true) }
  function openEdit(row) {
    setForm({ full_name: row.full_name, email: row.email, phone: row.phone ?? '', role: row.role, password: '', school_id: row.school_id ?? '' })
    setEditId(row.id)
    setSaveError('')
    setIsModalOpen(true)
  }

  async function save() {
    if (!form.full_name || !form.email) { setSaveError('Vui lòng nhập họ tên và email'); return }
    setSaving(true)
    setSaveError('')
    try {
      if (editId) {
        await apiClient.put(`/users/${editId}`, form)
        showToast('Cập nhật người dùng thành công')
      } else {
        await apiClient.post('/users', form)
        showToast('Thêm người dùng thành công')
      }
      setIsModalOpen(false)
      fetchUsers()
    } catch (err) {
      setSaveError(err?.message || 'Lưu thất bại. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  async function doToggle() {
    if (!confirmToggle) return
    const { id, isActive } = confirmToggle
    setConfirmToggle(null)
    try {
      await apiClient.post(`/users/${id}/toggle`)
      showToast(`Đã ${isActive ? 'tạm dừng' : 'kích hoạt'} tài khoản`)
      fetchUsers()
    } catch (err) {
      showToast(err?.message || 'Thao tác thất bại', false)
    }
  }

  const filtered = users.filter(u => {
    const matchSearch = u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
    const matchRole = !filterRole || u.role === filterRole
    const matchStatus = !filterStatus || u.status === filterStatus
    return matchSearch && matchRole && matchStatus
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 100, display: 'flex', alignItems: 'center', gap: 10, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 12, padding: '12px 18px', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: 14, fontWeight: 600, color: toast.ok ? '#16a34a' : '#dc2626' }}>
          {toast.ok ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {toast.msg}
        </div>
      )}

      {/* Confirm dialog */}
      {confirmToggle && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.35)' }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '28px 32px', width: 380, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AlertCircle size={22} color="#ea580c" />
              </div>
              <h4 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: 0 }}>Xác nhận thao tác</h4>
            </div>
            <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 6px', lineHeight: 1.6 }}>
              Bạn có chắc muốn <strong>{confirmToggle.isActive ? 'tạm dừng' : 'kích hoạt'}</strong> tài khoản:
            </p>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: '0 0 24px' }}>{confirmToggle.name}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button onClick={() => setConfirmToggle(null)} style={{ padding: '9px 20px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13.5, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                Hủy
              </button>
              <button onClick={doToggle} style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: confirmToggle.isActive ? '#dc2626' : '#16a34a', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>
                {confirmToggle.isActive ? 'Tạm dừng' : 'Kích hoạt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Danh sách người dùng</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={openCreate}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 18px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(124,58,237,0.30)', transition: 'all 0.18s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#6d28d9'}
            onMouseLeave={e => e.currentTarget.style.background = '#7c3aed'}
          >
            <Plus size={16} /> Thêm người dùng
          </button>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Tìm kiếm người dùng..."
              style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', width: 210, background: '#fff', color: '#111827' }}
              onFocus={e => e.target.style.borderColor = '#7c3aed'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10 }}>
        <select value={filterRole} onChange={e => { setFilterRole(e.target.value); setPage(1) }}
          style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, color: '#374151', background: '#fff', outline: 'none', cursor: 'pointer' }}>
          <option value="">Tất cả vai trò</option>
          <option value="admin_school">Quản lý trường</option>
          <option value="staff">Nhân viên</option>
          <option value="parent">Phụ huynh</option>
        </select>
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
          style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, color: '#374151', background: '#fff', outline: 'none', cursor: 'pointer' }}>
          <option value="">Tất cả trạng thái</option>
          <option value="active">Hoạt động</option>
          <option value="inactive">Tạm dừng</option>
        </select>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
              {['STT', 'Họ và tên', 'Email', 'Vai trò', 'Trường', 'Trạng thái', 'Hành động'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Không có dữ liệu</td></tr>
            ) : paged.map((u, i) => {
              const roleStyle = ROLE_COLOR[u.role] || { bg: '#f3f4f6', color: '#6b7280' }
              return (
                <tr key={u.id} style={{ borderBottom: '1px solid #f9fafb', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '13px 16px', color: '#6b7280', fontWeight: 500 }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: roleStyle.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: roleStyle.color, flexShrink: 0 }}>
                        {u.full_name?.split(' ').slice(-1)[0]?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: '#111827' }}>{u.full_name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '13px 16px', color: '#6b7280' }}>{u.email}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: roleStyle.bg, color: roleStyle.color }}>
                      {ROLE_LABEL[u.role] || u.role}
                    </span>
                  </td>
                  <td style={{ padding: '13px 16px', color: '#374151' }}>{u.school_name || '—'}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: u.status === 'active' ? '#dcfce7' : '#fee2e2', color: u.status === 'active' ? '#16a34a' : '#dc2626' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: u.status === 'active' ? '#16a34a' : '#dc2626' }} />
                      {u.status === 'active' ? 'Hoạt động' : 'Tạm dừng'}
                    </span>
                  </td>
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openEdit(u)}
                        style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.borderColor = '#7c3aed' }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#e5e7eb' }}
                      >
                        <Pencil size={13} color="#7c3aed" />
                      </button>
                      <button onClick={() => setConfirmToggle({ id: u.id, isActive: u.status === 'active', name: u.full_name })}
                        style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.borderColor = '#dc2626' }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#e5e7eb' }}
                      >
                        <Trash2 size={13} color="#dc2626" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '16px', borderTop: '1px solid #f0f0f0' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                style={{ width: 32, height: 32, borderRadius: 8, border: p === page ? 'none' : '1px solid #e5e7eb', background: p === page ? '#7c3aed' : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 13 }}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
          </div>
        )}
      </div>

      {/* Modal thêm/sửa */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: '28px 32px', width: '100%', maxWidth: 500, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h4 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>
                {editId ? 'Cập nhật người dùng' : '+ Thêm người dùng'}
              </h4>
              <button onClick={() => setIsModalOpen(false)} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} color="#6b7280" />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { key: 'full_name', label: 'Họ và tên *', span: true },
                { key: 'email',     label: 'Email *' },
                { key: 'phone',     label: 'Số điện thoại' },
              ].map(({ key, label, span }) => (
                <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 5, gridColumn: span ? '1 / -1' : 'auto' }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#374151' }}>{label}</span>
                  <input value={form[key] || ''} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    disabled={key === 'email' && !!editId}
                    style={{ padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', color: '#111827', background: key === 'email' && editId ? '#f9fafb' : '#fff', width: '100%', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = '#7c3aed'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </label>
              ))}

              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: '#374151' }}>Vai trò</span>
                <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                  style={{ padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', color: '#111827', background: '#fff' }}
                  onFocus={e => e.target.style.borderColor = '#7c3aed'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                >
                  <option value="admin_school">Quản lý trường</option>
                  <option value="staff">Nhân viên</option>
                  <option value="parent">Phụ huynh</option>
                </select>
              </label>

              {!editId && (
                <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#374151' }}>Mật khẩu</span>
                  <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    style={{ padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', color: '#111827', background: '#fff', width: '100%', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = '#7c3aed'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </label>
              )}
            </div>

            {saveError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#dc2626', marginTop: 14 }}>
                <AlertCircle size={15} /> {saveError}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
              <button onClick={() => setIsModalOpen(false)} style={{ padding: '9px 20px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13.5, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                Hủy
              </button>
              <button onClick={save} disabled={saving || !form.full_name || !form.email}
                style={{ padding: '9px 24px', borderRadius: 8, border: 'none', background: saving ? '#c4b5fd' : '#7c3aed', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(124,58,237,0.30)' }}>
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UsersView
