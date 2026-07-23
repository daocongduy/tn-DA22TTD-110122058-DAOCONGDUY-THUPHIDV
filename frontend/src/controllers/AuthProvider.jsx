import { createContext, useContext, useMemo, useState } from 'react'
import { ROLE_HOME } from '../models/roles'
import apiClient from '../services/apiClient'

const AUTH_STORAGE_KEY = 'fee-system-auth'
const AuthContext = createContext(null)

function readStored() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStored()) // { token, user }

  async function login(email, password) {
    try {
      const res = await apiClient.post('/auth/login', { email, password })
      if (!res.success) return { ok: false, message: res.message }

      const { token, user } = res.data
      const stored = { token, user }
      setSession(stored)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(stored))
      return { ok: true, user }
    } catch (err) {
      return { ok: false, message: err?.message || 'Đăng nhập thất bại' }
    }
  }

  function logout() {
    setSession(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  function homePathByRole(role = session?.user?.role) {
    if (!role) return '/login'
    return ROLE_HOME[role] || '/'
  }

  const value = useMemo(() => ({
    user: session?.user ?? null,
    isAuthenticated: Boolean(session?.user),
    login,
    logout,
    homePathByRole,
  }), [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
