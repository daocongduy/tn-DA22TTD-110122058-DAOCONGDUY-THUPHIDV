import { useState, useEffect } from 'react'
import { Search, Pencil, Trash2, Plus, ChevronLeft, ChevronRight, X } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/format'

const ORANGE = '#e65100'
const PAGE_SIZE = 8

const STATUS_MAP = {
  0:        { label: 'Đã thu đủ', bg: '#dcfce7', color: '#16a34a' },
  pending:  { label: 'Cần thu',   bg: '#fff3e0', color: ORANGE },
  overdue:  { label: 'Quá hạn',  bg: '#fef2f2', color: '#dc2626' },
  partial:  { label: 'Còn nợ',   bg: '#fef2f2', color: '#dc2626' },
}

function getDebtStatus(debt) {
  const d = Number(debt || 0)
  if (d === 0) return STATUS_MAP[0]
  return STATUS_MAP.pending
}

const initialForm = { full_name: '', date_of_birth: '', gender: 'male', class_id: '', parent_id: '', status: 'active', notes: '' }

export default function StaffStudentsView() {
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [parents, setParents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterClass, setFilterClass] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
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
    Promise.all([
      apiClient.get('/students'),
      apiClient.get('/classes'),
      apiClient.get('/users').catch(() => ({ data: [] })),
    ])
      .then(([s, c, u]) => {
        setStudents(s.data ?? [])
        setClasses(c.data ?? [])
        setParents((u.data ?? []).filter(x => x.role === 'parent'))
      })
      .catch(() => showToast('Lỗi tải dữ liệu', false))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchAll() }, [])

  function openCreate() { setForm(initialForm); setEditId(null); setSaveError(''); setIsModalOpen(true) }
  function openEdit(s) {
    setForm({ full_name: s.full_name, date_of_birth: s.date_of_birth?.split('T')[0] ?? '', gender: s.gender ?? 'male', class_id: s.class_id ?? '', parent_id: s.parent_id ?? '', status: s.status ?? 'active', notes: s.notes ?? '' })
    setEditId(s.id)
    setSaveError('')
    setIsModalOpen(true)
  }

  async function save() {
    if (!form.full_name) { setSaveError('Vui lòng nhập họ tên'); return }
    if (!form.class_id) { setSaveError('Vui lòng chọn lớp'); return }
    setSaving(true)
    setSaveError('')
    try {
      const payload = { ...form, class_id: Number(form.class_id), parent_id: form.parent_id ? Number(form.parent_id) : null }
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
      setSaveError(e?.message || 'Lỗi lưu dữ liệu')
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
    const matchSearch = !search || s.full_name?.toLowerCase().includes(search.toLowerCase()) || s.parent_name?.toLowerCase().includes(search.toLowerCase())
    const matchClass = !filterClass || String(s.class_id) === filterClass
    const debt = Number(s.total_debt || 0)
    const matchStatus = !filterStatus || (filterStatus === 'paid' && debt === 0) || (filterStatus === 'pending' && debt > 0)
    return matchSearch && matchClass && matchStatus
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#fff3e0' : '#fef2f2', border: `1px solid ${toast.ok ? '#ffcc80' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? ORANGE : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <h1 style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>2. DANH SÁCH HỌC SINH</h1>

      {/* Filters + Button */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <select value={filterClass} onChange={e => { setFilterClass(e.target.value); setPage(1) }}
          style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#374151', minWidth: 130 }}>
          <option value="">Tất cả lớp</option>
          {classes.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
        </select>

        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
          style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#374151', minWidth: 150 }}>
          <option value="">Tất cả trạng thái</option>
          <option value="paid">Đã thu đủ</option>
          <option value="pending">Cần thu</option>
        </select>

        <div style={{ position: 'relative', flex: 1, maxWidth: 260 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Tìm kiếm học sinh..."
            style={{ width: '100%', paddingLeft: 30, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box', color: '#111827' }}
            onFocus={e => e.target.style.borderColor = ORANGE}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>

        <div style={{ marginLeft: 'auto' }}>
          <button onClick={openCreate}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: ORANGE, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            <Plus size={15} /> Thêm học sinh
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #ffe0b2', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#fff8f0', borderBottom: '1px solid #ffe0b2' }}>
              {['STT', 'Họ và tên', 'Lớp', 'Phụ huynh', 'SĐT', 'Cần phải thu', 'Trạng thái', 'Hành động'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Không có dữ liệu</td></tr>
            ) : paged.map((s, i) => {
              const debt = Number(s.total_debt || 0)
              const st = getDebtStatus(debt)
              return (
                <tr key={s.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fff8f0'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{s.full_name}</td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>{s.class_name || '—'}</td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>{s.parent_name || '—'}</td>
                  <td style={{ padding: '10px 12px', color: '#6b7280' }}>{s.parent_phone || '—'}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: debt > 0 ? '#dc2626' : '#16a34a' }}>
                    {formatCurrency(debt)}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: st.bg, color: st.color }}>
                      {st.label}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => openEdit(s)} style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #ffcc80', background: '#fff3e0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Pencil size={13} color={ORANGE} />
                      </button>
                      <button onClick={() => deleteStudent(s.id)} style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '14px', borderTop: '1px solid #f3f4f6' }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                style={{ width: 30, height: 30, borderRadius: 6, border: p === page ? 'none' : '1px solid #e5e7eb', background: p === page ? ORANGE : '#fff', color: p === page ? '#fff' : '#374151', fontWeight: p === page ? 700 : 500, cursor: 'pointer', fontSize: 13 }}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              style={{ width: 30, height: 30, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
      {/* Modal thêm/sửa học sinh */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.45)', padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', width: '100%', maxWidth: 500, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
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
                  placeholder="Nhập họ tên học sinh"
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = ORANGE}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Ngày sinh</span>
                <input type="date" value={form.date_of_birth} onChange={e => setForm(p => ({ ...p, date_of_birth: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = ORANGE}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Giới tính</span>
                <select value={form.gender} onChange={e => setForm(p => ({ ...p, gender: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                </select>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Lớp *</span>
                <select value={form.class_id} onChange={e => setForm(p => ({ ...p, class_id: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
                  <option value="">-- Chọn lớp --</option>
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
                <select value={form.parent_id} onChange={e => setForm(p => ({ ...p, parent_id: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
                  <option value="">-- Chọn phụ huynh (không bắt buộc) --</option>
                  {parents.map(p => <option key={p.id} value={p.id}>{p.full_name} — {p.email}</option>)}
                </select>
              </label>
            </div>

            {saveError && (
              <div style={{ marginTop: 12, padding: '8px 12px', borderRadius: 7, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626' }}>
                ⚠️ {saveError}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button onClick={() => setIsModalOpen(false)}
                style={{ padding: '8px 18px', borderRadius: 7, border: '1px solid #e5e7eb', background: '#fff', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                Hủy
              </button>
              <button onClick={save} disabled={saving}
                style={{ padding: '8px 22px', borderRadius: 7, border: 'none', background: saving ? '#ffcc80' : ORANGE, color: '#fff', fontSize: 13, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}>
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
