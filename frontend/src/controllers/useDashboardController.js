import { useEffect, useState } from 'react'
import { useAuth } from './AuthProvider'
import apiClient from '../services/apiClient'
import { ROLES } from '../models/roles'

function useDashboardController() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) return

    const endpoint = user.role === ROLES.ADMIN_SYSTEM ? '/dashboard/system' : '/dashboard/school'

    setLoading(true)
    apiClient.get(endpoint)
      .then((res) => setData(res.data))
      .catch((err) => setError(err?.message || 'Lỗi tải dữ liệu'))
      .finally(() => setLoading(false))
  }, [user])

  return { data, loading, error }
}

export default useDashboardController
