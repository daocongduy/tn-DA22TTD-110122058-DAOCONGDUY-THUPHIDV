import { useState, useEffect } from 'react'
import { LogOut, Bell, MessageSquare, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../controllers/AuthProvider'
import { ROLE_LABELS, ROLES } from '../models/roles'

function TopHeader() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  // Dynamic header titles based on role
  const headerTitles = {
    [ROLES.ADMIN_SYSTEM]: {
      subtitle: 'Hệ thống quản lý',
      title: 'Dashboard - Tổng quan toàn hệ',
    },
    [ROLES.ADMIN_SCHOOL]: {
      subtitle: 'Quản trị trường mầm non',
      title: 'Dashboard - Quản lý Trường',
    },
    [ROLES.STAFF]: {
      subtitle: 'Nhân viên tài chính',
      title: 'Dashboard - Thanh toán & Hóa đơn',
    },
    [ROLES.PARENT]: {
      subtitle: 'Cổng thông tin phụ huynh',
      title: 'Công nợ & Lịch sử thanh toán',
    },
  }

  const currentHeader = user ? headerTitles[user.role] : { subtitle: '', title: '' }

  useEffect(() => {
    const handleClickOutside = (e) => {
      const dropdown = document.querySelector('.dropdown-menu-dash')
      const toggleBtn = document.querySelector('.dropdown-toggle-dash')
      
      if (dropdown && toggleBtn) {
        const isClickInDropdown = dropdown.contains(e.target)
        const isClickOnToggle = toggleBtn.contains(e.target)
        
        if (!isClickInDropdown && !isClickOnToggle) {
          setIsDropdownOpen(false)
        }
      }
    }
    
    if (isDropdownOpen) {
      document.addEventListener('click', handleClickOutside)
    }
    
    return () => document.removeEventListener('click', handleClickOutside)
  }, [isDropdownOpen])

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="glass-panel flex items-center justify-between rounded-3xl p-4 md:p-5 overflow-visible relative z-10">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-200">{currentHeader.subtitle}</p>
        <h2 className="mt-1 text-xl font-bold text-white md:text-2xl">{currentHeader.title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-white">{user?.name || 'Người dùng'}</p>
          <p className="text-xs text-slate-300">{ROLE_LABELS[user?.role] || 'Vai trò không xác định'}</p>
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="dropdown-toggle-dash grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500 text-sm font-bold text-slate-950 hover:shadow-lg hover:shadow-cyan-500/30 transition"
          >
            {initials || 'U'}
          </button>

          {isDropdownOpen && (
            <div className="dropdown-menu-dash absolute right-0 top-full mt-3 w-56 rounded-2xl bg-slate-950 border border-cyan-500/30 shadow-2xl glass-panel z-50">
              <div className="border-b border-cyan-500/20 px-4 py-3">
                <p className="text-sm font-semibold text-white">{user?.name}</p>
                <p className="text-xs text-cyan-300">{ROLE_LABELS[user?.role]}</p>
              </div>

              <button
                type="button"
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-200 hover:bg-cyan-500/10 transition"
              >
                <Bell size={18} className="text-cyan-400" />
                <span>Thông báo</span>
              </button>

              <button
                type="button"
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-200 hover:bg-cyan-500/10 transition"
              >
                <MessageSquare size={18} className="text-cyan-400" />
                <span>Tin nhắn</span>
              </button>

              <button
                type="button"
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-200 hover:bg-cyan-500/10 transition"
              >
                <User size={18} className="text-cyan-400" />
                <span>Hồ sơ</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/15 border-t border-cyan-500/20 transition"
              >
                <LogOut size={18} />
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default TopHeader
