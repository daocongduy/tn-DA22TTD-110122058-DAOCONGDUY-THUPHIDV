import { LayoutDashboard, Users, WalletCards, ReceiptText, BarChart3, Home, GraduationCap, UserRoundCheck, School, ShieldCheck, Settings, ScrollText, UserCircle } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../controllers/AuthProvider'
import { ROLES } from '../models/roles'

const menusByRole = {
  [ROLES.ADMIN_SYSTEM]: [
    { to: '/admin',          label: 'Tổng quan',           icon: LayoutDashboard },
    { to: '/admin/schools',  label: 'Quản lý trường',      icon: School },
    { to: '/admin/users',    label: 'Người dùng',          icon: Users },
    { to: '/admin/roles',    label: 'Vai trò & phân quyền',icon: ShieldCheck },
    { to: '/admin/revenue',  label: 'Báo cáo hệ thống',   icon: BarChart3 },
    { to: '/admin/settings', label: 'Cài đặt',             icon: Settings },
    { to: '/admin/logs',     label: 'Nhật ký hoạt động',   icon: ScrollText },
    { to: '/admin/profile',  label: 'Quản lý cá nhân',     icon: UserCircle },
  ],
  [ROLES.ADMIN_SCHOOL]: [
    { to: '/school',          label: 'Dashboard trường', icon: LayoutDashboard },
    { to: '/school/students', label: 'Quản lý học sinh', icon: Users },
    { to: '/school/classes',  label: 'Quản lý lớp',      icon: GraduationCap },
    { to: '/school/staff',    label: 'Nhân viên',         icon: UserRoundCheck },
    { to: '/school/fees',     label: 'Khoản thu',         icon: WalletCards },
    { to: '/school/debt',     label: 'Công nợ',           icon: BarChart3 },
  ],
  [ROLES.STAFF]: [
    { to: '/staff',          label: 'Dashboard',    icon: LayoutDashboard },
    { to: '/staff/payments', label: 'Thanh toán',   icon: ReceiptText },
    { to: '/staff/fees',     label: 'Khoản thu',    icon: WalletCards },
    { to: '/staff/debt',     label: 'Công nợ',      icon: BarChart3 },
  ],
  [ROLES.PARENT]: [
    { to: '/parent', label: 'Cổng phụ huynh', icon: Home },
  ],
}

// Màu sidebar theo role
const sidebarTheme = {
  [ROLES.ADMIN_SYSTEM]: {
    bg: 'linear-gradient(180deg, #1e1b4b 0%, #2d2a6e 50%, #1e1b4b 100%)',
    activeBg: '#7c3aed',
    activeText: '#fff',
    inactiveText: '#a5b4fc',
    hoverBg: 'rgba(124,58,237,0.2)',
    logoBg: '#7c3aed',
    logoText: 'KINDER',
    logoSub: 'School System',
    accent: '#7c3aed',
  },
  [ROLES.ADMIN_SCHOOL]: {
    bg: 'linear-gradient(180deg, #052e16 0%, #14532d 50%, #052e16 100%)',
    activeBg: '#16a34a',
    activeText: '#fff',
    inactiveText: '#86efac',
    hoverBg: 'rgba(22,163,74,0.2)',
    logoBg: '#16a34a',
    logoText: 'KINDER',
    logoSub: 'School System',
    accent: '#16a34a',
  },
  [ROLES.STAFF]: {
    bg: 'linear-gradient(180deg, #431407 0%, #7c2d12 50%, #431407 100%)',
    activeBg: '#ea580c',
    activeText: '#fff',
    inactiveText: '#fdba74',
    hoverBg: 'rgba(234,88,12,0.2)',
    logoBg: '#ea580c',
    logoText: 'KINDER',
    logoSub: 'School System',
    accent: '#ea580c',
  },
  [ROLES.PARENT]: {
    bg: 'linear-gradient(180deg, #1e3a5f 0%, #1e40af 50%, #1e3a5f 100%)',
    activeBg: '#2563eb',
    activeText: '#fff',
    inactiveText: '#93c5fd',
    hoverBg: 'rgba(37,99,235,0.2)',
    logoBg: '#2563eb',
    logoText: 'KINDER',
    logoSub: 'School System',
    accent: '#2563eb',
  },
}

function Sidebar() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const menus = user ? menusByRole[user.role] || [] : []
  const theme = user ? sidebarTheme[user.role] : sidebarTheme[ROLES.ADMIN_SYSTEM]

  if (!user || menus.length === 0) return null

  return (
    <>
      {/* Desktop sidebar */}
      <aside style={{
        position: 'fixed', inset: '0 auto 0 0', zIndex: 30,
        width: 240, display: 'none',
        background: theme.bg,
        padding: '24px 16px',
        boxShadow: '4px 0 24px rgba(0,0,0,0.25)',
        flexDirection: 'column',
      }}
        className="lg-sidebar"
      >
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32, background: 'none', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: 12, width: '100%' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
          onMouseLeave={e => e.currentTarget.style.background = 'none'}
        >
          <div style={{ width: 44, height: 44, borderRadius: 12, background: theme.logoBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0, boxShadow: `0 4px 12px ${theme.accent}66` }}>
            🌿
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 900, fontSize: 15, color: '#fff', letterSpacing: 1 }}>{theme.logoText}</div>
            <div style={{ fontSize: 10, color: theme.inactiveText }}>{theme.logoSub}</div>
          </div>
        </button>

        {/* Nav */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {menus.map((menu) => {
            const Icon = menu.icon
            return (
              <NavLink
                key={menu.to}
                to={menu.to}
                end
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', borderRadius: 10,
                  fontSize: 13.5, fontWeight: isActive ? 700 : 500,
                  color: isActive ? theme.activeText : theme.inactiveText,
                  background: isActive ? theme.activeBg : 'transparent',
                  textDecoration: 'none',
                  transition: 'all 0.18s',
                  boxShadow: isActive ? `0 4px 12px ${theme.accent}44` : 'none',
                })}
                onMouseEnter={e => { if (!e.currentTarget.style.background.includes('rgb')) e.currentTarget.style.background = theme.hoverBg }}
                onMouseLeave={e => { if (!e.currentTarget.getAttribute('aria-current')) e.currentTarget.style.background = 'transparent' }}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={18} style={{ opacity: isActive ? 1 : 0.75, flexShrink: 0 }} strokeWidth={isActive ? 2.5 : 2} />
                    <span>{menu.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* User info bottom */}
        <div style={{ borderTop: `1px solid rgba(255,255,255,0.1)`, paddingTop: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: theme.activeBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900, color: '#fff', flexShrink: 0 }}>
            {user?.name?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: 10, color: theme.inactiveText }}>Quản trị hệ thống</div>
          </div>
        </div>
      </aside>

      {/* Mobile top nav */}
      <div className="sticky top-0 z-20 border-b border-white/15 bg-slate-950/65 px-3 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {menus.map((menu, index) => {
            const Icon = menu.icon
            return (
              <NavLink
                key={`${menu.to}-mobile-${index}`}
                to={menu.to}
                end
                className={({ isActive }) =>
                  ['shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all',
                    isActive ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white' : 'bg-white/10 text-slate-200',
                  ].join(' ')
                }
              >
                <span className="inline-flex items-center gap-1.5">
                  <Icon size={14} />
                  {menu.label}
                </span>
              </NavLink>
            )
          })}
        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .lg-sidebar { display: flex !important; }
        }
      `}</style>
    </>
  )
}

export default Sidebar
