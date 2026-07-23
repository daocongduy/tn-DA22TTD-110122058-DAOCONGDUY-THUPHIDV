import { useState } from 'react'

const ROLES_DATA = [
  { id: 'admin_system', label: 'Admin', color: '#7c3aed', bg: '#f5f3ff' },
  { id: 'admin_school', label: 'Quản lý trường', color: '#16a34a', bg: '#f0fdf4' },
  { id: 'staff',        label: 'Nhân viên',       color: '#ea580c', bg: '#fff7ed' },
  { id: 'parent',       label: 'Phụ huynh',       color: '#2563eb', bg: '#eff6ff' },
]

const PERMISSION_GROUPS = [
  {
    group: 'Tổng quan',
    perms: ['Xem tổng quan', 'Xem biểu đồ, thống kê'],
  },
  {
    group: 'Quản lý trường',
    perms: ['Xem danh sách trường', 'Thêm mới trường', 'Sửa trường', 'Xóa trường'],
  },
  {
    group: 'Người dùng',
    perms: ['Xem danh sách người dùng', 'Thêm mới người dùng', 'Sửa người dùng', 'Xóa người dùng', 'Đổi mật khẩu'],
  },
  {
    group: 'Vai trò & phân quyền',
    perms: ['Xem danh sách vai trò', 'Thêm mới vai trò', 'Sửa vai trò', 'Xóa vai trò', 'Phân quyền'],
  },
  {
    group: 'Báo cáo hệ thống',
    perms: ['Xem báo cáo doanh thu', 'Xuất báo cáo'],
  },
  {
    group: 'Cài đặt',
    perms: ['Xem cài đặt hệ thống', 'Cập nhật thông tin hệ thống'],
  },
]

// Quyền mặc định theo role
const DEFAULT_PERMS = {
  admin_system: {
    'Xem tổng quan': true, 'Xem biểu đồ, thống kê': true,
    'Xem danh sách trường': true, 'Thêm mới trường': true, 'Sửa trường': true, 'Xóa trường': true,
    'Xem danh sách người dùng': true, 'Thêm mới người dùng': true, 'Sửa người dùng': true, 'Xóa người dùng': true, 'Đổi mật khẩu': true,
    'Xem danh sách vai trò': true, 'Thêm mới vai trò': true, 'Sửa vai trò': true, 'Xóa vai trò': true, 'Phân quyền': true,
    'Xem báo cáo doanh thu': true, 'Xuất báo cáo': true,
    'Xem cài đặt hệ thống': true, 'Cập nhật thông tin hệ thống': true,
  },
  admin_school: {
    'Xem tổng quan': true, 'Xem biểu đồ, thống kê': true,
    'Xem danh sách trường': true, 'Thêm mới trường': false, 'Sửa trường': true, 'Xóa trường': false,
    'Xem danh sách người dùng': true, 'Thêm mới người dùng': true, 'Sửa người dùng': true, 'Xóa người dùng': false, 'Đổi mật khẩu': true,
    'Xem danh sách vai trò': true, 'Thêm mới vai trò': false, 'Sửa vai trò': false, 'Xóa vai trò': false, 'Phân quyền': false,
    'Xem báo cáo doanh thu': true, 'Xuất báo cáo': true,
    'Xem cài đặt hệ thống': true, 'Cập nhật thông tin hệ thống': false,
  },
  staff: {
    'Xem tổng quan': true, 'Xem biểu đồ, thống kê': false,
    'Xem danh sách trường': false, 'Thêm mới trường': false, 'Sửa trường': false, 'Xóa trường': false,
    'Xem danh sách người dùng': false, 'Thêm mới người dùng': false, 'Sửa người dùng': false, 'Xóa người dùng': false, 'Đổi mật khẩu': true,
    'Xem danh sách vai trò': false, 'Thêm mới vai trò': false, 'Sửa vai trò': false, 'Xóa vai trò': false, 'Phân quyền': false,
    'Xem báo cáo doanh thu': true, 'Xuất báo cáo': false,
    'Xem cài đặt hệ thống': false, 'Cập nhật thông tin hệ thống': false,
  },
  parent: {
    'Xem tổng quan': true, 'Xem biểu đồ, thống kê': false,
    'Xem danh sách trường': false, 'Thêm mới trường': false, 'Sửa trường': false, 'Xóa trường': false,
    'Xem danh sách người dùng': false, 'Thêm mới người dùng': false, 'Sửa người dùng': false, 'Xóa người dùng': false, 'Đổi mật khẩu': true,
    'Xem danh sách vai trò': false, 'Thêm mới vai trò': false, 'Sửa vai trò': false, 'Xóa vai trò': false, 'Phân quyền': false,
    'Xem báo cáo doanh thu': false, 'Xuất báo cáo': false,
    'Xem cài đặt hệ thống': false, 'Cập nhật thông tin hệ thống': false,
  },
}

function RolesView() {
  const [selectedRole, setSelectedRole] = useState('admin_system')
  const [perms, setPerms] = useState(DEFAULT_PERMS)
  const [saved, setSaved] = useState(false)

  const currentRole = ROLES_DATA.find(r => r.id === selectedRole)
  const currentPerms = perms[selectedRole] || {}

  function togglePerm(perm) {
    setPerms(prev => ({
      ...prev,
      [selectedRole]: { ...prev[selectedRole], [perm]: !prev[selectedRole][perm] },
    }))
    setSaved(false)
  }

  function savePerms() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  // Chia groups thành 2 cột
  const half = Math.ceil(PERMISSION_GROUPS.length / 2)
  const leftGroups = PERMISSION_GROUPS.slice(0, half)
  const rightGroups = PERMISSION_GROUPS.slice(half)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: 0 }}>Vai trò & phân quyền</h1>
          <p style={{ fontSize: 13, color: '#9ca3af', margin: '4px 0 0' }}>Xem quyền hạn của từng vai trò trong hệ thống</p>
        </div>
      </div>

      {/* Main layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 20, alignItems: 'start' }}>

        {/* Left: role list */}
        <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
          {ROLES_DATA.map((role) => (
            <button key={role.id} onClick={() => setSelectedRole(role.id)}
              style={{
                width: '100%', padding: '14px 18px', textAlign: 'left', border: 'none', cursor: 'pointer',
                background: selectedRole === role.id ? role.bg : '#fff',
                color: selectedRole === role.id ? role.color : '#374151',
                fontWeight: selectedRole === role.id ? 700 : 500,
                fontSize: 14,
                borderLeft: selectedRole === role.id ? `3px solid ${role.color}` : '3px solid transparent',
                borderBottom: '1px solid #f9fafb',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { if (selectedRole !== role.id) e.currentTarget.style.background = '#fafafa' }}
              onMouseLeave={e => { if (selectedRole !== role.id) e.currentTarget.style.background = '#fff' }}
            >
              {role.label}
            </button>
          ))}
        </div>

        {/* Right: permissions */}
        <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0', padding: '24px 28px' }}>

          {/* Permission header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: 0 }}>
              Phân quyền:{' '}
              <span style={{ color: currentRole?.color }}>{currentRole?.label}</span>
            </h3>
            <span style={{ padding: '6px 14px', borderRadius: 8, background: '#f3f4f6', color: '#9ca3af', fontSize: 12, fontWeight: 600 }}>
              Chỉ xem
            </span>
          </div>

          {/* 2-column permission grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 40px' }}>
            {[leftGroups, rightGroups].map((groups, colIdx) => (
              <div key={colIdx} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {groups.map(({ group, perms: groupPerms }) => (
                  <div key={group}>
                    <p style={{ fontSize: 13, fontWeight: 800, color: '#111827', margin: '0 0 10px', paddingBottom: 6, borderBottom: '1px solid #f3f4f6' }}>
                      {group}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {groupPerms.map(perm => {
                        const checked = currentPerms[perm] ?? false
                        return (
                          <label key={perm} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div
                              style={{
                                width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                                background: checked ? currentRole?.color : '#fff',
                                border: `2px solid ${checked ? currentRole?.color : '#d1d5db'}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                              }}
                            >
                              {checked && (
                                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                  <path d="M1.5 5L4 7.5L8.5 2.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              )}
                            </div>
                            <span style={{ fontSize: 13.5, color: checked ? '#111827' : '#6b7280', fontWeight: checked ? 500 : 400 }}>
                              {perm}
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default RolesView
