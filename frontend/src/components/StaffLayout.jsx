import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../controllers/AuthProvider'
import {
  LayoutDashboard, Users, ReceiptText, History,
  Bell, Settings, ScrollText, LogOut, ChevronDown, MessageSquare
} from 'lucide-react'

const ORANGE = '#e65100'
const ORANGE2 = '#f57c00'

const MENUS = [
  { to: '/staff',              label: 'Tổng quan',       icon: LayoutDashboard, end: true },
  { to: '/staff/students',     label: 'Danh sách học sinh', icon: Users },
  { to: '/staff/fees',         label: 'Thu phí',          icon: ReceiptText },
  { to: '/staff/payments',     label: 'Thanh toán',       icon: History },
  { to: '/staff/notifications',label: 'Thông báo',        icon: Bell },
  { to: '/staff/contact',      label: 'Tin nhắn',          icon: MessageSquare },
  { to: '/staff/reports',      label: 'Báo cáo',          icon: ScrollText },
  { to: '/staff/settings',     label: 'Cài đặt',          icon: Settings },
]

export default function StaffLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showMenu, setShowMenu] = useState(false)

  const initials = user?.name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'NV'

  return (
    <div className="staff-layout" style={{ display: 'flex', minHeight: '100vh', background: '#f5f6fa', fontFamily: "'Inter', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{
        width: 200, flexShrink: 0,
        background: `linear-gradient(180deg, ${ORANGE} 0%, ${ORANGE2} 100%)`,
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 40,
        boxShadow: '2px 0 12px rgba(0,0,0,0.15)',
      }}>
        {/* Logo */}
        <div style={{ padding: '18px 14px 14px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
          <button onClick={() => navigate('/')}
            style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0', width: '100%' }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            <div style={{ width: 38, height: 38, borderRadius: 10, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
              🌿
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 900, fontSize: 13, color: '#fff', letterSpacing: 0.5 }}>KINDER</div>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.75)' }}>School System</div>
            </div>
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
          {MENUS.map(menu => {
            const Icon = menu.icon
            return (
              <NavLink key={menu.to} to={menu.to} end={menu.end}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 9,
                  padding: '9px 10px', borderRadius: 8,
                  fontSize: 12.5, fontWeight: isActive ? 700 : 400,
                  color: isActive ? ORANGE : '#fff',
                  background: isActive ? '#fff' : 'transparent',
                  textDecoration: 'none', transition: 'all 0.15s',
                })}
                onMouseEnter={e => { if (!e.currentTarget.style.background.includes('rgb(255')) e.currentTarget.style.background = 'rgba(255,255,255,0.15)' }}
                onMouseLeave={e => { if (!e.currentTarget.getAttribute('aria-current')) e.currentTarget.style.background = 'transparent' }}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={15} style={{ flexShrink: 0, color: isActive ? ORANGE : '#fff' }} strokeWidth={isActive ? 2.5 : 2} />
                    <span>{menu.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* User bottom */}
        <div style={{ padding: '10px 8px', borderTop: '1px solid rgba(255,255,255,0.2)', position: 'relative' }}>
          <button onClick={() => setShowMenu(o => !o)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, padding: '7px 10px', cursor: 'pointer' }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900, color: ORANGE, flexShrink: 0 }}>
              {initials}
            </div>
            <div style={{ flex: 1, textAlign: 'left', overflow: 'hidden' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.65)' }}>Nhân viên</div>
            </div>
            <ChevronDown size={12} color="rgba(255,255,255,0.7)" />
          </button>

          {showMenu && (
            <div style={{ position: 'absolute', bottom: '100%', left: 8, right: 8, background: '#fff', borderRadius: 8, boxShadow: '0 4px 20px rgba(0,0,0,0.15)', overflow: 'hidden', marginBottom: 4 }}>
              <button onClick={() => { logout(); navigate('/') }}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#dc2626', fontWeight: 600 }}
                onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <LogOut size={14} /> Đăng xuất
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <main style={{ marginLeft: 200, flex: 1, padding: '22px', minHeight: '100vh' }}>
        <Outlet />
      </main>
    </div>
  )
}
