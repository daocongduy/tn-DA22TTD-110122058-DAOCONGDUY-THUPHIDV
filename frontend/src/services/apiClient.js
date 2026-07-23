import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost/he-thong-thu-phi-mam-non/backend/api',
  timeout: 15000,
})

// Gắn token vào mọi request
apiClient.interceptors.request.use((config) => {
  const raw = localStorage.getItem('fee-system-auth')
  if (raw) {
    try {
      const { token } = JSON.parse(raw)
      if (token) config.headers.Authorization = `Bearer ${token}`
    } catch {}
  }
  return config
})

apiClient.interceptors.response.use(
  (res) => res.data,
  async (err) => {
    // Auto logout khi token hết hạn
    if (err?.response?.status === 401) {
      localStorage.removeItem('fee-system-auth')
      window.location.href = '/login'
      return Promise.reject(err)
    }

    // Retry khi bị rate limit (429) hoặc server busy (503)
    const status = err?.response?.status
    if ((status === 429 || status === 503) && !err.config._retry) {
      err.config._retry = true
      await new Promise(r => setTimeout(r, 1000)) // đợi 1 giây
      return apiClient(err.config)
    }

    return Promise.reject(err?.response?.data ?? err)
  },
)

export default apiClient
