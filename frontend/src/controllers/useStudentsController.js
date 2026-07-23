import { useEffect, useState } from 'react'
import apiClient from '../services/apiClient'

const initialForm = { id: null, full_name: '', class_id: '', date_of_birth: '', status: 'active' }

function useStudentsController() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isOpenModal, setIsOpenModal] = useState(false)
  const [form, setForm] = useState(initialForm)

  function fetchStudents() {
    setLoading(true)
    apiClient.get('/students')
      .then((res) => setStudents(res.data ?? []))
      .catch((err) => setError(err?.message || 'Lỗi tải danh sách'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchStudents() }, [])

  function openCreateModal() { setForm(initialForm); setIsOpenModal(true) }
  function openEditModal(s) { setForm(s); setIsOpenModal(true) }
  function closeModal() { setIsOpenModal(false) }

  async function deleteStudent(id) {
    // Soft delete — update status
    await apiClient.put(`/students/${id}`, { status: 'suspended' })
    fetchStudents()
  }

  function updateForm(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function submitForm() {
    if (!form.full_name || !form.class_id) return

    if (form.id) {
      await apiClient.put(`/students/${form.id}`, form)
    } else {
      await apiClient.post('/students', form)
    }

    closeModal()
    fetchStudents()
  }

  const totalDebt = students.reduce((sum, s) => sum + Number(s.total_debt || 0), 0)

  return {
    students, loading, error, totalDebt,
    isOpenModal, form,
    openCreateModal, openEditModal, closeModal,
    deleteStudent, updateForm, submitForm,
  }
}

export default useStudentsController
