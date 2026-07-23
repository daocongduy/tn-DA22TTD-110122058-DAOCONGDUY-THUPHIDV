import { useState, useEffect } from 'react'
import { Plus, Pencil, X, ChevronLeft, ChevronRight } from 'lucide-react'
import apiClient from '../../services/apiClient'

const GREEN = '#2e7d32'
const PAGE_SIZE = 10
const LEVELS = ['Mầm', 'Chồi', 'Lá']

const initialForm = { name: '', code: '', level: '', capacity: 30, teacher_id: '', active: 1 }

export default function SchoolClassesView() {
  const [classes, setClasses] = useState([])
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [saveError, setSaveError] = useState('')

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  function fetchAll() {
    setLoading(true)
    Promise.all([apiClient.get('/classes'), apiClient.get('/staff')])
      .then(([c, s]) => { setClasses(c.data ?? []); setStaff(s.data ?? []) })
      .catch(() => showToast('Lỗi tải dữ liệu', false))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchAll() }, [])

  function openCreate() { setForm(initialForm); setEditId(null); setSaveError(''); setIsModalOpen(true) }
  function openEdit(row) {
    setForm({ name: row.name, code: row.code, level: row.level ?? '', capacity: row.capacity ?? 30, teacher_id: row.teacher_id ?? '', active: row.active ?? 1 })
    setEditId(row.id)
    setSaveError('')
    setIsModalOpen(true)
  }

  async function toggleClass(id, currentActive) {
    try {
      await apiClient.put(`/classes/${id}`, { active: currentActive == 1 ? 0 : 1 })
      showToast(currentActive == 1 ? 'Đã tạm dừng lớp' : 'Đã kích hoạt lớp')
      fetchAll()
    } catch { showToast('Lỗi cập nhật trạng thái', false) }
  }

  async function save() {
    if (!form.name || !form.code) { setSaveError('Vui lòng nhập tên và mã lớp'); return }
    setSaving(true)
    setSaveError('')
    try {
      if (editId) {
        await apiClient.put(`/classes/${editId}`, form)
        showToast('Cập nhật lớp thành công')
      } else {
        await apiClient.post('/classes', form)
        showToast('Thêm lớp thành công')
      }
      setIsModalOpen(false)
      fetchAll()
    } catch (e) {
      setSaveError(e?.message || 'Lỗi lưu dữ liệu. Vui lòng thử lại.')
    } finally { setSaving(false) }
  }

  const totalPages = Math.ceil(classes.length / PAGE_SIZE)
  const paged = classes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalStudents = classes.reduce((s, c) => s + Number(c.total_students || 0), 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? GREEN : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>3. QUẢN LÝ LỚP HỌC</h1>
        <button onClick={openCreate}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          <Plus size={15} /> Thêm lớp học
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { label: 'Tổng lớp', value: classes.length },
          { label: 'Tổng học sinh', value: totalStudents },
          { label: 'TB HS/lớp', value: classes.length ? Math.round(totalStudents / classes.length) : 0 },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 10, padding: '14px 20px', flex: 1, border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px', fontWeight: 500 }}>{s.label}</p>
            <p style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e8f5e9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              {['STT', 'Tên lớp', 'Mã', 'Khối', 'Giáo viên chủ nhiệm', 'Sĩ số', 'Trạng thái', 'Hành động'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Không có dữ liệu</td></tr>
            ) : paged.map((c, i) => (
              <tr key={c.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                onMouseLeave={e => e.currentTarget.style.background = '#fff'}
              >
                <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{c.name}</td>
                <td style={{ padding: '10px 12px', color: '#6b7280' }}>{c.code}</td>
                <td style={{ padding: '10px 12px', color: '#374151' }}>{c.level || '—'}</td>
                <td style={{ padding: '10px 12px', color: '#374151' }}>{c.teacher_name || '—'}</td>
                <td style={{ padding: '10px 12px', color: '#374151' }}>{c.total_students || 0}/{c.capacity}</td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: c.active == 1 ? '#dcfce7' : '#fee2e2', color: c.active == 1 ? GREEN : '#dc2626' }}>
                    {c.active == 1 ? 'Hoạt động' : 'Tạm dừng'}
                  </span>
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openEdit(c)} style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid #bbf7d0`, background: '#f0fdf4', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Pencil size={13} color={GREEN} />
                    </button>
                    <button onClick={() => toggleClass(c.id, c.active)} style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid ${c.active == 1 ? '#fecaca' : '#bbf7d0'}`, background: c.active == 1 ? '#fef2f2' : '#f0fdf4', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
                      {c.active == 1 ? '🔴' : '🟢'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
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
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h4 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: 0 }}>{editId ? 'Cập nhật lớp' : 'Thêm lớp mới'}</h4>
              <button onClick={() => setIsModalOpen(false)} style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} color="#6b7280" />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { key: 'name', label: 'Tên lớp *', placeholder: 'VD: Lá 1' },
                { key: 'code', label: 'Mã lớp *', placeholder: 'VD: LA1' },
              ].map(({ key, label, placeholder }) => (
                <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{label}</span>
                  <input value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={placeholder}
                    style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                    onFocus={e => e.target.style.borderColor = GREEN}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </label>
              ))}
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Khối</span>
                <select value={form.level} onChange={e => setForm(p => ({ ...p, level: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
                  <option value="">-- Chọn --</option>
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Sĩ số tối đa</span>
                <input type="number" value={form.capacity} onChange={e => setForm(p => ({ ...p, capacity: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </label>
              <label style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Giáo viên chủ nhiệm</span>
                <select value={form.teacher_id} onChange={e => setForm(p => ({ ...p, teacher_id: e.target.value }))}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}>
                  <option value="">-- Chưa phân công --</option>
                  {staff.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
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
