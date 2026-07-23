import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, X, Search, Filter, CheckCircle, AlertCircle } from 'lucide-react'
import apiClient from '../services/apiClient'

const initialForm = {
  name: '', code: '', address: '', phone: '', email: '',
  principal_name: '', description: '',
  admin_username: '', admin_password: '123456', admin_email: ''
}
const PAGE_SIZE = 8

const MOCK_SCHOOLS = [
  { id: 1, name: 'Mầm non Hoa Sen',    code: 'HS01', address: '123 Nguyễn Văn Cừ, Q.1', principal_name: 'Trần Thị Mai',    phone: '0901234567', active: 1 },
  { id: 2, name: 'Mầm non Bé Ngoan',   code: 'BN01', address: '45 Lê Lợi, Q.3',          principal_name: 'Nguyễn Văn Nam',  phone: '0912345678', active: 1 },
  { id: 3, name: 'Mầm non Ánh Dương',  code: 'AD01', address: '78 Trần Hưng Đạo, Q.5',   principal_name: 'Lê Văn Dũng',    phone: '0903456789', active: 1 },
  { id: 4, name: 'Mầm non Hạnh Phúc',  code: 'HP01', address: '12 Phan Đăng Lưu, Q.PN',  principal_name: 'Phạm Thị Hương', phone: '0944567800', active: 1 },
  { id: 5, name: 'Mầm non Tuổi Thơ',   code: 'TT01', address: '56 Hoàng Hoa Thám, Q.TB', principal_name: 'Vũ Văn Thành',   phone: '0905678001', active: 0 },
]

export default function SchoolsView() {
  const [schools, setSchools] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState(null)
  const [confirmToggle, setConfirmToggle] = useState(null)
  const [saveError, setSaveError] = useState('')
  const [viewSchool, setViewSchool] = useState(null)
  const [impersonating, setImpersonating] = useState(false)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3500)
  }

  function fetchSchools() {
    setLoading(true)
    apiClient.get('/schools')
      .then(res => setSchools(res.data ?? []))
      .catch(() => setSchools(MOCK_SCHOOLS))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchSchools() }, [])

  function openCreate() { setForm(initialForm); setEditId(null); setSaveError(''); setIsModalOpen(true) }
  function openEdit(row) {
    setForm({ name: row.name, code: row.code, address: row.address ?? '', phone: row.phone ?? '', email: row.email ?? '', principal_name: row.principal_name ?? '', description: row.description ?? '', admin_username: '', admin_password: '', admin_email: '' })
    setEditId(row.id); setSaveError(''); setIsModalOpen(true)
  }

  async function save() {
    if (!form.name || !form.code) { setSaveError('Vui lòng nhập tên và mã trường'); return }
    if (!editId && !form.admin_username) { setSaveError('Vui lòng nhập tên đăng nhập cho trường'); return }
    if (!editId && !form.admin_email) { setSaveError('Vui lòng nhập email đăng nhập cho trường'); return }
    setSaving(true); setSaveError('')
    try {
      if (editId) {
        const { code, admin_username, admin_password, admin_email, ...updateData } = form
        await apiClient.put(`/schools/${editId}`, updateData)
        showToast('Cập nhật trường thành công')
      } else {
        const res = await apiClient.post('/schools', form)
        showToast(res.message || 'Thêm trường thành công')
      }
      setIsModalOpen(false)
      // Đợi 300ms rồi reload để đảm bảo DB đã commit
      setTimeout(() => fetchSchools(), 300)
    } catch (err) {
      const msg = err?.message || 'Lưu thất bại'
      setSaveError(msg)
      // Nếu lỗi trùng tên/mã thì gợi ý
      if (msg.includes('Duplicate') || msg.includes('trùng') || msg.includes('tồn tại')) {
        setSaveError('Tên trường, mã trường hoặc email đã tồn tại. Vui lòng dùng tên/mã khác.')
      }
    }
    finally { setSaving(false) }  }

  async function enterSchool(schoolId) {
    setImpersonating(true)
    try {
      const res = await apiClient.post(`/schools/${schoolId}/impersonate`)
      if (res.success) {
        localStorage.setItem('fee-system-auth', JSON.stringify({ token: res.data.token, user: res.data.user }))
        window.location.href = '/school'
      }
    } catch (e) {
      showToast(e?.message || 'Trường chưa có tài khoản admin. Hãy tạo tài khoản trước.', false)
      setViewSchool(null)
    } finally { setImpersonating(false) }
  }

  async function doToggle() {
    if (!confirmToggle) return
    const { id } = confirmToggle; setConfirmToggle(null)
    try {
      await apiClient.post(`/schools/${id}/toggle`)
      showToast('Đã cập nhật trạng thái trường'); fetchSchools()
    } catch (err) { showToast(err?.message || 'Thao tác thất bại', false) }
  }

  const filtered = schools.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.address?.toLowerCase().includes(search.toLowerCase())
  )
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

      {/* Confirm toggle */}
      {confirmToggle && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.35)' }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '28px 32px', width: 360, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <h4 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: '0 0 12px' }}>Xác nhận thao tác</h4>
            <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 24px' }}>
              Bạn có chắc muốn <strong>{confirmToggle.isActive ? 'tạm dừng' : 'kích hoạt'}</strong> trường này?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button onClick={() => setConfirmToggle(null)} style={{ padding: '9px 20px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13.5, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>Hủy</button>
              <button onClick={doToggle} style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: confirmToggle.isActive ? '#dc2626' : '#16a34a', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>
                {confirmToggle.isActive ? 'Tạm dừng' : 'Kích hoạt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Vào trường */}
      {viewSchool && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.45)' }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: '28px 32px', width: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🏫</div>
                <div>
                  <h4 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: 0 }}>{viewSchool.name}</h4>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Mã: {viewSchool.code}</p>
                </div>
              </div>
              <button onClick={() => setViewSchool(null)} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} color="#6b7280" />
              </button>
            </div>

            <div style={{ background: '#f9fafb', borderRadius: 10, padding: '14px 16px', marginBottom: 16 }}>
              {[
                { label: 'Địa chỉ', value: viewSchool.address || '—' },
                { label: 'Quản lý', value: viewSchool.principal_name || '—' },
                { label: 'Điện thoại', value: viewSchool.phone || '—' },
                { label: 'Học sinh', value: `${viewSchool.total_students || 0} học sinh` },
                { label: 'Lớp học', value: `${viewSchool.total_classes || 0} lớp` },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ fontSize: 12, color: '#9ca3af' }}>{r.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>{r.value}</span>
                </div>
              ))}
            </div>

            <div style={{ background: '#eff6ff', borderRadius: 10, padding: '12px 14px', marginBottom: 20, border: '1px solid #bfdbfe', fontSize: 12, color: '#374151' }}>
              💡 Nhấn <strong>"Vào trường ngay"</strong> để đăng nhập với tư cách Admin trường (không cần nhập mật khẩu).
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setViewSchool(null)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                Đóng
              </button>
              <button onClick={() => enterSchool(viewSchool.id)} disabled={impersonating}
                style={{ flex: 2, padding: '10px', borderRadius: 8, border: 'none', background: impersonating ? '#86efac' : '#16a34a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: impersonating ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(22,163,74,0.3)' }}>
                {impersonating ? 'Đang vào...' : '🏫 Vào trường ngay'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Danh sách trường</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={openCreate} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 18px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(124,58,237,0.30)' }}>
            <Plus size={16} /> Thêm trường
          </button>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Tìm kiếm trường..."
              style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', width: 200, background: '#fff', color: '#111827' }} />
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
              {['STT', 'Tên trường', 'Địa chỉ', 'Quản lý', 'SĐT', 'Trạng thái', 'Hành động'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Không có dữ liệu</td></tr>
            ) : paged.map((s, i) => (
              <tr key={s.id} style={{ borderBottom: '1px solid #f9fafb' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.background = '#fff'}
              >
                <td style={{ padding: '13px 16px', color: '#6b7280' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td style={{ padding: '13px 16px', fontWeight: 700, color: '#111827' }}>{s.name}</td>
                <td style={{ padding: '13px 16px', color: '#6b7280', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.address || '—'}</td>
                <td style={{ padding: '13px 16px', color: '#374151' }}>{s.principal_name || '—'}</td>
                <td style={{ padding: '13px 16px', color: '#374151' }}>{s.phone || '—'}</td>
                <td style={{ padding: '13px 16px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: s.active == 1 ? '#dcfce7' : '#fee2e2', color: s.active == 1 ? '#16a34a' : '#dc2626' }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.active == 1 ? '#16a34a' : '#dc2626' }} />
                    {s.active == 1 ? 'Hoạt động' : 'Tạm dừng'}
                  </span>
                </td>
                <td style={{ padding: '13px 16px' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button onClick={() => openEdit(s)} style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#f5f3ff'; e.currentTarget.style.borderColor = '#7c3aed' }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#e5e7eb' }}>
                      <Pencil size={13} color="#7c3aed" />
                    </button>
                    <button onClick={() => setConfirmToggle({ id: s.id, isActive: s.active == 1 })} style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.borderColor = '#dc2626' }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#e5e7eb' }}>
                      <Trash2 size={13} color="#dc2626" />
                    </button>
                    <button onClick={() => setViewSchool(s)}
                      style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid #bbf7d0', background: '#f0fdf4', cursor: 'pointer', fontSize: 11, fontWeight: 700, color: '#16a34a', whiteSpace: 'nowrap' }}>
                      🏫 Vào trường
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '16px', borderTop: '1px solid #f0f0f0' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                style={{ width: 32, height: 32, borderRadius: 8, border: p === page ? 'none' : '1px solid #e5e7eb', background: p === page ? '#7c3aed' : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 13 }}>{p}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
          </div>
        )}
      </div>

      {/* Modal thêm/sửa trường */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: '28px 32px', width: '100%', maxWidth: 540, boxShadow: '0 20px 60px rgba(0,0,0,0.15)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h4 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>
                {editId ? 'Cập nhật trường' : '+ Thêm trường mới'}
              </h4>
              <button onClick={() => setIsModalOpen(false)} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} color="#6b7280" />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { key: 'name',           label: 'Tên trường *',  span: true },
                { key: 'code',           label: 'Mã trường *' },
                { key: 'principal_name', label: 'Họ và tên hiệu trưởng' },
                { key: 'phone',          label: 'Số điện thoại' },
                { key: 'email',          label: 'Email trường',  span: true },
                { key: 'address',        label: 'Địa chỉ',       span: true },
              ].map(({ key, label, span }) => (
                <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 5, gridColumn: span ? '1 / -1' : 'auto' }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#374151' }}>{label}</span>
                  <input value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    style={{ padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', color: '#111827', background: '#fff', width: '100%', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = '#7c3aed'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </label>
              ))}

              {!editId && (
                <>
                  <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #f0f0f0', paddingTop: 16, marginTop: 4 }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: 0.5, margin: 0 }}>
                      🔐 Tài khoản đăng nhập cho trường
                    </p>
                    <p style={{ fontSize: 11, color: '#9ca3af', margin: '4px 0 0' }}>Admin trường sẽ dùng thông tin này để đăng nhập</p>
                  </div>
                  {[
                    { key: 'admin_username', label: 'Tên đăng nhập *', placeholder: 'VD: admin_hoasen', type: 'text' },
                    { key: 'admin_email',    label: 'Email đăng nhập *', placeholder: 'VD: admin@hoasen.edu.vn', type: 'email' },
                    { key: 'admin_password', label: 'Mật khẩu *', placeholder: 'Mặc định: 123456', type: 'password' },
                  ].map(({ key, label, placeholder, type }) => (
                    <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: '#374151' }}>{label}</span>
                      <input type={type} value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                        placeholder={placeholder}
                        style={{ padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', color: '#111827', background: '#fff', width: '100%', boxSizing: 'border-box' }}
                        onFocus={e => e.target.style.borderColor = '#7c3aed'}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                      />
                    </label>
                  ))}
                </>
              )}
            </div>

            {saveError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#dc2626', marginTop: 12 }}>
                <AlertCircle size={15} /> {saveError}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
              <button onClick={() => setIsModalOpen(false)} style={{ padding: '9px 20px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13.5, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>Hủy</button>
              <button onClick={save} disabled={saving}
                style={{ padding: '9px 24px', borderRadius: 8, border: 'none', background: saving ? '#c4b5fd' : '#7c3aed', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(124,58,237,0.30)' }}>
                {saving ? 'Đang lưu...' : editId ? 'Lưu' : 'Tạo trường & tài khoản'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
