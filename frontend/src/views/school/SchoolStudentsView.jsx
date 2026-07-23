import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, X, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatDate } from '../../utils/format'

const GREEN = '#2e7d32'
const PAGE_SIZE = 10

const initialForm = {
  full_name: '', date_of_birth: '', gender: 'male',
  class_id: '', parent_id: '', status: 'active', notes: '',
  // Tạo tài khoản phụ huynh mới (chỉ khi tạo học sinh mới)
  create_parent: false,
  parent_full_name: '', parent_username: '', parent_email: '', parent_phone: '', parent_password: '123456'
}

export default function SchoolStudentsView() {
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [parents, setParents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filterClass, setFilterClass] = useState('')
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [toast, setToast] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  function fetchAll() {
    setLoading(true)
    setError(null)
    Promise.all([
      apiClient.get('/students'),
      apiClient.get('/classes'),
      apiClient.get('/school/parents').catch(() => ({ data: [] })), // lấy danh sách phụ huynh trong trường
    ])
      .then(([s, c, u]) => {
        setStudents(s.data ?? [])
        setClasses(c.data ?? [])
        setParents(u.data ?? [])
      })
      .catch(e => setError(e?.message || 'Lỗi tải dữ liệu'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchAll() }, [])

  function openCreate() { setForm(initialForm); setEditId(null); setSaveError(''); setIsModalOpen(true) }
  function openEdit(row) {
    setForm({
      full_name: row.full_name, date_of_birth: row.date_of_birth?.split('T')[0] ?? '',
      gender: row.gender ?? 'male', class_id: row.class_id ?? '',
      parent_id: row.parent_id ?? '', status: row.status ?? 'active', notes: row.notes ?? ''
    })
    setEditId(row.id)
    setSaveError('')
    setIsModalOpen(true)
  }

  async function save() {
    if (!form.full_name) { setSaveError('Vui lòng nhập họ tên học sinh'); return }
    if (!form.class_id) { setSaveError('Vui lòng chọn lớp'); return }
    // Validate tài khoản phụ huynh mới
    if (!editId && form.create_parent) {
      if (!form.parent_full_name) { setSaveError('Vui lòng nhập tên phụ huynh'); return }
      if (!form.parent_username) { setSaveError('Vui lòng nhập tên đăng nhập phụ huynh'); return }
      if (!form.parent_email) { setSaveError('Vui lòng nhập email phụ huynh'); return }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.parent_email)) {
        setSaveError('Email không hợp lệ. VD: ten@gmail.com'); return
      }
    }
    setSaving(true)
    setSaveError('')
    try {
      let parentId = form.parent_id ? Number(form.parent_id) : null

      // Tạo tài khoản phụ huynh mới nếu được chọn
      if (!editId && form.create_parent && form.parent_username) {
        const parentRes = await apiClient.post('/school/parents', {
          full_name: form.parent_full_name,
          username: form.parent_username,
          email: form.parent_email,
          phone: form.parent_phone,
          password: form.parent_password || '123456',
        })
        parentId = parentRes.data?.id || null
      }

      const payload = {
        full_name: form.full_name,
        date_of_birth: form.date_of_birth,
        gender: form.gender,
        class_id: Number(form.class_id),
        parent_id: parentId,
        status: form.status,
        notes: form.notes,
      }
      if (editId) {
        await apiClient.put(`/students/${editId}`, payload)
        showToast('Cập nhật học sinh thành công')
      } else {
        await apiClient.post('/students', payload)
        showToast('Thêm học sinh thành công')
      }
      setIsModalOpen(false)
      fetchAll()
    } catch (e) {
      const msg = e?.message || 'Lỗi lưu dữ liệu. Vui lòng thử lại.'
      // Gợi ý hành động khi trùng email/username
      if (msg.includes('Email đã tồn tại')) {
        setSaveError('Email này đã có tài khoản phụ huynh. Hãy chọn phụ huynh có sẵn từ danh sách bên trên.')
      } else if (msg.includes('Tên đăng nhập đã tồn tại')) {
        setSaveError('Tên đăng nhập này đã tồn tại. Vui lòng dùng tên khác.')
      } else {
        setSaveError(msg)
      }
    } finally { setSaving(false) }
  }

  async function deleteStudent(id) {
    if (!confirm('Xác nhận xóa học sinh này?')) return
    try {
      await apiClient.put(`/students/${id}`, { status: 'suspended' })
      showToast('Đã xóa học sinh')
      fetchAll()
    } catch { showToast('Lỗi xóa', false) }
  }

  const filtered = students.filter(s => {
    const matchSearch = !search || s.full_name?.toLowerCase().includes(search.toLowerCase())
    const matchClass = !filterClass || String(s.class_id) === filterClass
    return matchSearch && matchClass
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? GREEN : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>2. QUẢN LÝ HỌC SINH</h1>
        <button onClick={openCreate}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          <Plus size={15} /> Thêm học sinh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: '10px 14px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626' }}>
          ⚠️ {error} — <button onClick={fetchAll} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', textDecoration: 'underline', fontSize: 13 }}>Thử lại</button>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 280 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Tìm kiếm học sinh..."
            style={{ width: '100%', paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
            onFocus={e => e.target.style.borderColor = GREEN}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>
        <select value={filterClass} onChange={e => { setFilterClass(e.target.value); setPage(1) }}
          style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#374151' }}>
          <option value="">Tất cả lớp</option>
          {classes.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e8f5e9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              {['STT', 'Họ tên', 'Ngày sinh', 'Giới tính', 'Lớp', 'Phụ huynh', 'SĐT', 'Trạng thái', 'Hành động'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={9} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Không có dữ liệu</td></tr>
            ) : paged.map((s, i) => (
              <tr key={s.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                onMouseLeave={e => e.currentTarget.style.background = '#fff'}
              >
                <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{s.full_name}</td>
                <td style={{ padding: '10px 12px', color: '#6b7280' }}>{s.date_of_birth ? formatDate(s.date_of_birth) : '—'}</td>
                <td style={{ padding: '10px 12px', color: '#6b7280' }}>{s.gender === 'male' ? 'Nam' : s.gender === 'female' ? 'Nữ' : '—'}</td>
                <td style={{ padding: '10px 12px', color: '#374151' }}>{s.class_name || '—'}</td>
                <td style={{ padding: '10px 12px', color: '#374151' }}>{s.parent_name || '—'}</td>
                <td style={{ padding: '10px 12px', color: '#6b7280' }}>{s.parent_phone || '—'}</td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: s.status === 'active' ? '#dcfce7' : '#fee2e2', color: s.status === 'active' ? GREEN : '#dc2626' }}>
                    {s.status === 'active' ? 'Đang học' : 'Tạm nghỉ'}
                  </span>
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openEdit(s)} style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid #bbf7d0`, background: '#f0fdf4', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Pencil size={13} color={GREEN} />
                    </button>
                    <button onClick={() => deleteStudent(s.id)} style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Trash2 size={13} color="#dc2626" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '12px', borderTop: '1px solid #f3f4f6' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                style={{ width: 28, height: 28, borderRadius: 6, border: 'none', background: p === page ? GREEN : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 12, border: p === page ? 'none' : '1px solid #e5e7eb' }}>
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
          <div style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', width: '100%', maxWidth: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h4 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: 0 }}>
                {editId ? 'Cập nhật học sinh' : 'Thêm học sinh mới'}
              </h4>
              <button onClick={() => setIsModalOpen(false)} style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} color="#6b7280" />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <label style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Họ và tên *</span>
                <input value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Ngày sinh</span>
                <input type="date" value={form.date_of_birth} onChange={e => setForm(p => ({ ...p, date_of_birth: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Giới tính</span>
                <select value={form.gender} onChange={e => setForm(p => ({ ...p, gender: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>
                  Lớp *{' '}
                  {classes.length === 0 && (
                    <a href="/school/classes" style={{ fontSize: 11, color: '#dc2626', fontWeight: 500 }}>
                      (Chưa có lớp — tạo lớp trước)
                    </a>
                  )}
                </span>
                <select value={form.class_id} onChange={e => setForm(p => ({ ...p, class_id: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: `1.5px solid ${classes.length === 0 ? '#fca5a5' : '#e5e7eb'}`, fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
                  <option value="">{classes.length === 0 ? '⚠ Chưa có lớp nào' : '-- Chọn lớp --'}</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Trạng thái</span>
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
                  <option value="active">Đang học</option>
                  <option value="suspended">Tạm nghỉ</option>
                </select>
              </label>
              <label style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Phụ huynh</span>
                <select value={form.parent_id} onChange={e => setForm(p => ({ ...p, parent_id: e.target.value, create_parent: false }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
                  <option value="">-- Chọn phụ huynh có sẵn --</option>
                  {parents.map(p => <option key={p.id} value={p.id}>{p.full_name} — {p.email}</option>)}
                </select>
                {parents.length === 0 && !editId && (
                  <span style={{ fontSize: 11, color: '#9ca3af' }}>Chưa có phụ huynh — tick checkbox bên dưới để tạo mới</span>
                )}
              </label>

              {/* Tạo tài khoản phụ huynh mới — chỉ khi thêm học sinh mới */}
              {!editId && (
                <label style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.create_parent}
                    onChange={e => setForm(p => ({ ...p, create_parent: e.target.checked, parent_id: e.target.checked ? '' : p.parent_id }))}
                    style={{ width: 16, height: 16, accentColor: GREEN, cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: 13, fontWeight: 600, color: GREEN }}>+ Tạo tài khoản phụ huynh mới</span>
                </label>
              )}

              {!editId && form.create_parent && (
                <>
                  <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #e8f5e9', paddingTop: 12, marginTop: 4 }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: GREEN, textTransform: 'uppercase', letterSpacing: 0.5, margin: 0 }}>
                      👤 Thông tin tài khoản phụ huynh
                    </p>
                  </div>
                  {[
                    { key: 'parent_full_name', label: 'Họ tên phụ huynh *', placeholder: 'Nhập họ tên' },
                    { key: 'parent_phone',     label: 'Số điện thoại',       placeholder: 'Nhập SĐT' },
                    { key: 'parent_username',  label: 'Tên đăng nhập *',     placeholder: 'VD: nguyen_van_a' },
                    { key: 'parent_email',     label: 'Email *',             placeholder: 'VD: parent@email.com' },
                    { key: 'parent_password',  label: 'Mật khẩu',            placeholder: 'Mặc định: 123456' },
                  ].map(({ key, label, placeholder }) => (
                    <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{label}</span>
                      <input
                        type={key === 'parent_password' ? 'password' : 'text'}
                        value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                        placeholder={placeholder}
                        style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                        onFocus={e => e.target.style.borderColor = GREEN}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                      />
                    </label>
                  ))}
                </>
              )}

              <label style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Ghi chú học sinh</span>
                <input value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
            </div>

            {saveError && (
              <div style={{ marginTop: 12, padding: '8px 12px', borderRadius: 7, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626' }}>
                ⚠️ {saveError}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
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
