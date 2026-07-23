export const ROLES = {
  ADMIN_SYSTEM: 'admin_system',
  ADMIN_SCHOOL: 'admin_school',
  STAFF: 'staff',
  PARENT: 'parent',
}

export const ROLE_LABELS = {
  [ROLES.ADMIN_SYSTEM]: 'Admin hệ thống',
  [ROLES.ADMIN_SCHOOL]: 'Admin trường',
  [ROLES.STAFF]: 'Nhân viên',
  [ROLES.PARENT]: 'Phụ huynh',
}

export const ROLE_DESCRIPTIONS = {
  [ROLES.ADMIN_SYSTEM]: 'Quản trị toàn bộ hệ thống và nhiều trường.',
  [ROLES.ADMIN_SCHOOL]: 'Quản lý lớp, học sinh, nhân sự của trường.',
  [ROLES.STAFF]: 'Theo dõi khoản thu, lập phiếu và cập nhật thanh toán.',
  [ROLES.PARENT]: 'Tra cứu học phí, lịch sử đóng tiền và thanh toán.',
}

export const ROLE_HOME = {
  [ROLES.ADMIN_SYSTEM]: '/admin',
  [ROLES.ADMIN_SCHOOL]: '/school',
  [ROLES.STAFF]: '/staff',
  [ROLES.PARENT]: '/parent',
}

export const DEMO_USERS = [
  {
    id: 1,
    email: 'system@fee.vn',
    password: '123456',
    name: 'Nguyễn Quốc Nam',
    role: ROLES.ADMIN_SYSTEM,
  },
  {
    id: 2,
    email: 'school@fee.vn',
    password: '123456',
    name: 'Trần Thu Ngân',
    role: ROLES.ADMIN_SCHOOL,
  },
  {
    id: 3,
    email: 'staff@fee.vn',
    password: '123456',
    name: 'Lê Minh Thu',
    role: ROLES.STAFF,
  },
  {
    id: 4,
    email: 'parent@fee.vn',
    password: '123456',
    name: 'Phạm Anh Đào',
    role: ROLES.PARENT,
  },
]
