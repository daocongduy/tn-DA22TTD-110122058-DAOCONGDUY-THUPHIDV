import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../controllers/AuthProvider'
import apiClient from '../services/apiClient'
import {
  LayoutDashboard, Users, GraduationCap, UserRoundCheck,
  WalletCards, ReceiptText, BarChart3, Bell, Settings, LogOut, ChevronDown, MessageSquare
} from 'lucide-react'

const MENUS = [
  { to: '/school',           label: 'Tổng quan',        icon: LayoutDashboard, end: true },
  { to: '/school/students',  label: 'Học sinh',          icon: Users },
  { to: '/school/classes',   label: 'Lớp học',           icon: GraduationCap },
  { to: '/school/staff',     label: 'Nhân viên',         icon: UserRoundCheck },
  { to: '/school/fees',      label: 'Khoản phí',         icon: WalletCards },
  { to: '/school/payments',  label: 'Thu phí',           icon: ReceiptText },
  { to: '/school/reports',   label: 'Báo cáo',           icon: BarChart3 },
  { to: '/school/notifications', label: 'Thông báo',     icon: Bell },
  { to: '/school/contact',       label: 'Tin nhắn',      icon: MessageSquare },
  { to: '/school/settings',      label: 'Cài đặt',       icon: Settings },
]

const GREEN = '#2e7d32'
const GREEN_LIGHT = '#43a047'
const GREEN_BG = '#f0fdf4'

export default function SchoolLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [schoolName, setSchoolName] = useState('')

  useEffect(() => {
    // Lấy tên trường từ API
    apiClient.get('/schools')
      .then(res => {
        const schools = res.data ?? []
        const mySchool = schools.find(s => s.id == user?.school_id)
        if (mySchool) setSchoolName(mySchool.name)
      })
      .catch(() => {})
  }, [user?.school_id])

  const displayName = schoolName || user?.name || 'Trường học'
  // Lấy tên ngắn (2-3 từ cuối) để hiển thị to
  const shortName = displayName.replace(/^(Trường\s+|Mầm\s+non\s+)/i, '').toUpperCase()

  function handleLogout() {
    logout()
    navigate('/')
  }

  const initials = user?.name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'AD'

  return (
    <div className="school-layout" style={{ display: 'flex', minHeight: '100vh', background: '#f5f6fa', fontFamily: "'Inter', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, flexShrink: 0, background: GREEN,
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 40,
        boxShadow: '2px 0 12px rgba(0,0,0,0.15)',
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
          <button
            onClick={() => navigate('/')}
            style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0', width: '100%', borderRadius: 8 }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            <div style={{ width: 40, height: 40, borderRadius: 10, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
              🌿
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 900, fontSize: 14, color: '#fff', letterSpacing: 0.5 }}>{shortName}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)' }}>{displayName}</div>
            </div>
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
          {MENUS.map(menu => {
            const Icon = menu.icon
            return (
              <NavLink
                key={menu.to}
                to={menu.to}
                end={menu.end}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 8,
                  fontSize: 13, fontWeight: isActive ? 700 : 400,
                  color: isActive ? GREEN : '#fff',
                  background: isActive ? '#fff' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all 0.15s',
                })}
                onMouseEnter={e => {
                  if (!e.currentTarget.style.background.includes('rgb(255')) {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.12)'
                  }
                }}
                onMouseLeave={e => {
                  if (!e.currentTarget.getAttribute('aria-current')) {
                    e.currentTarget.style.background = 'transparent'
                  }
                }}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={16} style={{ flexShrink: 0, color: isActive ? GREEN : '#fff' }} strokeWidth={isActive ? 2.5 : 2} />
                    <span>{menu.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* User bottom */}
        <div style={{ padding: '12px 10px', borderTop: '1px solid rgba(255,255,255,0.15)', position: 'relative' }}>
          <button
            onClick={() => setShowUserMenu(o => !o)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, padding: '8px 10px', cursor: 'pointer' }}
          >
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 900, color: GREEN, flexShrink: 0 }}>
              {initials}
            </div>
            <div style={{ flex: 1, textAlign: 'left', overflow: 'hidden' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)' }}>Quản lý trường</div>
            </div>
            <ChevronDown size={14} color="rgba(255,255,255,0.7)" />
          </button>

          {showUserMenu && (
            <div style={{ position: 'absolute', bottom: '100%', left: 10, right: 10, background: '#fff', borderRadius: 8, boxShadow: '0 4px 20px rgba(0,0,0,0.15)', overflow: 'hidden', marginBottom: 4 }}>
              <button onClick={handleLogout}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#dc2626', fontWeight: 600 }}
                onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <LogOut size={15} /> Đăng xuất
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <main style={{ marginLeft: 220, flex: 1, padding: '24px', minHeight: '100vh' }}>
        <Outlet />
      </main>
    </div>
  )
}
