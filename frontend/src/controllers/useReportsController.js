import { useEffect, useState } from 'react'
import apiClient from '../services/apiClient'
import { useAuth } from './AuthProvider'
import { ROLES } from '../models/roles'

function useReportsController() {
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
      .catch((err) => setError(err?.message || 'Lỗi tải báo cáo'))
      .finally(() => setLoading(false))
  }, [user])

  const classSummary = (data?.classSummary ?? []).map((c) => ({
    className: c.className,
    total: c.students,
    revenue: Number(c.revenue || 0),
    debt: Number(c.debt || 0),
    paidRate: c.students > 0
      ? Math.round((Number(c.revenue) / (Number(c.revenue) + Number(c.debt))) * 100) || 0
      : 0,
  }))

  const monthlyRevenue = (data?.monthlyRevenue ?? []).map((m) => ({
    month: m.month,
    revenue: Number(m.revenue || 0),
    debt: 0,
  }))

  const debtTotal = classSummary.reduce((sum, c) => sum + c.debt, 0)

  return { classSummary, monthlyRevenue, debtTotal, loading, error }
}

export default useReportsController
