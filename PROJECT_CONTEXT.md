# KINDER — Hệ thống quản lý thu phí mầm non
> File này mô tả toàn bộ dự án để AI hiểu context và hỗ trợ soạn báo cáo đồ án.

---

## 1. TỔNG QUAN

- **Tên dự án:** KINDER – Hệ thống quản lý thu phí mầm non
- **Loại:** Ứng dụng web full-stack
- **Mục đích:** Quản lý học phí, thanh toán, học sinh, lớp học cho nhiều trường mầm non trên cùng một hệ thống (multi-tenant)
- **Môi trường triển khai:** Localhost (XAMPP + Vite dev server)

---

## 2. CÔNG NGHỆ SỬ DỤNG

| Thành phần | Công nghệ |
|------------|-----------|
| Backend | PHP 8 thuần (không framework) |
| Frontend | React 18 + Vite |
| Database | MySQL 8 (XAMPP) |
| HTTP Client | Axios |
| Routing FE | React Router v6 |
| Biểu đồ | Recharts (AreaChart, PieChart) |
| Icon | Lucide React |
| Xác thực | JWT tự implement (không dùng thư viện) |
| Mã hóa mật khẩu | bcrypt (password_hash PHP) |
| Phân quyền | RBAC — 4 vai trò |

---

## 3. KIẾN TRÚC HỆ THỐNG

```
[Browser - React SPA :5173]
        ↕ HTTP/JSON (Axios + JWT Bearer)
[PHP Backend - XAMPP :80]
  └── index.php (CORS headers)
  └── src/routes/api.php (match expression router)
  └── src/controllers/ (16 controllers)
  └── src/models/ (4 models)
  └── src/utils/ (Auth.php, Response.php)
  └── src/config/ (Database.php - PDO)
        ↕ PDO Prepared Statements
[MySQL Database: he_thong_thu_phi]
```

**Luồng xác thực:**
1. POST `/auth/login` → trả `{token, user}`
2. Lưu vào `localStorage['fee-system-auth']`
3. Axios interceptor tự gắn `Authorization: Bearer <token>` vào mọi request
4. Backend `Auth::require()` kiểm tra token, trả 401 nếu hết hạn
5. Frontend auto logout khi nhận 401

---

## 4. VAI TRÒ VÀ PHÂN QUYỀN (RBAC)

| Vai trò | Mô tả | Trang chủ | Theme màu |
|---------|-------|-----------|-----------|
| `admin_system` | Quản trị toàn hệ thống, nhiều trường | `/admin` | Tím `#7c3aed` |
| `admin_school` | Quản lý 1 trường | `/school` | Xanh lá `#2e7d32` |
| `staff` | Nhân viên thu phí | `/staff` | Cam `#e65100` |
| `parent` | Phụ huynh học sinh | `/parent` | Xanh dương `#1565c0` |

**Tài khoản demo:**
- admin@system.vn / 123456
- admin@abc.edu.vn / 123456
- finance@abc.edu.vn / 123456
- nguyenminhduc@email.com / 123456

---

## 5. CƠ SỞ DỮ LIỆU (11 bảng)

**Database:** `he_thong_thu_phi` — charset `utf8mb4_unicode_ci`

### Bảng và quan hệ:

```
schools (1) ──< classes (n)
schools (1) ──< users (n)
schools (1) ──< students (n)
schools (1) ──< fee_types (n)
classes (1) ──< students (n)
users[parent] (1) ──< students (n)
students (1) ──< student_fees (n)
fee_types (1) ──< student_fees (n)
student_fees (1) ──< payments (n)
users (1) ──< payments (n)
students (1) ──< attendance (n)
users (1) ──< notifications (n)
users (1) ── notification_settings (1)
schools ──< system_settings
```

### Chi tiết các bảng:

**`schools`** — Trường học
- id, name (UNIQUE), code (UNIQUE), address, phone, email, principal_name, description, active, created_at

**`users`** — Người dùng
- id, school_id (FK→schools, NULL cho admin_system), username (UNIQUE), password (bcrypt), email (UNIQUE), full_name, phone, address, avatar
- role: ENUM('admin_system','admin_school','staff','parent')
- status: ENUM('active','inactive','suspended')
- last_login, created_at

**`classes`** — Lớp học
- id, school_id (FK), name, code, level (Mầm/Chồi/Lá), teacher_id (FK→users NULL), capacity, active

**`students`** — Học sinh
- id, school_id (FK), class_id (FK), parent_id (FK→users), full_name, date_of_birth, gender, maCCCD, code (UNIQUE per school), status: ENUM('active','suspended','graduated'), enrollment_date, notes

**`fee_types`** — Loại khoản phí
- id, school_id (FK), name (UNIQUE per school), description, amount (DECIMAL 12,2), ngayBatDau, active, is_required (BOOLEAN — bắt buộc hay tùy chọn)

**`student_fees`** — Khoản phí gán cho học sinh
- id, student_id (FK), fee_type_id (FK), month (1-12), year, amount, due_date, status: ENUM('pending','partial','paid','overdue')
- UNIQUE(student_id, fee_type_id, month, year) — không gán trùng

**`payments`** — Giao dịch thanh toán
- id, transaction_id (UNIQUE), student_fee_id (FK), parent_id (FK), amount, payment_method: ENUM('bank_transfer','cash','qr_code','check','other'), payment_date, reference_number, note, status: ENUM('pending','confirmed','rejected','refunded'), confirmed_by (FK→users), confirmed_at

**`attendance`** — Điểm danh
- id, student_id (FK), attendance_date, status: ENUM('present','absent','late','sick','excused'), notes, recorded_by (FK→users)
- UNIQUE(student_id, attendance_date)

**`notifications`** — Thông báo
- id, recipient_id (FK), sender_id (FK), title, message, notification_type: ENUM('payment_reminder','payment_confirmed','school_announcement','complaint_update','system_alert','other'), is_read, read_at, created_at

**`notification_settings`** — Cài đặt thông báo
- user_id (UNIQUE FK), nhacHocPhi, xacNhanThanhToan, thongBaoTruong (BOOLEAN), notification_method: ENUM('email','sms','both')

**`system_settings`** — Cài đặt hệ thống
- school_id (NULL = toàn hệ thống), setting_key, setting_value, description
- UNIQUE(school_id, setting_key)

---

## 6. REST API — 35 ENDPOINTS

### Auth
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | /auth/login | Đăng nhập, trả token |
| GET | /auth/me | Thông tin user hiện tại |
| PUT | /auth/profile | Cập nhật hồ sơ |
| PUT | /auth/password | Đổi mật khẩu |

### Dashboard
| Method | Endpoint | Quyền |
|--------|----------|-------|
| GET | /dashboard/school | admin_school, staff |
| GET | /dashboard/system | admin_system |

### Students
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /students | Danh sách (lọc theo role) |
| POST | /students | Thêm học sinh |
| GET | /students/:id | Chi tiết |
| PUT | /students/:id | Cập nhật |

### Payments
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /payments | Danh sách thanh toán |
| POST | /payments | Phụ huynh gửi thanh toán |
| GET | /payments/stats | Thống kê |
| POST | /payments/:id/confirm | Xác nhận |
| POST | /payments/:id/reject | Từ chối |

### Fees
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /fees | Danh sách fee_types |
| POST | /fees | Tạo khoản phí |
| PUT | /fees/:id | Cập nhật |
| DELETE | /fees/:id | Xóa mềm (active=0) |

### Student Fees
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /student-fees | Danh sách (filter tháng/năm) |
| POST | /student-fees | Gán cho 1 học sinh |
| POST | /student-fees/bulk | Gán hàng loạt |
| PUT | /student-fees/:id | Cập nhật trạng thái |

### Schools
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /schools | Danh sách trường |
| POST | /schools | Tạo trường + admin_school |
| PUT | /schools/:id | Cập nhật |
| POST | /schools/:id/toggle | Khóa/mở |
| POST | /schools/:id/impersonate | Đăng nhập vào trường |

### Các nhóm khác
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET/POST/PUT | /classes | CRUD lớp học |
| GET/POST/PUT | /staff | CRUD nhân viên |
| GET/POST/PUT | /users | CRUD user (admin_system) |
| GET | /parent/children | Con của phụ huynh |
| GET | /parent/fees | Học phí của con |
| GET | /parent/payments | Lịch sử thanh toán |
| GET | /parent/attendance | Điểm danh |
| GET | /parent/notifications | Thông báo |
| GET | /debt | Danh sách công nợ |
| POST | /debt/remind-all | Nhắc nhở hàng loạt |
| POST | /debt/:id/remind | Nhắc nhở 1 người |
| GET | /fee-registrations/catalog | Danh mục dịch vụ |
| POST | /fee-registrations/register | Đăng ký dịch vụ |
| POST | /fee-registrations/cancel | Hủy đăng ký |
| GET | /fee-registrations/pending | Danh sách chờ duyệt |
| POST | /fee-registrations/:id/approve | Duyệt → gán student_fees |
| POST | /fee-registrations/:id/reject | Từ chối |
| GET | /messages/contacts | Danh sách liên hệ |
| GET | /messages | Lịch sử chat |
| POST | /messages | Gửi tin nhắn |
| GET | /messages/unread-count | Đếm chưa đọc |
| GET | /logs | Nhật ký hoạt động |
| GET | /logs/stats | Thống kê nhật ký |
| GET/PUT | /settings | Cài đặt hệ thống |

---

## 7. CẤU TRÚC THƯ MỤC

```
/
├── backend/
│   ├── index.php                  ← entry point, CORS
│   └── src/
│       ├── config/Database.php    ← PDO + MySQLi
│       ├── utils/Auth.php         ← JWT tự implement
│       ├── utils/Response.php     ← JSON response chuẩn
│       ├── routes/api.php         ← router dùng match()
│       ├── models/                ← User, Student, Payment, Attendance
│       └── controllers/           ← 16 controllers
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── services/apiClient.js  ← Axios + interceptors
│   │   ├── controllers/           ← AuthProvider + 5 custom hooks
│   │   ├── models/roles.js        ← ROLES, ROLE_HOME, DEMO_USERS
│   │   ├── utils/format.js        ← formatCurrency, formatDate
│   │   ├── components/            ← 14 shared components
│   │   ├── views/
│   │   │   ├── AdminSystemDashboard.jsx
│   │   │   ├── school/            ← 10 views xanh lá
│   │   │   ├── staff/             ← 9 views cam
│   │   │   └── parent/            ← 10 views xanh dương
│   │   └── routes/AppRouter.jsx
│   └── vite.config.js
└── database/
    ├── full_setup.sql             ← schema + seed data
    └── migrations/                ← 5 migration files
```

---

## 8. CÁC LUỒNG NGHIỆP VỤ CHÍNH

### Luồng gán phí hàng loạt:
1. Admin/Staff chọn tháng + năm + danh sách fee_types
2. POST `/student-fees/bulk` → tạo `student_fees` cho toàn bộ học sinh active
3. Tự động INSERT `notifications` cho tất cả phụ huynh

### Luồng thanh toán:
1. Phụ huynh POST `/payments` → status `pending`
2. Nhà trường nhận thông báo
3. Staff POST `/payments/:id/confirm` → status `confirmed`
4. `student_fees.status` tự cập nhật thành `paid`
5. Phụ huynh nhận thông báo xác nhận

### Luồng đăng ký dịch vụ tùy chọn:
1. Phụ huynh xem catalog GET `/fee-registrations/catalog`
2. POST `/fee-registrations/register` → `fee_registrations.status = pending`
3. Staff nhận thông báo, duyệt POST `/fee-registrations/:id/approve`
4. Tự động INSERT vào `student_fees`
5. Phụ huynh nhận thông báo đã duyệt

### Luồng nhắc nợ:
1. Admin/Staff xem GET `/debt`
2. POST `/debt/remind-all` → INSERT `notifications` cho tất cả phụ huynh có nợ
3. Hoặc POST `/debt/:id/remind` → nhắc 1 người cụ thể

---

## 9. CHI TIẾT KỸ THUẬT ĐÁNG CHÚ Ý

### JWT tự implement (Auth.php):
```php
// Tạo token: Header.Body.Signature
$header = base64_encode(json_encode(['alg'=>'HS256','typ'=>'JWT']));
$payload['exp'] = time() + 86400; // 24h
$body = base64_encode(json_encode($payload));
$sig = base64_encode(hash_hmac('sha256', "$header.$body", $secret, true));
return "$header.$body.$sig";
```

### Router dùng match expression (api.php):
```php
match (true) {
    $method === 'POST' && $base === '/auth/login' => $auth->login(),
    $method === 'GET'  && $base === '/students'   => $student->index(),
    // ...30+ routes
    default => Response::error('Route không tồn tại', 404),
};
```

### Axios interceptor tự động gắn token:
```js
apiClient.interceptors.request.use((config) => {
  const { token } = JSON.parse(localStorage.getItem('fee-system-auth'))
  config.headers.Authorization = `Bearer ${token}`
  return config
})
// Auto logout khi 401:
if (err?.response?.status === 401) {
  localStorage.removeItem('fee-system-auth')
  window.location.href = '/login'
}
```

### Polling tin nhắn (ParentContactView.jsx):
```js
pollRef.current = setInterval(() => {
  fetchMessages(active.id, 1, false)
  fetchContacts()
}, 4000) // cập nhật mỗi 4 giây
```

### Multi-tenant: mọi query đều filter theo school_id
```php
$stmt->execute([$auth['school_id']]); // luôn lọc theo trường của user
```

---

## 10. HẠN CHẾ HIỆN TẠI

- Chat dùng polling 4s, chưa có WebSocket
- Chưa tích hợp cổng thanh toán thực (VNPay, Momo)
- Chưa xuất báo cáo PDF/Excel
- Chưa có app mobile
- Chưa deploy lên server thực (chỉ localhost)
- Không dùng framework PHP (không có ORM, migration tool)
