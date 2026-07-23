import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../controllers/AuthProvider'

// đóng dropdown khi click ra ngoài
function useClickOutside(ref, handler) {
  React.useEffect(() => {
    function listener(e) { if (ref.current && !ref.current.contains(e.target)) handler() }
    document.addEventListener('mousedown', listener)
    return () => document.removeEventListener('mousedown', listener)
  }, [ref, handler])
}

function IconHome() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
}
function IconInfo() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
}
function IconGrid() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
}
function IconBook() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
}
function IconPhone() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
}

const NAV_LINKS = [
  { label: 'Trang chủ', icon: <IconHome />, to: '/' },
  { label: 'Giới thiệu', icon: <IconInfo />, to: '/about' },
  { label: 'Tính năng', icon: <IconGrid />, to: '/features' },
  { label: 'Hướng dẫn', icon: <IconBook />, to: '/guide' },
  { label: 'Liên hệ', icon: <IconPhone />, to: '/contact' },
]

function PublicLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated, homePathByRole, logout } = useAuth()
  const [dropdownOpen, setDropdownOpen] = React.useState(false)
  const dropdownRef = React.useRef(null)
  useClickOutside(dropdownRef, () => setDropdownOpen(false))

  function handleLogin() {
    navigate('/login')
  }

  function handleLogout() {
    logout()
    setDropdownOpen(false)
    navigate('/')
  }

  const initials = user?.name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", minHeight: '100vh', color: '#222' }}>
      {/* Navbar */}
      <header style={{ background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #f0f0f0', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 1px 16px rgba(46,125,50,0.07)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>

          {/* Logo */}
          <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg, #66bb6a 0%, #2e7d32 100%)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, boxShadow: '0 4px 12px rgba(46,125,50,0.25)' }}>
              🌿
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 900, fontSize: 15, color: '#1b5e20', letterSpacing: 1.5, lineHeight: 1.2, textTransform: 'uppercase' }}>Kinder Care</div>
              <div style={{ fontSize: 10, color: '#81c784', fontWeight: 500 }}>Hệ thống quản lý thu phí mầm non</div>
            </div>
          </button>

          {/* Nav */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.to
              return (
                <button key={link.label} onClick={() => navigate(link.to)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, fontSize: 13.5, fontWeight: isActive ? 700 : 500, color: isActive ? '#2e7d32' : '#4a5568', background: isActive ? '#f0fdf4' : 'transparent', border: 'none', borderBottom: `2.5px solid ${isActive ? '#4caf50' : 'transparent'}`, cursor: 'pointer', transition: 'all 0.18s' }}
                  onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color = '#2e7d32'; e.currentTarget.style.background = '#f9fafb' } }}
                  onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color = '#4a5568'; e.currentTarget.style.background = 'transparent' } }}
                >
                  <span style={{ opacity: isActive ? 1 : 0.6 }}>{link.icon}</span>
                  {link.label}
                </button>
              )
            })}
          </nav>

          {/* Auth button */}
          {!isAuthenticated ? (
            <button onClick={handleLogin}
              style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg, #43a047 0%, #2e7d32 100%)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 22px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', flexShrink: 0, boxShadow: '0 4px 14px rgba(46,125,50,0.30)', transition: 'all 0.18s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(46,125,50,0.40)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(46,125,50,0.30)' }}
            >
              🔐 Đăng nhập
            </button>
          ) : (
            <div style={{ position: 'relative', flexShrink: 0 }} ref={dropdownRef}>
              {/* Avatar button */}
              <button
                onClick={() => setDropdownOpen(o => !o)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 10, padding: '7px 14px', cursor: 'pointer', transition: 'all 0.18s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#4caf50'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#bbf7d0'}
              >
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #43a047, #2e7d32)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 900, color: '#fff' }}>
                  {initials || '?'}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1b5e20', lineHeight: 1.2 }}>{user?.name}</div>
                  <div style={{ fontSize: 10, color: '#81c784' }}>{user?.role}</div>
                </div>
                <span style={{ fontSize: 10, color: '#4caf50', marginLeft: 2 }}>▼</span>
              </button>

              {/* Dropdown */}
              {dropdownOpen && (
                <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 200, background: '#fff', borderRadius: 14, border: '1.5px solid #e8f5e9', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', overflow: 'hidden', zIndex: 100 }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0fdf4', background: '#f9fafb' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1a1a1a' }}>{user?.name}</div>
                    <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{user?.email}</div>
                  </div>
                  <button
                    onClick={() => { navigate(homePathByRole()); setDropdownOpen(false) }}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13.5, fontWeight: 600, color: '#2e7d32', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f0fdf4'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    🏠 Vào Dashboard
                  </button>
                  <button
                    onClick={handleLogout}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', background: 'none', border: 'none', borderTop: '1px solid #f3f4f6', cursor: 'pointer', fontSize: 13.5, fontWeight: 600, color: '#dc2626', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    🚪 Đăng xuất
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {children}
    </div>
  )
}

export default PublicLayout
