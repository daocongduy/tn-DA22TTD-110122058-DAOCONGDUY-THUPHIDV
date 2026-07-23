import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../controllers/AuthProvider'
import PublicLayout from '../components/PublicLayout'
import imgHero from '../assets/images/hinhtrangchu.png'
import imgAdmin from '../assets/images/adminhethong.png'
import imgSchool from '../assets/images/admintruong.png'
import imgStaff from '../assets/images/nhanvien.png'
import imgParent from '../assets/images/phuhuynh.png'

// ── SVG Icons ──────────────────────────────────────────────
function IconHome() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  )
}
function IconInfo() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
  )
}
function IconGrid() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  )
}
function IconBook() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
    </svg>
  )
}
function IconPhone() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  )
}
function IconLock() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  )
}

// ── Navbar ──────────────────────────────────────────────────
function Navbar({ onLogin }) {
  const [activeLink, setActiveLink] = React.useState('Trang chủ')

  const navLinks = [
    { label: 'Trang chủ', icon: <IconHome />, href: '#hero' },
    { label: 'Giới thiệu', icon: <IconInfo />, href: '#about' },
    { label: 'Tính năng', icon: <IconGrid />, href: '#features' },
    { label: 'Hướng dẫn', icon: <IconBook />, href: '#guide' },
    { label: 'Liên hệ', icon: <IconPhone />, href: '#contact' },
  ]

  return (
    <header style={{
      background: 'rgba(255,255,255,0.97)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #f0f0f0',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      boxShadow: '0 1px 16px rgba(46,125,50,0.07)',
    }}>
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '0 32px',
        height: 68,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
      }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <div style={{
            width: 44, height: 44,
            background: 'linear-gradient(135deg, #66bb6a 0%, #2e7d32 100%)',
            borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22,
            boxShadow: '0 4px 12px rgba(46,125,50,0.25)',
          }}>
            🌿
          </div>
          <div>
            <div style={{
              fontWeight: 900, fontSize: 15, color: '#1b5e20',
              letterSpacing: 1.5, lineHeight: 1.2, textTransform: 'uppercase',
            }}>
              Kinder Care
            </div>
            <div style={{ fontSize: 10, color: '#81c784', letterSpacing: 0.3, fontWeight: 500 }}>
              Hệ thống quản lý thu phí mầm non
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {navLinks.map((link) => {
            const isActive = activeLink === link.label
            return (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setActiveLink(link.label)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 14px',
                  borderRadius: 10,
                  fontSize: 13.5,
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#2e7d32' : '#4a5568',
                  textDecoration: 'none',
                  background: isActive ? '#f0fdf4' : 'transparent',
                  borderBottom: isActive ? '2.5px solid #4caf50' : '2.5px solid transparent',
                  transition: 'all 0.18s ease',
                  position: 'relative',
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.color = '#2e7d32'
                    e.currentTarget.style.background = '#f9fafb'
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.color = '#4a5568'
                    e.currentTarget.style.background = 'transparent'
                  }
                }}
              >
                <span style={{ opacity: isActive ? 1 : 0.6 }}>{link.icon}</span>
                {link.label}
              </a>
            )
          })}
        </nav>

        {/* Login button */}
        <button
          onClick={onLogin}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'linear-gradient(135deg, #43a047 0%, #2e7d32 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            padding: '10px 22px',
            fontSize: 13.5,
            fontWeight: 700,
            cursor: 'pointer',
            flexShrink: 0,
            boxShadow: '0 4px 14px rgba(46,125,50,0.30)',
            transition: 'all 0.18s ease',
            letterSpacing: 0.3,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-1px)'
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(46,125,50,0.40)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 4px 14px rgba(46,125,50,0.30)'
          }}
        >
          <IconLock />
          Đăng nhập
        </button>
      </div>
    </header>
  )
}

// ── Main Component ──────────────────────────────────────────
function LandingView() {
  const navigate = useNavigate()
  const { user, isAuthenticated, homePathByRole } = useAuth()

  function handleLogin() {
    if (isAuthenticated) navigate(homePathByRole())
    else navigate('/login')
  }
  return (
    <PublicLayout>
      {/* ── HERO ── */}
      <section id="hero" style={{
        background: 'linear-gradient(135deg, #e8f5e9 0%, #f1f8e9 50%, #e3f2fd 100%)',
        padding: '56px 32px 56px',
      }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          gap: 48,
          minHeight: 380,
        }}>

          {/* Left: text + features */}
          <div style={{ flex: '0 0 460px' }}>
            <p style={{ color: '#4caf50', fontWeight: 700, fontSize: 12, letterSpacing: 1.5, marginBottom: 10, textTransform: 'uppercase' }}>
              Chào mừng đến với
            </p>
            <h1 style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.15, color: '#1a1a1a', margin: '0 0 18px' }}>
              Hệ thống quản lý<br />thu phí mầm non
            </h1>
            <p style={{ color: '#6b7280', fontSize: 15, lineHeight: 1.75, marginBottom: 36, maxWidth: 400 }}>
              Giải pháp quản lý tài chính toàn diện giúp nhà trường, nhân viên
              và phụ huynh kết nối dễ dàng, minh bạch và hiệu quả.
            </p>

            {/* 4 mini features — hàng ngang */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              {[
                { icon: '👤', label: 'Quản lý thu phí minh bạch' },
                { icon: '💳', label: 'Thanh toán dễ dàng' },
                { icon: '📊', label: 'Báo cáo chi tiết' },
                { icon: '🔗', label: 'Kết nối nhanh chóng' },
              ].map((f) => (
                <div key={f.label} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  background: '#fff',
                  borderRadius: 14,
                  padding: '14px 8px',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                  border: '1px solid #e8f5e9',
                }}>
                  <div style={{ fontSize: 24 }}>{f.icon}</div>
                  <span style={{ fontSize: 11, color: '#555', textAlign: 'center', lineHeight: 1.4, fontWeight: 500 }}>
                    {f.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: hero image */}
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img
              src={imgHero}
              alt="Trường mầm non"
              style={{
                width: '100%',
                maxWidth: 620,
                objectFit: 'contain',
                display: 'block',
                borderRadius: 24,
                filter: 'drop-shadow(0 12px 32px rgba(0,0,0,0.12))',
              }}
            />
          </div>
        </div>
      </section>

      {/* ── ROLE CARDS ── */}
      <section style={{ background: '#fff', padding: '56px 24px 48px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: 28, fontWeight: 800, color: '#1a1a1a', margin: '0 0 8px' }}>
            {isAuthenticated ? 'Chào mừng trở lại! 👋' : 'Lựa chọn vai trò để tiếp tục'}
          </h2>
          <p style={{ textAlign: 'center', color: '#888', fontSize: 14, marginBottom: 40 }}>
            {isAuthenticated ? 'Bạn đã đăng nhập. Nhấn vào Dashboard để tiếp tục.' : 'Hệ thống hỗ trợ 4 vai trò với các chức năng phù hợp'}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
            {ROLE_CARDS.map((card) => (
              <RoleCard key={card.role} card={card} onLogin={handleLogin} isAuthenticated={isAuthenticated} currentRole={user?.role} />
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section style={{
        background: '#fff',
        borderTop: '1px solid #e8f5e9',
        padding: '28px 24px',
      }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
        }}>
          {STATS.map((s) => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: s.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0,
              }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#1a1a1a', lineHeight: 1.1 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  )
}

// ── Role card data ──────────────────────────────────────────
const ROLE_CARDS = [
  {
    role: 'admin_system',
    label: 'Admin hệ thống',
    desc: 'Quản lý toàn bộ hệ thống, trường học, người dùng và phân quyền.',
    btnLabel: 'Đăng nhập với vai trò Admin',
    btnColor: '#7c3aed',
    btnHover: '#6d28d9',
    iconBg: '#ede9fe',
    cardBg: '#faf5ff',
    border: '#e9d5ff',
    img: imgAdmin,
  },
  {
    role: 'admin_school',
    label: 'Quản lý trường',
    desc: 'Quản lý thông tin trường, học sinh, lớp học, nhân viên và khoản thu.',
    btnLabel: 'Đăng nhập với vai trò Quản lý',
    btnColor: '#16a34a',
    btnHover: '#15803d',
    iconBg: '#dcfce7',
    cardBg: '#f0fdf4',
    border: '#bbf7d0',
    img: imgSchool,
  },
  {
    role: 'staff',
    label: 'Nhân viên',
    desc: 'Quản lý thông tin thu phí, theo dõi thanh toán và hỗ trợ thông tin học sinh.',
    btnLabel: 'Đăng nhập với vai trò Nhân viên',
    btnColor: '#ea580c',
    btnHover: '#c2410c',
    iconBg: '#ffedd5',
    cardBg: '#fff7ed',
    border: '#fed7aa',
    img: imgStaff,
  },
  {
    role: 'parent',
    label: 'Phụ huynh',
    desc: 'Xem thông tin con, học phí và thanh toán trực tuyến.',
    btnLabel: 'Đăng nhập với vai trò Phụ huynh',
    btnColor: '#2563eb',
    btnHover: '#1d4ed8',
    iconBg: '#dbeafe',
    cardBg: '#eff6ff',
    border: '#bfdbfe',
    img: imgParent,
  },
]

const STATS = [
  { icon: '🏫', value: '25+', label: 'Trường mầm non\ntin dùng', bg: '#e8f5e9' },
  { icon: '👨‍👩‍👧', value: '5.000+', label: 'Phụ huynh đang\nsử dụng', bg: '#e3f2fd' },
  { icon: '✅', value: '100%', label: 'Bảo mật thông tin\ntuyệt đối', bg: '#e8f5e9' },
  { icon: '🎧', value: '24/7', label: 'Hỗ trợ nhanh chóng\ntận tâm', bg: '#fff3e0' },
]

// ── Role Card Component ─────────────────────────────────────
function RoleCard({ card, onLogin, isAuthenticated, currentRole }) {
  const [hovered, setHovered] = React.useState(false)
  const isMyRole = isAuthenticated && currentRole === card.role
  const isLocked = isAuthenticated && currentRole !== card.role
  return (
    <div
      style={{
        background: card.cardBg,
        border: `1.5px solid ${hovered ? card.btnColor : card.border}`,
        borderRadius: 16,
        padding: '24px 20px 20px',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 12,
        transition: 'all 0.2s',
        transform: hovered ? 'translateY(-4px)' : 'none',
        boxShadow: hovered ? '0 8px 24px rgba(0,0,0,0.10)' : '0 2px 8px rgba(0,0,0,0.04)',
        cursor: 'default',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Role icon badge */}
      <div style={{
        width: 52, height: 52, borderRadius: '50%',
        background: card.iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 26,
        border: `2px solid ${card.btnColor}22`,
      }}>
        {{ admin_system: '🛡️', admin_school: '🏫', staff: '👩‍💼', parent: '👨‍👩‍👧' }[card.role]}
      </div>

      {/* Illustration image */}
      <div style={{ width: '100%', height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img src={card.img} alt={card.label} style={{ height: 120, objectFit: 'contain' }} />
      </div>

      {/* Text */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontWeight: 800, fontSize: 15, color: card.btnColor, marginBottom: 6 }}>{card.label}</div>
        <div style={{ fontSize: 12, color: '#666', lineHeight: 1.6 }}>{card.desc}</div>
      </div>

      {/* Button */}
      <button
        onClick={isLocked ? undefined : onLogin}
        disabled={isLocked}
        style={{
          width: '100%',
          background: isLocked ? '#e5e7eb' : isMyRole ? '#16a34a' : card.btnColor,
          color: isLocked ? '#9ca3af' : '#fff',
          border: 'none',
          borderRadius: 8,
          padding: '10px 12px',
          fontSize: 12,
          fontWeight: 700,
          cursor: isLocked ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          marginTop: 4,
          transition: 'all 0.2s',
          opacity: isLocked ? 0.5 : 1,
        }}
        onMouseEnter={e => { if (!isLocked) e.currentTarget.style.background = isMyRole ? '#15803d' : card.btnHover }}
        onMouseLeave={e => { if (!isLocked) e.currentTarget.style.background = isMyRole ? '#16a34a' : card.btnColor }}
      >
        {isLocked ? '🔒 Không có quyền' : isMyRole ? '🏠 Vào Dashboard →' : `${card.btnLabel} →`}
      </button>
    </div>
  )
}

// ── Mini SVG Illustrations for each role ───────────────────
function AdminIllustration() {
  return (
    <svg viewBox="0 0 160 110" width="160" height="110">
      {/* Desk */}
      <rect x="20" y="80" width="120" height="8" rx="3" fill="#c4b5fd"/>
      <rect x="30" y="88" width="8" height="18" rx="2" fill="#a78bfa"/>
      <rect x="122" y="88" width="8" height="18" rx="2" fill="#a78bfa"/>
      {/* Monitor */}
      <rect x="50" y="42" width="60" height="40" rx="4" fill="#1e1b4b"/>
      <rect x="54" y="46" width="52" height="30" rx="2" fill="#4c1d95"/>
      {/* Screen content */}
      <rect x="58" y="50" width="20" height="4" rx="1" fill="#a78bfa"/>
      <rect x="58" y="57" width="36" height="3" rx="1" fill="#7c3aed" opacity="0.7"/>
      <rect x="58" y="63" width="28" height="3" rx="1" fill="#7c3aed" opacity="0.5"/>
      {/* Bar chart on screen */}
      <rect x="88" y="60" width="5" height="12" rx="1" fill="#c4b5fd"/>
      <rect x="95" y="55" width="5" height="17" rx="1" fill="#a78bfa"/>
      <rect x="102" y="58" width="5" height="14" rx="1" fill="#c4b5fd"/>
      {/* Monitor stand */}
      <rect x="76" y="82" width="8" height="6" rx="1" fill="#7c3aed"/>
      <rect x="68" y="87" width="24" height="3" rx="1" fill="#6d28d9"/>
      {/* Person */}
      <circle cx="32" cy="52" r="12" fill="#fbbf24"/>
      <rect x="22" y="64" width="20" height="22" rx="5" fill="#7c3aed"/>
      <line x1="22" y1="70" x2="14" y2="82" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round"/>
      <line x1="42" y1="70" x2="50" y2="82" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="28" cy="49" r="2.5" fill="#92400e"/>
      <circle cx="36" cy="49" r="2.5" fill="#92400e"/>
      <path d="M28 57 Q32 61 36 57" stroke="#92400e" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    </svg>
  )
}

function SchoolAdminIllustration() {
  return (
    <svg viewBox="0 0 160 110" width="160" height="110">
      {/* Desk */}
      <rect x="20" y="80" width="120" height="8" rx="3" fill="#86efac"/>
      <rect x="30" y="88" width="8" height="18" rx="2" fill="#4ade80"/>
      <rect x="122" y="88" width="8" height="18" rx="2" fill="#4ade80"/>
      {/* Laptop */}
      <rect x="55" y="52" width="55" height="32" rx="3" fill="#166534"/>
      <rect x="58" y="55" width="49" height="24" rx="2" fill="#15803d"/>
      {/* Screen bars */}
      <rect x="62" y="59" width="18" height="3" rx="1" fill="#86efac"/>
      <rect x="62" y="65" width="30" height="2" rx="1" fill="#4ade80" opacity="0.7"/>
      <rect x="62" y="70" width="24" height="2" rx="1" fill="#4ade80" opacity="0.5"/>
      <rect x="94" y="60" width="5" height="14" rx="1" fill="#86efac"/>
      <rect x="101" y="63" width="5" height="11" rx="1" fill="#4ade80"/>
      {/* Laptop base */}
      <rect x="50" y="84" width="65" height="4" rx="2" fill="#166534"/>
      {/* Person */}
      <circle cx="34" cy="50" r="13" fill="#fde68a"/>
      <path d="M21 50 Q21 34 34 32 Q47 34 47 50" fill="#16a34a"/>
      <rect x="22" y="63" width="24" height="24" rx="5" fill="#16a34a"/>
      <line x1="22" y1="69" x2="13" y2="82" stroke="#fde68a" strokeWidth="5" strokeLinecap="round"/>
      <line x1="46" y1="69" x2="55" y2="82" stroke="#fde68a" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="29" cy="47" r="2.5" fill="#166534"/>
      <circle cx="39" cy="47" r="2.5" fill="#166534"/>
      <path d="M29 56 Q34 60 39 56" stroke="#166534" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    </svg>
  )
}

function StaffIllustration() {
  return (
    <svg viewBox="0 0 160 110" width="160" height="110">
      {/* Desk */}
      <rect x="20" y="80" width="120" height="8" rx="3" fill="#fed7aa"/>
      <rect x="30" y="88" width="8" height="18" rx="2" fill="#fb923c"/>
      <rect x="122" y="88" width="8" height="18" rx="2" fill="#fb923c"/>
      {/* Laptop */}
      <rect x="58" y="50" width="55" height="33" rx="3" fill="#7c2d12"/>
      <rect x="61" y="53" width="49" height="25" rx="2" fill="#9a3412"/>
      {/* Screen */}
      <rect x="65" y="57" width="20" height="3" rx="1" fill="#fed7aa"/>
      <rect x="65" y="63" width="32" height="2" rx="1" fill="#fb923c" opacity="0.8"/>
      <rect x="65" y="68" width="25" height="2" rx="1" fill="#fb923c" opacity="0.5"/>
      {/* Coins icon */}
      <circle cx="98" cy="60" r="6" fill="#fbbf24"/>
      <circle cx="104" cy="63" r="6" fill="#f59e0b"/>
      <text x="101" y="67" textAnchor="middle" fontSize="7" fill="#fff" fontWeight="bold">$</text>
      {/* Laptop base */}
      <rect x="53" y="83" width="65" height="4" rx="2" fill="#7c2d12"/>
      {/* Person - woman */}
      <circle cx="34" cy="48" r="13" fill="#fde68a"/>
      {/* Hair */}
      <path d="M21 48 Q20 32 34 30 Q48 32 47 48" fill="#92400e"/>
      <path d="M21 48 Q18 55 22 60" fill="#92400e"/>
      <path d="M47 48 Q50 55 46 60" fill="#92400e"/>
      <rect x="22" y="61" width="24" height="25" rx="5" fill="#ea580c"/>
      <line x1="22" y1="67" x2="13" y2="80" stroke="#fde68a" strokeWidth="5" strokeLinecap="round"/>
      <line x1="46" y1="67" x2="55" y2="80" stroke="#fde68a" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="29" cy="45" r="2.5" fill="#92400e"/>
      <circle cx="39" cy="45" r="2.5" fill="#92400e"/>
      <path d="M29 54 Q34 58 39 54" stroke="#92400e" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    </svg>
  )
}

function ParentIllustration() {
  return (
    <svg viewBox="0 0 160 110" width="160" height="110">
      {/* Ground */}
      <ellipse cx="80" cy="105" rx="70" ry="8" fill="#dbeafe"/>
      {/* Dad */}
      <circle cx="42" cy="42" r="14" fill="#fde68a"/>
      <path d="M28 42 Q28 26 42 24 Q56 26 56 42" fill="#1d4ed8"/>
      <rect x="28" y="56" width="28" height="30" rx="6" fill="#1d4ed8"/>
      <line x1="28" y1="63" x2="18" y2="78" stroke="#fde68a" strokeWidth="6" strokeLinecap="round"/>
      <line x1="56" y1="63" x2="66" y2="78" stroke="#fde68a" strokeWidth="6" strokeLinecap="round"/>
      <circle cx="37" cy="39" r="2.5" fill="#1e40af"/>
      <circle cx="47" cy="39" r="2.5" fill="#1e40af"/>
      <path d="M37 49 Q42 53 47 49" stroke="#1e40af" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Mom */}
      <circle cx="100" cy="40" r="13" fill="#fde68a"/>
      <path d="M87 40 Q86 25 100 23 Q114 25 113 40" fill="#db2777"/>
      <path d="M87 40 Q84 48 88 53" fill="#db2777"/>
      <path d="M113 40 Q116 48 112 53" fill="#db2777"/>
      <rect x="88" y="53" width="24" height="28" rx="5" fill="#db2777"/>
      <line x1="88" y1="59" x2="79" y2="73" stroke="#fde68a" strokeWidth="5" strokeLinecap="round"/>
      <line x1="112" y1="59" x2="121" y2="73" stroke="#fde68a" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="95" cy="37" r="2.5" fill="#9d174d"/>
      <circle cx="105" cy="37" r="2.5" fill="#9d174d"/>
      <path d="M95 47 Q100 51 105 47" stroke="#9d174d" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Child */}
      <circle cx="71" cy="62" r="10" fill="#fde68a"/>
      <path d="M61 62 Q61 50 71 48 Q81 50 81 62" fill="#f97316"/>
      <rect x="62" y="72" width="18" height="20" rx="4" fill="#f97316"/>
      <line x1="62" y1="77" x2="55" y2="87" stroke="#fde68a" strokeWidth="4" strokeLinecap="round"/>
      <line x1="80" y1="77" x2="87" y2="87" stroke="#fde68a" strokeWidth="4" strokeLinecap="round"/>
      <circle cx="67" cy="59" r="2" fill="#c2410c"/>
      <circle cx="75" cy="59" r="2" fill="#c2410c"/>
      <path d="M67 67 Q71 70 75 67" stroke="#c2410c" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    </svg>
  )
}

// ── School SVG Illustration ─────────────────────────────────
function SchoolIllustration() {
  return (
    <svg viewBox="0 0 520 340" width="520" height="340" xmlns="http://www.w3.org/2000/svg">
      {/* Sky */}
      <rect width="520" height="340" fill="none"/>

      {/* Sun */}
      <circle cx="460" cy="55" r="32" fill="#FFD54F"/>
      <circle cx="460" cy="55" r="24" fill="#FFCA28"/>
      {/* Sun rays */}
      {[0,45,90,135,180,225,270,315].map((deg,i) => {
        const r = Math.PI * deg / 180
        return <line key={i} x1={460+30*Math.cos(r)} y1={55+30*Math.sin(r)} x2={460+40*Math.cos(r)} y2={55+40*Math.sin(r)} stroke="#FFD54F" strokeWidth="3" strokeLinecap="round"/>
      })}
      {/* Sun face */}
      <circle cx="453" cy="51" r="3" fill="#F57F17"/>
      <circle cx="467" cy="51" r="3" fill="#F57F17"/>
      <path d="M453 60 Q460 66 467 60" stroke="#F57F17" strokeWidth="2" fill="none" strokeLinecap="round"/>

      {/* Clouds */}
      <g opacity="0.9">
        <ellipse cx="80" cy="60" rx="35" ry="18" fill="#fff"/>
        <ellipse cx="105" cy="52" rx="25" ry="16" fill="#fff"/>
        <ellipse cx="55" cy="55" rx="22" ry="14" fill="#fff"/>
      </g>
      <g opacity="0.8">
        <ellipse cx="300" cy="40" rx="28" ry="14" fill="#fff"/>
        <ellipse cx="320" cy="33" rx="20" ry="13" fill="#fff"/>
        <ellipse cx="280" cy="36" rx="18" ry="11" fill="#fff"/>
      </g>

      {/* Ground */}
      <ellipse cx="260" cy="310" rx="240" ry="30" fill="#a5d6a7"/>
      <rect x="20" y="295" width="480" height="45" fill="#a5d6a7"/>

      {/* Trees left */}
      <rect x="55" y="210" width="12" height="60" fill="#795548"/>
      <ellipse cx="61" cy="195" rx="28" ry="32" fill="#388e3c"/>
      <ellipse cx="61" cy="185" rx="20" ry="24" fill="#43a047"/>

      <rect x="95" y="225" width="10" height="45" fill="#795548"/>
      <ellipse cx="100" cy="212" rx="22" ry="26" fill="#2e7d32"/>
      <ellipse cx="100" cy="203" rx="16" ry="19" fill="#388e3c"/>

      {/* Trees right */}
      <rect x="420" y="215" width="12" height="55" fill="#795548"/>
      <ellipse cx="426" cy="200" rx="26" ry="30" fill="#388e3c"/>
      <ellipse cx="426" cy="190" rx="19" ry="22" fill="#43a047"/>

      <rect x="455" y="228" width="10" height="42" fill="#795548"/>
      <ellipse cx="460" cy="215" rx="21" ry="25" fill="#2e7d32"/>

      {/* School building */}
      {/* Main body */}
      <rect x="155" y="155" width="210" height="140" fill="#FFF9C4"/>
      <rect x="155" y="155" width="210" height="140" fill="none" stroke="#F9A825" strokeWidth="2"/>

      {/* Roof */}
      <polygon points="140,158 260,90 380,158" fill="#EF5350"/>
      <polygon points="140,158 260,90 380,158" fill="none" stroke="#C62828" strokeWidth="2"/>

      {/* Flag pole */}
      <line x1="260" y1="90" x2="260" y2="60" stroke="#795548" strokeWidth="3"/>
      <polygon points="260,60 285,70 260,80" fill="#4caf50"/>

      {/* Clock on roof */}
      <circle cx="260" cy="130" r="16" fill="#fff" stroke="#F9A825" strokeWidth="2"/>
      <circle cx="260" cy="130" r="12" fill="#fff"/>
      <line x1="260" y1="130" x2="260" y2="121" stroke="#333" strokeWidth="2" strokeLinecap="round"/>
      <line x1="260" y1="130" x2="266" y2="133" stroke="#333" strokeWidth="2" strokeLinecap="round"/>

      {/* Windows */}
      <rect x="175" y="175" width="40" height="35" rx="4" fill="#81D4FA" stroke="#29B6F6" strokeWidth="1.5"/>
      <line x1="195" y1="175" x2="195" y2="210" stroke="#29B6F6" strokeWidth="1"/>
      <line x1="175" y1="192" x2="215" y2="192" stroke="#29B6F6" strokeWidth="1"/>

      <rect x="305" y="175" width="40" height="35" rx="4" fill="#81D4FA" stroke="#29B6F6" strokeWidth="1.5"/>
      <line x1="325" y1="175" x2="325" y2="210" stroke="#29B6F6" strokeWidth="1"/>
      <line x1="305" y1="192" x2="345" y2="192" stroke="#29B6F6" strokeWidth="1"/>

      {/* Door */}
      <rect x="232" y="235" width="56" height="60" rx="6" fill="#A1887F"/>
      <rect x="232" y="235" width="56" height="60" rx="6" fill="none" stroke="#795548" strokeWidth="2"/>
      <circle cx="282" cy="265" r="4" fill="#FFD54F"/>
      {/* Door arch */}
      <path d="M232 241 Q260 220 288 241" fill="#8D6E63" stroke="#795548" strokeWidth="1.5"/>

      {/* Steps */}
      <rect x="222" y="293" width="76" height="8" rx="2" fill="#BCAAA4"/>
      <rect x="228" y="287" width="64" height="8" rx="2" fill="#D7CCC8"/>

      {/* Grass patch */}
      <ellipse cx="260" cy="300" rx="200" ry="12" fill="#81c784"/>

      {/* Flowers */}
      {[[130,290],[150,285],[370,288],[390,283],[410,290]].map(([x,y],i) => (
        <g key={i}>
          <line x1={x} y1={y} x2={x} y2={y+12} stroke="#388e3c" strokeWidth="2"/>
          <circle cx={x} cy={y} r="5" fill={['#FF8A65','#FFD54F','#F48FB1','#CE93D8','#80DEEA'][i]}/>
          <circle cx={x} cy={y} r="2.5" fill="#fff"/>
        </g>
      ))}

      {/* ABC blocks */}
      <rect x="148" y="278" width="22" height="22" rx="3" fill="#EF9A9A"/>
      <text x="159" y="294" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#fff">A</text>
      <rect x="172" y="282" width="22" height="22" rx="3" fill="#80CBC4"/>
      <text x="183" y="298" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#fff">B</text>
      <rect x="160" y="268" width="22" height="22" rx="3" fill="#FFD54F"/>
      <text x="171" y="284" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#fff">C</text>

      {/* Ball */}
      <circle cx="370" cy="285" r="14" fill="#FF7043"/>
      <path d="M358 280 Q370 272 382 280" stroke="#fff" strokeWidth="1.5" fill="none"/>
      <path d="M358 290 Q370 298 382 290" stroke="#fff" strokeWidth="1.5" fill="none"/>
      <line x1="370" y1="271" x2="370" y2="299" stroke="#fff" strokeWidth="1.5"/>

      {/* Children */}
      {/* Child 1 - girl pink */}
      <g transform="translate(118,230)">
        <circle cx="0" cy="-30" r="14" fill="#FFCCBC"/>
        <path d="M-14,-30 Q-18,-48 0,-52 Q18,-48 14,-30" fill="#F06292"/>
        <rect x="-12" y="-16" width="24" height="28" rx="6" fill="#F48FB1"/>
        <line x1="-12" y1="-4" x2="-20" y2="10" stroke="#FFCCBC" strokeWidth="6" strokeLinecap="round"/>
        <line x1="12" y1="-4" x2="20" y2="10" stroke="#FFCCBC" strokeWidth="6" strokeLinecap="round"/>
        <line x1="-6" y1="12" x2="-8" y2="32" stroke="#FFCCBC" strokeWidth="7" strokeLinecap="round"/>
        <line x1="6" y1="12" x2="8" y2="32" stroke="#FFCCBC" strokeWidth="7" strokeLinecap="round"/>
        <circle cx="-5" cy="-33" r="3" fill="#5D4037"/>
        <circle cx="5" cy="-33" r="3" fill="#5D4037"/>
        <path d="M-4 -24 Q0 -20 4 -24" stroke="#795548" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      </g>

      {/* Child 2 - boy green */}
      <g transform="translate(160,238)">
        <circle cx="0" cy="-28" r="13" fill="#FFCCBC"/>
        <path d="M-13,-28 Q-16,-44 0,-47 Q16,-44 13,-28" fill="#5D4037"/>
        <rect x="-11" y="-15" width="22" height="26" rx="5" fill="#66BB6A"/>
        <line x1="-11" y1="-4" x2="-18" y2="9" stroke="#FFCCBC" strokeWidth="5" strokeLinecap="round"/>
        <line x1="11" y1="-4" x2="18" y2="9" stroke="#FFCCBC" strokeWidth="5" strokeLinecap="round"/>
        <line x1="-5" y1="11" x2="-7" y2="29" stroke="#FFCCBC" strokeWidth="6" strokeLinecap="round"/>
        <line x1="5" y1="11" x2="7" y2="29" stroke="#FFCCBC" strokeWidth="6" strokeLinecap="round"/>
        <circle cx="-4" cy="-31" r="2.5" fill="#5D4037"/>
        <circle cx="4" cy="-31" r="2.5" fill="#5D4037"/>
        <path d="M-3 -22 Q0 -18 3 -22" stroke="#795548" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      </g>

      {/* Child 3 - girl blue */}
      <g transform="translate(340,235)">
        <circle cx="0" cy="-29" r="13" fill="#FFCCBC"/>
        <path d="M-13,-29 Q-17,-46 0,-50 Q17,-46 13,-29" fill="#FF8A65"/>
        <rect x="-11" y="-16" width="22" height="27" rx="5" fill="#42A5F5"/>
        <line x1="-11" y1="-4" x2="-19" y2="9" stroke="#FFCCBC" strokeWidth="5" strokeLinecap="round"/>
        <line x1="11" y1="-4" x2="19" y2="9" stroke="#FFCCBC" strokeWidth="5" strokeLinecap="round"/>
        <line x1="-5" y1="11" x2="-7" y2="30" stroke="#FFCCBC" strokeWidth="6" strokeLinecap="round"/>
        <line x1="5" y1="11" x2="7" y2="30" stroke="#FFCCBC" strokeWidth="6" strokeLinecap="round"/>
        <circle cx="-4" cy="-32" r="2.5" fill="#5D4037"/>
        <circle cx="4" cy="-32" r="2.5" fill="#5D4037"/>
        <path d="M-3 -23 Q0 -19 3 -23" stroke="#795548" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      </g>

      {/* Child 4 - boy yellow */}
      <g transform="translate(385,240)">
        <circle cx="0" cy="-27" r="13" fill="#FFCCBC"/>
        <path d="M-13,-27 Q-15,-42 0,-45 Q15,-42 13,-27" fill="#4527A0"/>
        <rect x="-11" y="-14" width="22" height="26" rx="5" fill="#FFA726"/>
        <line x1="-11" y1="-3" x2="-18" y2="9" stroke="#FFCCBC" strokeWidth="5" strokeLinecap="round"/>
        <line x1="11" y1="-3" x2="18" y2="9" stroke="#FFCCBC" strokeWidth="5" strokeLinecap="round"/>
        <line x1="-5" y1="12" x2="-7" y2="29" stroke="#FFCCBC" strokeWidth="6" strokeLinecap="round"/>
        <line x1="5" y1="12" x2="7" y2="29" stroke="#FFCCBC" strokeWidth="6" strokeLinecap="round"/>
        <circle cx="-4" cy="-30" r="2.5" fill="#5D4037"/>
        <circle cx="4" cy="-30" r="2.5" fill="#5D4037"/>
        <path d="M-3 -21 Q0 -17 3 -21" stroke="#795548" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      </g>
    </svg>
  )
}

export default LandingView
