import { useEffect, useState } from 'react'
import apiClient from '../services/apiClient'

function usePaymentsController() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedInvoice, setSelectedInvoice] = useState(null)

  function fetchPayments() {
    setLoading(true)
    apiClient.get('/payments')
      .then((res) => setInvoices(res.data ?? []))
      .catch((err) => setError(err?.message || 'Lỗi tải thanh toán'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchPayments() }, [])

  const paymentStats = {
    paid: invoices.filter((i) => i.status === 'confirmed').length,
    unpaid: invoices.filter((i) => i.status === 'pending').length,
  }

  function openPayment(invoice) { setSelectedInvoice(invoice) }
  function closePayment() { setSelectedInvoice(null) }

  async function markPaid(invoiceId) {
    await apiClient.post(`/payments/${invoiceId}/confirm`)
    setSelectedInvoice(null)
    fetchPayments()
  }

  async function rejectPayment(invoiceId) {
    await apiClient.post(`/payments/${invoiceId}/reject`)
    setSelectedInvoice(null)
    fetchPayments()
  }

  return {
    invoices, loading, error, paymentStats,
    selectedInvoice, openPayment, closePayment,
    markPaid, rejectPayment,
  }
}

export default usePaymentsController
