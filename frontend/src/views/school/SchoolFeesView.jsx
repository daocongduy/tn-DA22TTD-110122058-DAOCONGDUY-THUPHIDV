import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, X, CheckCircle, Users } from 'lucide-react'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/format'

const GREEN = '#2e7d32'

const TABS = [
  { id: 'types', label: 'Loại khoản phí' },
  { id: 'assign', label: 'Gán khoản phí' },
]

// Chỉ gợi ý tên — số tiền do từng trường tự nhập
const FEE_PRESETS = [
  'Học phí',
  'Tiền ăn',
  'Bán trú',
  'Hoạt động ngoại khóa',
  'Tiền xe đưa đón',
  'Đồng phục',
  'Bảo hiểm',
  'Quỹ lớp',
]

const initialFeeForm = { namePreset: '', name: '', amount: '', description: '', due_day: 15, is_required: true }

export default function SchoolFeesView() {
  const [tab, setTab] = useState('types')
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(initialFeeForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  // Assign
  const [month, setMonth] = useState(String(new Date().getMonth() + 1).padStart(2, '0'))
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [selectedFees, setSelectedFees] = useState([])
  const [selectedClass, setSelectedClass] = useState('all') // 'all' hoặc class_id
  const [classes, setClasses] = useState([])
  const [assigning, setAssigning] = useState(false)
  const [assignResult, setAssignResult] = useState(null)

  function showToast(msg, ok = true) {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  function fetchFees() {
    setLoading(true)
    setAssignResult(null)
    Promise.all([
      apiClient.get('/fees'),
      apiClient.get('/classes'),
    ])
      .then(([f, c]) => {
        setFees(f.data ?? [])
        setClasses(c.data ?? [])
      })
      .catch(() => showToast('Lỗi tải dữ liệu', false))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchFees() }, [])

  function openCreate() { setForm(initialFeeForm); setEditId(null); setIsModalOpen(true) }
  function openEdit(row) {
    setForm({ namePreset: '', name: row.name, amount: row.amount, description: row.description ?? '', due_day: row.due_day ?? 15, is_required: row.is_required !== false && row.is_required !== 0 })
    setEditId(row.id)
    setIsModalOpen(true)
  }

  async function save() {
    const finalName = form.namePreset === '__custom__' ? form.name : form.namePreset || form.name
    if (!finalName || !form.amount) { showToast('Vui lòng nhập đủ thông tin', false); return }
    setSaving(true)
    try {
      const payload = { ...form, name: finalName }
      if (editId) {
        await apiClient.put(`/fees/${editId}`, payload)
        showToast('Cập nhật thành công')
      } else {
        await apiClient.post('/fees', payload)
        showToast('Thêm khoản phí thành công')
      }
      setIsModalOpen(false)
      fetchFees()
    } catch (e) {
      showToast(e?.message || JSON.stringify(e) || 'Lỗi', false)
    } finally { setSaving(false) }
  }

  async function deleteFee(id) {
    if (!confirm('Xóa khoản phí này?')) return
    try {
      await apiClient.delete(`/fees/${id}`)
      showToast('Đã xóa khoản phí')
      fetchFees()
    } catch { showToast('Lỗi xóa', false) }
  }

  function toggleFee(id) {
    setSelectedFees(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  async function handleBulkAssign() {
    if (!selectedFees.length) return
    setAssigning(true)
    setAssignResult(null)
    try {
      const payload = {
        month: parseInt(month),
        year: parseInt(year),
        fee_type_ids: selectedFees,
      }
      if (selectedClass !== 'all') payload.class_id = selectedClass

      const res = await apiClient.post('/student-fees/bulk', payload)
      setAssignResult({ ok: true, message: res.message })
      setSelectedFees([])
    } catch (e) {
      setAssignResult({ ok: false, message: e?.message || 'Lỗi gán khoản phí' })
    } finally { setAssigning(false) }
  }

  const totalMonthly = fees.reduce((s, f) => s + Number(f.amount || 0), 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 100, background: toast.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${toast.ok ? '#bbf7d0' : '#fecaca'}`, borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 600, color: toast.ok ? GREEN : '#dc2626', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>5. QUẢN LÝ KHOẢN PHÍ</h1>
        {tab === 'types' && (
          <button onClick={openCreate}
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            <Plus size={15} /> Thêm khoản phí
          </button>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: '14px 20px', flex: 1, border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>Loại khoản phí</p>
          <p style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>{fees.length}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '14px 20px', flex: 1, border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>Tổng/học sinh/tháng</p>
          <p style={{ fontSize: 22, fontWeight: 900, color: GREEN, margin: 0 }}>{formatCurrency(totalMonthly)}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '14px 20px', flex: 1, border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 4px' }}>Đã chọn gán</p>
          <p style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>{selectedFees.length} khoản</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #e5e7eb' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === t.id ? 700 : 500, color: tab === t.id ? GREEN : '#6b7280', borderBottom: tab === t.id ? `2px solid ${GREEN}` : '2px solid transparent', marginBottom: -2, transition: 'all 0.15s' }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Loại khoản phí */}
      {tab === 'types' && (
        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e8f5e9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                {['STT', 'Tên khoản phí', 'Loại phí', 'Số tiền', 'Hạn ngày', 'Trạng thái', 'Hành động'].map(h => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Đang tải...</td></tr>
              ) : fees.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af' }}>Chưa có khoản phí nào</td></tr>
              ) : fees.map((f, i) => (
                <tr key={f.id} style={{ borderBottom: '1px solid #f3f4f6' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '10px 12px', color: '#9ca3af' }}>{i + 1}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#111827' }}>{f.name}</td>
                  <td style={{ padding: '10px 12px', color: '#6b7280' }}>
                    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: f.is_required === false || f.is_required === 0 ? '#fff3e0' : '#eff6ff', color: f.is_required === false || f.is_required === 0 ? '#e65100' : '#2563eb' }}>
                      {f.is_required === false || f.is_required === 0 ? 'Tùy chọn' : 'Bắt buộc'}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: GREEN }}>{formatCurrency(Number(f.amount))}</td>
                  <td style={{ padding: '10px 12px', color: '#374151' }}>Ngày {f.due_day}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: '#dcfce7', color: GREEN }}>
                      Đang áp dụng
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => openEdit(f)} style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid #bbf7d0`, background: '#f0fdf4', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Pencil size={13} color={GREEN} />
                      </button>
                      <button onClick={() => deleteFee(f.id)} style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Trash2 size={13} color="#dc2626" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Gán khoản phí */}
      {tab === 'assign' && (
        <div style={{ background: '#fff', borderRadius: 10, padding: '20px 24px', border: '1px solid #e8f5e9', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 10px' }}>Chọn tháng, năm và các khoản phí — hệ thống sẽ gán cho tất cả học sinh đang học.</p>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '8px 12px', marginBottom: 16, fontSize: 12, color: '#15803d' }}>
            💡 Chỉ gán các khoản phí <strong>bắt buộc</strong> (học phí, tiền ăn, bán trú...) ở đây. Với dịch vụ tùy chọn (xe đưa đón, hoạt động ngoại khóa...) → nhờ <strong>nhân viên gán theo từng học sinh</strong>.
          </div>

          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Tháng</span>
              <select value={month} onChange={e => { setMonth(e.target.value); setAssignResult(null) }}
                style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                  <option key={m} value={String(m).padStart(2, '0')}>Tháng {m}</option>
                ))}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Năm</span>
              <select value={year} onChange={e => { setYear(e.target.value); setAssignResult(null) }}
                style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}>
                {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Lớp</span>
              <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: 7, border: '1px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', minWidth: 140 }}>
                <option value="all">Tất cả lớp</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          </div>

          <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: '0 0 10px' }}>Chọn khoản phí cần gán:</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 16 }}>
            {fees.filter(f => f.is_required === 1 || f.is_required === true).map(f => (
              <button key={f.id} onClick={() => toggleFee(f.id)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 8, border: `1.5px solid ${selectedFees.includes(f.id) ? GREEN : '#e5e7eb'}`, background: selectedFees.includes(f.id) ? '#f0fdf4' : '#fff', cursor: 'pointer', transition: 'all 0.15s' }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>{f.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: GREEN }}>{formatCurrency(Number(f.amount))}</span>
                  {selectedFees.includes(f.id) && <CheckCircle size={15} color={GREEN} />}
                </div>
              </button>
            ))}
          </div>

          {assignResult && (
            <div style={{ padding: '10px 14px', borderRadius: 8, background: assignResult.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${assignResult.ok ? '#bbf7d0' : '#fecaca'}`, fontSize: 13, color: assignResult.ok ? GREEN : '#dc2626', marginBottom: 12 }}>
              {assignResult.message}
            </div>
          )}

          <button onClick={handleBulkAssign} disabled={assigning || !selectedFees.length}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: assigning || !selectedFees.length ? '#86efac' : GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 700, cursor: assigning || !selectedFees.length ? 'not-allowed' : 'pointer' }}>
            <Users size={15} />
            {assigning ? 'Đang gán...' : `Gán cho ${selectedClass === 'all' ? 'tất cả lớp' : `lớp ${classes.find(c => String(c.id) === String(selectedClass))?.name || ''}`} — T${parseInt(month)}/${year}`}
          </button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h4 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: 0 }}>{editId ? 'Cập nhật khoản phí' : 'Thêm khoản phí'}</h4>
              <button onClick={() => setIsModalOpen(false)} style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={15} color="#6b7280" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Dropdown chọn mẫu */}
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Chọn khoản phí có sẵn</span>
                <select
                  value={form.namePreset}
                  onChange={e => {
                    const val = e.target.value
                    if (val === '__custom__') {
                      setForm(p => ({ ...p, namePreset: '__custom__', name: '' }))
                    } else if (val === '') {
                      setForm(p => ({ ...p, namePreset: '', name: '' }))
                    } else {
                      setForm(p => ({ ...p, namePreset: val, name: val }))
                    }
                  }}
                  style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff', color: '#111827' }}
                  onFocus={e => e.target.style.borderColor = GREEN}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                >
                  <option value="">-- Chọn khoản phí --</option>
                  {FEE_PRESETS.map(name => <option key={name} value={name}>{name}</option>)}
                  <option value="__custom__">✏️ Tự nhập tên khác...</option>
                </select>
              </label>

              {/* Tên tự nhập — chỉ hiện khi chọn "Tự nhập" */}
              {form.namePreset === '__custom__' && (
                <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Tên khoản phí *</span>
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="Nhập tên khoản phí..."
                    style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = GREEN}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </label>
              )}

              {/* Input số tiền với format dấu chấm */}
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Số tiền (VNĐ) *</span>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={form.amount ? Number(String(form.amount).replace(/\D/g, '')).toLocaleString('vi-VN') : ''}
                    onChange={e => {
                      const raw = e.target.value.replace(/\D/g, '')
                      setForm(p => ({ ...p, amount: raw }))
                    }}
                    placeholder="VD: 1.200.000"
                    style={{ width: '100%', padding: '8px 52px 8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = GREEN}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: '#9ca3af', pointerEvents: 'none' }}>đ</span>
                </div>
                {form.amount && (
                  <span style={{ fontSize: 11, color: GREEN, fontWeight: 600 }}>
                    = {Number(String(form.amount).replace(/\D/g, '')).toLocaleString('vi-VN')} VNĐ
                  </span>
                )}
              </label>

              {[
                { key: 'description', label: 'Mô tả', type: 'text' },
                { key: 'due_day', label: 'Hạn ngày trong tháng', type: 'number' },
              ].map(({ key, label, type }) => (
                <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{label}</span>
                  <input type={type} value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    style={{ padding: '8px 12px', borderRadius: 7, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = GREEN}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </label>
              ))}

              {/* Toggle Bắt buộc / Tùy chọn */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>Loại khoản phí</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[
                    { value: true,  label: '🔒 Bắt buộc',  desc: 'Gán cho tất cả học sinh' },
                    { value: false, label: '⚙️ Tùy chọn', desc: 'Gán theo từng học sinh' },
                  ].map(opt => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => setForm(p => ({ ...p, is_required: opt.value }))}
                      style={{
                        flex: 1, padding: '10px 8px', borderRadius: 8, cursor: 'pointer', textAlign: 'left',
                        border: `1.5px solid ${form.is_required === opt.value ? (opt.value ? GREEN : '#e65100') : '#e5e7eb'}`,
                        background: form.is_required === opt.value ? (opt.value ? '#f0fdf4' : '#fff3e0') : '#fff',
                        transition: 'all 0.15s',
                      }}
                    >
                      <p style={{ fontSize: 13, fontWeight: 700, color: form.is_required === opt.value ? (opt.value ? GREEN : '#e65100') : '#374151', margin: '0 0 2px' }}>{opt.label}</p>
                      <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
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
