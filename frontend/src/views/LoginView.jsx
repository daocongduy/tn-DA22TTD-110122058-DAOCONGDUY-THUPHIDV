import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, User } from 'lucide-react'
import { useAuth } from '../controllers/AuthProvider'

const PURPLE = '#5c35d4'
const PURPLE_LIGHT = '#ede9fb'
const PURPLE_BG = '#f3f0fd'

export default function LoginView() {
  const navigate = useNavigate()
  const { login, homePathByRole } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focusEmail, setFocusEmail] = useState(false)
  const [focusPass, setFocusPass] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (!result.ok) { setError(result.message); return }
    navigate(homePathByRole(result.user.role), { replace: true })
  }

  return (
    <main style={{
      minHeight: '100vh',
      background: PURPLE_BG,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      padding: '20px',
      position: 'relative',
    }}>
      {/* Nút về trang chủ */}
      <Link to="/" style={{
        position: 'absolute', top: 24, right: 24,
        display: 'flex', alignItems: 'center', gap: 6,
        fontSize: 13, fontWeight: 600, color: '#374151',
        textDecoration: 'none',
        padding: '8px 16px', borderRadius: 20,
        background: '#fff', border: '1px solid #e5e7eb',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      }}>
        ← Về trang chủ
      </Link>

      <div style={{
        width: '100%', maxWidth: 960,
        background: '#fff',
        borderRadius: 24,
        boxShadow: '0 8px 40px rgba(92,53,212,0.10)',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        overflow: 'hidden',
        minHeight: 580,
      }}>

        {/* === CỘT TRÁI === */}
        <div style={{
          background: PURPLE_BG,
          padding: '48px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'linear-gradient(135deg, #f7c948, #f5a623)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, boxShadow: '0 4px 12px rgba(245,166,35,0.3)',
            }}>
              👧
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: 16, color: PURPLE, letterSpacing: 0.5 }}>KINDER</div>
              <div style={{ fontSize: 11, color: '#9ca3af' }}>School System</div>
            </div>
          </div>

          {/* Tiêu đề */}
          <div>
            <h1 style={{ fontSize: 36, fontWeight: 900, color: '#111827', margin: '0 0 12px', lineHeight: 1.2 }}>
              Hệ thống thu phí<br />
              <span style={{ color: PURPLE }}>mầm non</span>
            </h1>
            <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 32px', lineHeight: 1.6 }}>
              Quản lý học sinh, khoản thu và thanh toán<br />một cách hiệu quả
            </p>

            {/* Hình trường */}
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <img
                src="/src/assets/images/login.png"
                alt="Trường mầm non"
                style={{ width: '100%', maxWidth: 320, height: 'auto', objectFit: 'contain' }}
              />
            </div>
          </div>

          {/* 3 tính năng */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            {[
              { icon: '🛡️', title: 'Bảo mật cao', desc: 'Thông tin được bảo mật tuyệt đối' },
              { icon: '📊', title: 'Quản lý dễ dàng', desc: 'Giao diện trực quan, dễ sử dụng' },
              { icon: '🕐', title: 'Hỗ trợ 24/7', desc: 'Đội ngũ hỗ trợ luôn sẵn sàng' },
            ].map(f => (
              <div key={f.title} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{f.icon}</div>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#374151', margin: '0 0 3px' }}>{f.title}</p>
                <p style={{ fontSize: 10, color: '#9ca3af', margin: 0, lineHeight: 1.4 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* === CỘT PHẢI === */}
        <div style={{
          padding: '48px 44px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}>
          {/* Badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            background: PURPLE_LIGHT, borderRadius: 12,
            padding: '12px 16px', marginBottom: 28,
            border: `1px solid #d4c5f9`,
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10, flexShrink: 0,
              background: PURPLE,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Lock size={18} color="#fff" />
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: PURPLE, margin: 0 }}>Đăng nhập an toàn</p>
              <p style={{ fontSize: 11, color: '#9ca3af', margin: '2px 0 0' }}>Phân quyền tự động theo vai trò</p>
            </div>
          </div>

          <h2 style={{ fontSize: 26, fontWeight: 900, color: '#111827', margin: '0 0 6px' }}>
            Chào mừng trở lại 👋
          </h2>
          <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 24px', lineHeight: 1.6 }}>
            Đăng nhập để quản lý học sinh, khoản thu và thanh toán.
          </p>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Email */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
                Email hoặc tên đăng nhập
              </label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocusEmail(true)}
                  onBlur={() => setFocusEmail(false)}
                  placeholder="admin@system.vn"
                  style={{
                    width: '100%', padding: '11px 14px 11px 40px', boxSizing: 'border-box',
                    borderRadius: 10, fontSize: 14, color: '#111827', outline: 'none',
                    border: '1.5px solid #fff',
                    background: '#fff',
                    boxShadow: focusEmail ? `0 0 0 2px ${PURPLE}` : '0 1px 4px rgba(0,0,0,0.08)',
                    transition: 'all 0.15s',
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
                Mật khẩu
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocusPass(true)}
                  onBlur={() => setFocusPass(false)}
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '11px 44px 11px 14px', boxSizing: 'border-box',
                    borderRadius: 10, fontSize: 14, color: '#111827', outline: 'none',
                    border: '1.5px solid #fff',
                    background: '#fff',
                    boxShadow: focusPass ? `0 0 0 2px ${PURPLE}` : '0 1px 4px rgba(0,0,0,0.08)',
                    transition: 'all 0.15s',
                  }}
                />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center' }}>
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#374151' }}>
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: PURPLE, cursor: 'pointer' }} />
                Ghi nhớ đăng nhập
              </label>
              <button type="button" style={{ background: 'none', border: 'none', fontSize: 13, color: PURPLE, fontWeight: 600, cursor: 'pointer', padding: 0 }}>
                Quên mật khẩu?
              </button>
            </div>

            {/* Error */}
            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#dc2626' }}>
                ⚠️ {error}
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading}
              style={{
                padding: '13px', borderRadius: 12, border: 'none',
                background: loading ? '#c4b5fd' : PURPLE,
                color: '#fff', fontSize: 15, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : `0 4px 16px rgba(92,53,212,0.35)`,
                letterSpacing: 0.3, transition: 'all 0.18s',
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = '0.92' }}
              onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}
            >
              {loading ? '⏳ Đang đăng nhập...' : '🔑 Đăng nhập'}
            </button>
          </form>

          {/* Demo hint */}
          <div style={{
            marginTop: 20, padding: '12px 14px',
            background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0',
          }}>
            <p style={{ fontSize: 11.5, color: '#94a3b8', margin: 0, lineHeight: 1.8 }}>
              <strong style={{ color: '#64748b' }}>Demo:</strong>{' '}
              admin@system.vn · admin@abc.edu.vn · finance@abc.edu.vn · nguyenvanminhduc@email.com
              <br />
              <strong style={{ color: '#64748b' }}>Mật khẩu:</strong> 123456
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <p style={{ position: 'absolute', bottom: 16, left: 0, right: 0, textAlign: 'center', fontSize: 12, color: '#9ca3af', margin: 0 }}>
        © 2024 Kinder School System. All rights reserved.
      </p>
    </main>
  )
}
