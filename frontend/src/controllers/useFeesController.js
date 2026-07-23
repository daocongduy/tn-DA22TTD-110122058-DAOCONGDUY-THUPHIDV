import { useEffect, useState } from 'react'
import apiClient from '../services/apiClient'

const initialForm = { name: '', amount: 0, description: '', due_day: 1 }

function useFeesController() {
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [newFee, setNewFee] = useState(initialForm)

  function fetchFees() {
    setLoading(true)
    apiClient.get('/fees')
      .then((res) => setFees(res.data ?? []))
      .catch((err) => setError(err?.message || 'Lỗi tải khoản thu'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchFees() }, [])

  function updateNewFee(field, value) {
    setNewFee((prev) => ({ ...prev, [field]: value }))
  }

  async function addFee() {
    if (!newFee.name || Number(newFee.amount) <= 0) return
    await apiClient.post('/fees', newFee)
    setNewFee(initialForm)
    fetchFees()
  }

  async function updateFee(id, amount) {
    await apiClient.put(`/fees/${id}`, { amount: Number(amount) })
    fetchFees()
  }

  async function deleteFee(id) {
    await apiClient.delete(`/fees/${id}`)
    fetchFees()
  }

  return { fees, loading, error, newFee, updateNewFee, addFee, updateFee, deleteFee }
}

export default useFeesController
