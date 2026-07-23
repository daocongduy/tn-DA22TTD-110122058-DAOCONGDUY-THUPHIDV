# BÁO CÁO ĐỒ ÁN TỐT NGHIỆP
# HỆ THỐNG QUẢN LÝ THU PHÍ MẦM NON (KINDER)

---

## MỤC LỤC

1. Chương 1: Tổng quan đề tài
2. Chương 2: Cơ sở lý thuyết
3. Chương 3: Phân tích và thiết kế hệ thống
4. Chương 4: Xây dựng hệ thống
5. Chương 5: Kiểm thử và đánh giá
6. Chương 6: Kết luận và hướng phát triển
7. Tài liệu tham khảo
8. Phụ lục

---

## CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI

### 1.1. Đặt vấn đề và lý do chọn đề tài
#### 1.1.1. Thực trạng quản lý thu phí tại các trường mầm non hiện nay
#### 1.1.2. Hạn chế của phương pháp quản lý thủ công (sổ sách, Excel)
#### 1.1.3. Sự cần thiết của hệ thống phần mềm quản lý thu phí

### 1.2. Mục tiêu và phạm vi nghiên cứu
#### 1.2.1. Mục tiêu tổng quát
#### 1.2.2. Mục tiêu cụ thể
- Xây dựng hệ thống quản lý nhiều trường mầm non (multi-tenant)
- Quản lý học sinh, lớp học, khoản thu, thanh toán
- Cổng thông tin phụ huynh: xem học phí, đóng tiền trực tuyến, nhận thông báo
- Báo cáo doanh thu, công nợ theo trường / toàn hệ thống
#### 1.2.3. Phạm vi nghiên cứu
- Phạm vi chức năng: 4 nhóm vai trò (admin_system, admin_school, staff, parent)
- Phạm vi công nghệ: PHP 8, React 18, MySQL, JWT
- Phạm vi triển khai: môi trường localhost (XAMPP)

### 1.3. Đối tượng nghiên cứu
#### 1.3.1. Đối tượng hướng đến của hệ thống
- Admin hệ thống: quản trị toàn bộ hệ thống, nhiều trường
- Admin trường: quản lý nội bộ một trường
- Nhân viên (staff): thu phí, xác nhận thanh toán, gửi thông báo
- Phụ huynh: tra cứu học phí, thanh toán, nhắn tin với nhà trường
#### 1.3.2. Đối tượng nghiên cứu kỹ thuật
- Kiến trúc REST API với PHP thuần không framework
- Mô hình SPA với React và React Router

### 1.4. Phương pháp nghiên cứu
#### 1.4.1. Nghiên cứu tài liệu
#### 1.4.2. Phân tích và thiết kế hệ thống theo mô hình MVC
#### 1.4.3. Phát triển phần mềm theo hướng tiếp cận thực hành (hands-on)
#### 1.4.4. Kiểm thử chức năng trực tiếp trên trình duyệt và Postman

### 1.5. Cấu trúc đồ án
#### 1.5.1. Chương 1 — Tổng quan đề tài
#### 1.5.2. Chương 2 — Cơ sở lý thuyết
#### 1.5.3. Chương 3 — Phân tích và thiết kế hệ thống
#### 1.5.4. Chương 4 — Xây dựng hệ thống
#### 1.5.5. Chương 5 — Kiểm thử và đánh giá
#### 1.5.6. Chương 6 — Kết luận và hướng phát triển

---

## CHƯƠNG 2: CƠ SỞ LÝ THUYẾT

### 2.1. Tổng quan về ứng dụng web và kiến trúc Client-Server
#### 2.1.1. Mô hình Client-Server trong ứng dụng web
#### 2.1.2. Luồng hoạt động request-response trong KINDER
- Frontend (React, port 5173) gửi request → Backend (PHP, XAMPP) xử lý → trả JSON
#### 2.1.3. CORS và cấu hình cho môi trường phát triển

### 2.2. Mô hình MVC (Model-View-Controller)
#### 2.2.1. Khái niệm và lợi ích của MVC
#### 2.2.2. Cách KINDER áp dụng MVC phía Backend
- Model: `User.php`, `Student.php`, `Payment.php`, `Attendance.php`
- Controller: 16 controller xử lý logic nghiệp vụ
- View: JSON response trả về cho frontend
#### 2.2.3. Cách KINDER áp dụng MVC phía Frontend
- Model: `roles.js`, `mockData.js`
- View: các file `.jsx` trong `src/views/`
- Controller: các custom hook `useFeesController.js`, `usePaymentsController.js`...

### 2.3. RESTful API và giao thức HTTP
#### 2.3.1. Nguyên tắc thiết kế RESTful API
#### 2.3.2. Các HTTP method sử dụng trong KINDER (GET, POST, PUT, DELETE)
#### 2.3.3. Cấu trúc URL và cách định tuyến trong `api.php`
#### 2.3.4. Định dạng response JSON chuẩn (`success`, `message`, `data`)
#### 2.3.5. Xử lý lỗi và HTTP status code (200, 201, 400, 401, 403, 404, 500)

### 2.4. Single Page Application (SPA) và React 18
#### 2.4.1. Khái niệm SPA và ưu điểm so với MPA truyền thống
#### 2.4.2. React 18 — thư viện xây dựng giao diện người dùng
#### 2.4.3. JSX và component-based architecture
#### 2.4.4. React Hooks sử dụng trong dự án (`useState`, `useEffect`, `useContext`, `useMemo`, `useCallback`, `useRef`)
#### 2.4.5. React Router v6 — điều hướng phía client, `<Routes>`, `<Outlet>`, `<Navigate>`
#### 2.4.6. Vite — công cụ build và dev server cho frontend KINDER

### 2.5. PHP 8 và lập trình hướng đối tượng
#### 2.5.1. Đặc điểm PHP 8 sử dụng trong dự án
- `match` expression trong `api.php` để routing
- `str_starts_with()` trong `Auth.php`
- Named arguments, null-safe operator
#### 2.5.2. Tổ chức code theo hướng đối tượng (class, constructor, method)
#### 2.5.3. PHP thuần không framework — ưu và nhược điểm

### 2.6. Cơ sở dữ liệu MySQL và PDO
#### 2.6.1. MySQL — hệ quản trị cơ sở dữ liệu quan hệ
#### 2.6.2. PDO (PHP Data Objects) — kết nối và truy vấn an toàn
#### 2.6.3. Prepared statements — chống SQL Injection trong KINDER
#### 2.6.4. Các kiểu dữ liệu và ràng buộc (FOREIGN KEY, UNIQUE, INDEX) trong schema
#### 2.6.5. Character set utf8mb4 — hỗ trợ tiếng Việt

### 2.7. Bảo mật ứng dụng web: JWT, bcrypt, RBAC
#### 2.7.1. JSON Web Token (JWT)
- Cấu trúc: Header.Payload.Signature
- Cách KINDER tự implement JWT trong `Auth.php` (không dùng thư viện ngoài)
- Token có hạn 24 giờ, lưu trong `localStorage`
#### 2.7.2. bcrypt — mã hóa mật khẩu
- `password_hash()` và `password_verify()` trong PHP
- Áp dụng tại `AuthController`, `UserController`, `StaffController`
#### 2.7.3. RBAC (Role-Based Access Control)
- 4 vai trò: `admin_system`, `admin_school`, `staff`, `parent`
- Kiểm tra quyền tại từng controller phía backend
- `ProtectedRoute` và `RoleRoute` phía frontend
#### 2.7.4. CORS — kiểm soát truy cập từ origin khác

### 2.8. Các công nghệ và thư viện sử dụng
#### 2.8.1. Axios — HTTP client phía frontend (`apiClient.js`)
- Interceptor tự động gắn token, xử lý lỗi 401, retry 429/503
#### 2.8.2. Recharts — vẽ biểu đồ doanh thu (AreaChart, PieChart)
#### 2.8.3. Lucide React — bộ icon vector
#### 2.8.4. React Router DOM v6
#### 2.8.5. XAMPP — môi trường chạy PHP + MySQL local
#### 2.8.6. Vite + ESLint — công cụ phát triển frontend

---

## CHƯƠNG 3: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

### 3.1. Khảo sát và phân tích yêu cầu

#### 3.1.1. Yêu cầu chức năng (16 use case)
**Nhóm Admin hệ thống (admin_system):**
- UC01: Đăng nhập / đăng xuất
- UC02: Quản lý trường học (thêm, sửa, kích hoạt/khóa, impersonate)
- UC03: Quản lý người dùng toàn hệ thống
- UC04: Xem báo cáo doanh thu toàn hệ thống
- UC05: Xem nhật ký hoạt động (logs)
- UC06: Cài đặt hệ thống

**Nhóm Admin trường (admin_school):**
- UC07: Quản lý lớp học (thêm, sửa, gán giáo viên)
- UC08: Quản lý học sinh (thêm, sửa, liên kết phụ huynh)
- UC09: Quản lý nhân viên / giáo viên
- UC10: Quản lý khoản phí (fee_types: thêm, sửa, xóa mềm)
- UC11: Gán khoản phí hàng loạt cho học sinh theo tháng
- UC12: Quản lý công nợ, gửi nhắc nhở thanh toán

**Nhóm Nhân viên (staff):**
- UC13: Xác nhận / từ chối thanh toán của phụ huynh
- UC14: Duyệt yêu cầu đăng ký dịch vụ tùy chọn
- UC15: Gửi thông báo đến phụ huynh

**Nhóm Phụ huynh (parent):**
- UC16: Xem học phí và lịch sử thanh toán của con
- UC17: Thực hiện thanh toán trực tuyến
- UC18: Đăng ký / hủy dịch vụ tùy chọn
- UC19: Xem thông tin con (điểm danh, thông tin cá nhân)
- UC20: Nhắn tin với nhân viên / admin trường

#### 3.1.2. Yêu cầu phi chức năng
- **Bảo mật:** Xác thực JWT, mã hóa mật khẩu bcrypt, phân quyền RBAC tại mọi endpoint
- **Hiệu năng:** Timeout API 15 giây, retry tự động khi lỗi 429/503
- **Khả năng mở rộng:** Kiến trúc multi-tenant, mỗi trường độc lập dữ liệu qua `school_id`
- **Giao diện:** Responsive, 4 theme màu riêng biệt theo vai trò
- **Tính nhất quán:** Response JSON chuẩn `{success, message, data}` cho mọi API

### 3.2. Sơ đồ use case tổng quát
#### 3.2.1. Use case tổng quát toàn hệ thống (4 actor)
#### 3.2.2. Use case chi tiết theo từng nhóm vai trò

### 3.3. Đặc tả chi tiết các use case chính
#### 3.3.1. UC02 — Quản lý trường học (thêm trường + tạo tài khoản admin_school)
#### 3.3.2. UC11 — Gán khoản phí hàng loạt (bulkAssign) và gửi thông báo tự động
#### 3.3.3. UC13 — Xác nhận thanh toán (cập nhật student_fees, gửi thông báo phụ huynh)
#### 3.3.4. UC17 — Phụ huynh thực hiện thanh toán (chọn khoản, chọn phương thức, gửi request)
#### 3.3.5. UC18 — Đăng ký dịch vụ tùy chọn (catalog → register → pending → approve)
#### 3.3.6. UC20 — Nhắn tin real-time (polling 4 giây)

### 3.4. Sơ đồ lớp (Class Diagram)
#### 3.4.1. Các lớp Backend
- `Auth`, `Response` (utils)
- `User`, `Student`, `Payment`, `Attendance` (models)
- 16 Controller classes
#### 3.4.2. Các lớp/component Frontend
- `AuthProvider`, `ProtectedRoute`, `RoleRoute`
- Layout: `AppLayout`, `SchoolLayout`, `StaffLayout`, `ParentLayout`
- Custom hooks: `useDashboardController`, `useFeesController`, `usePaymentsController`, `useReportsController`, `useStudentsController`

### 3.5. Thiết kế cơ sở dữ liệu

#### 3.5.1. Mô hình thực thể quan hệ (ERD)
- 11 bảng chính + quan hệ khóa ngoại
- Database: `he_thong_thu_phi`, charset `utf8mb4_unicode_ci`

#### 3.5.2. Mô tả chi tiết 11 bảng
| STT | Tên bảng | Mô tả |
|-----|----------|-------|
| 1 | `schools` | Thông tin trường học, trạng thái active |
| 2 | `users` | Người dùng 4 vai trò, liên kết school_id |
| 3 | `classes` | Lớp học, liên kết trường và giáo viên phụ trách |
| 4 | `students` | Học sinh, liên kết lớp, phụ huynh, trường |
| 5 | `fee_types` | Loại khoản phí (bắt buộc/tùy chọn) theo trường |
| 6 | `student_fees` | Khoản phí gán cho từng học sinh theo tháng/năm |
| 7 | `payments` | Lịch sử giao dịch thanh toán |
| 8 | `attendance` | Điểm danh hàng ngày |
| 9 | `notifications` | Thông báo gửi đến người dùng |
| 10 | `notification_settings` | Cài đặt nhận thông báo của từng user |
| 11 | `system_settings` | Cài đặt hệ thống theo trường hoặc toàn cục |

### 3.6. Thiết kế kiến trúc hệ thống
#### 3.6.1. Kiến trúc tổng thể: Frontend SPA + Backend REST API
#### 3.6.2. Cấu trúc thư mục Backend
```
backend/
├── index.php          ← entry point, CORS headers
└── src/
    ├── config/        ← Database.php (PDO + MySQLi)
    ├── utils/         ← Auth.php, Response.php
    ├── models/        ← User, Student, Payment, Attendance
    ├── controllers/   ← 16 controllers
    └── routes/        ← api.php (match expression router)
```
#### 3.6.3. Cấu trúc thư mục Frontend
```
frontend/src/
├── services/      ← apiClient.js (Axios + interceptors)
├── controllers/   ← AuthProvider, 5 custom hooks
├── models/        ← roles.js, mockData.js
├── utils/         ← format.js
├── components/    ← 14 shared components
├── views/         ← 40+ view components (admin/school/staff/parent)
└── routes/        ← AppRouter.jsx
```
#### 3.6.4. Luồng xác thực: Login → JWT → localStorage → Axios interceptor → API

### 3.7. Thiết kế RESTful API (30+ endpoints)
#### 3.7.1. Nhóm Auth (`/auth`)
- `POST /auth/login` — đăng nhập, trả token + user info
- `GET /auth/me` — lấy thông tin user hiện tại
- `PUT /auth/profile` — cập nhật hồ sơ
- `PUT /auth/password` — đổi mật khẩu

#### 3.7.2. Nhóm Dashboard (`/dashboard`)
- `GET /dashboard/school` — thống kê trường (doanh thu, công nợ, học sinh)
- `GET /dashboard/system` — thống kê toàn hệ thống

#### 3.7.3. Nhóm Học sinh, Lớp, Nhân viên, Phụ huynh
- CRUD `/students`, `/classes`, `/staff`
- `GET /school/parents`, `POST /school/parents`

#### 3.7.4. Nhóm Thu phí
- CRUD `/fees` (fee_types)
- CRUD `/student-fees` + `POST /student-fees/bulk`
- CRUD `/payments` + confirm/reject

#### 3.7.5. Nhóm Đặc thù
- `/debt` — danh sách công nợ, gửi nhắc nhở
- `/fee-registrations` — catalog, register, cancel, approve, reject
- `/messages` — contacts, history, send, unread-count
- `/notifications` — school notifications, send
- `/logs`, `/logs/stats` — nhật ký hoạt động
- `/settings` — cài đặt hệ thống

### 3.8. Thiết kế giao diện người dùng
#### 3.8.1. Hệ thống màu sắc theo vai trò
- Admin System: tím `#7c3aed`
- Admin School: xanh lá `#2e7d32`
- Staff: cam `#e65100`
- Parent: xanh dương `#1565c0`
#### 3.8.2. Layout chung: Sidebar cố định trái + Main content phải
#### 3.8.3. Thiết kế các màn hình chính
- Dashboard tổng quan (biểu đồ doanh thu, thống kê nhanh)
- Danh sách học sinh / lớp / nhân viên (table + filter)
- Màn hình thu phí (gán hàng loạt, xác nhận từng khoản)
- Cổng phụ huynh (học phí, thanh toán, lịch sử, tin nhắn)
#### 3.8.4. Responsive: sidebar ẩn trên mobile, hiện thanh nav ngang

---

## CHƯƠNG 4: XÂY DỰNG HỆ THỐNG

### 4.1. Môi trường và công cụ phát triển
#### 4.1.1. Môi trường Backend
- XAMPP (Apache + MySQL + PHP 8.x)
- Thư mục: `htdocs/he-thong-thu-phi-mam-non/backend/`
- URL: `http://localhost/he-thong-thu-phi-mam-non/backend/api`
#### 4.1.2. Môi trường Frontend
- Node.js + Vite dev server, port 5173
- URL: `http://localhost:5173`
#### 4.1.3. Công cụ hỗ trợ
- VS Code / Kiro IDE
- Postman — kiểm thử API
- phpMyAdmin — quản lý database
- Git — quản lý phiên bản

### 4.2. Xây dựng cơ sở dữ liệu
#### 4.2.1. Tạo database và cấu hình charset
```sql
CREATE DATABASE IF NOT EXISTS `he_thong_thu_phi`
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
#### 4.2.2. Tạo các bảng theo thứ tự phụ thuộc khóa ngoại
- Thứ tự: `schools` → `users` → `classes` → `students` → `fee_types` → `student_fees` → `payments` → `attendance` → `notifications` → `notification_settings` → `system_settings`
#### 4.2.3. Migration và seed dữ liệu demo
- File `database/full_setup.sql` — tạo toàn bộ schema + dữ liệu mẫu
- Thư mục `database/migrations/` — 5 file migration bổ sung
#### 4.2.4. Index và tối ưu truy vấn
- `INDEX idx_role`, `INDEX idx_status` trên bảng `users`
- `INDEX idx_payment_date`, `INDEX idx_status` trên bảng `payments`
- `UNIQUE KEY student_monthly_fee` trên `student_fees` — tránh gán trùng

### 4.3. Xây dựng Backend (PHP MVC)

#### 4.3.1. Cấu hình và kết nối database
- File `src/config/Database.php`
- Khởi tạo PDO với `ERRMODE_EXCEPTION`, `FETCH_ASSOC`, `EMULATE_PREPARES = false`
- Kết nối MySQLi dự phòng

#### 4.3.2. Hệ thống xác thực JWT
- File `src/utils/Auth.php` — tự implement không dùng thư viện
- `generateToken($payload)`: tạo JWT Header.Body.Signature bằng `hash_hmac SHA256`
- `verifyToken($token)`: kiểm tra chữ ký + thời hạn 24 giờ
- `getUser()`: trích xuất token từ header `Authorization: Bearer ...`
- `require()`: bắt buộc xác thực, tự động trả 401 nếu không hợp lệ

#### 4.3.3. Xây dựng Router và Controllers
- File `src/routes/api.php` — dùng `match(true)` để định tuyến
- Phân tích URI bằng regex, tách `$id` và `$action` từ URL
- 16 Controllers, mỗi controller nhận `$pdo` qua constructor
- Luồng xử lý: Router → `Auth::require()` → validate input → query DB → `Response::success/error()`

**Danh sách 16 Controllers:**
| Controller | Chức năng chính |
|------------|-----------------|
| `AuthController` | Đăng nhập, xem profile, đổi mật khẩu |
| `DashboardController` | Thống kê school và system |
| `StudentController` | CRUD học sinh |
| `ClassController` | CRUD lớp học |
| `FeeController` | CRUD fee_types |
| `StudentFeeController` | Gán phí, gán hàng loạt |
| `PaymentController` | Thanh toán, xác nhận, từ chối |
| `DebtController` | Công nợ, nhắc nhở |
| `SchoolController` | CRUD trường, impersonate |
| `StaffController` | CRUD nhân viên |
| `ParentController` | API cho phụ huynh |
| `UserController` | Quản lý user (admin_system) |
| `MessageController` | Tin nhắn 1-1 |
| `NotificationController` | Thông báo |
| `FeeRegistrationController` | Đăng ký dịch vụ tùy chọn |
| `LogController` | Nhật ký hoạt động |
| `SettingsController` | Cài đặt hệ thống |

#### 4.3.4. Xây dựng Models
- `User.php`: `getUserById`, `getUserByCredential`, `authenticate`, `createUser`, `updateUser`, `updateLastLogin`
- `Student.php`: `getStudentsBySchool`, `getStudentsByParent`, `getStudentFees`, `getTotalDebt`
- `Payment.php`: `getPaymentsBySchool`, `getPaymentsByParent`, `confirmPayment`, `updateStudentFeeStatus`
- `Attendance.php`: `getStudentAttendance`, `getAttendanceStats`

### 4.4. Xây dựng Frontend (React)

#### 4.4.1. Cấu trúc dự án và cấu hình
- Vite config: proxy không cần (dùng `baseURL` trong apiClient)
- ESLint config: `eslint.config.js`
- Biến môi trường: `VITE_API_BASE_URL` trong `.env`
- `package.json`: React 18, React Router 6, Axios, Recharts, Lucide React

#### 4.4.2. Hệ thống xác thực và phân quyền
- `AuthProvider.jsx`: Context lưu `{token, user}`, hàm `login`, `logout`, `homePathByRole`
- Lưu session vào `localStorage` với key `fee-system-auth`
- `ProtectedRoute.jsx`: Redirect về `/login` nếu chưa xác thực
- `RoleRoute.jsx`: Redirect về trang chủ của role nếu không đủ quyền
- `apiClient.js`: Axios interceptor tự gắn `Authorization: Bearer <token>`, auto logout khi 401

#### 4.4.3. Xây dựng các components dùng chung
| Component | Mô tả |
|-----------|-------|
| `AppLayout` | Layout cho admin_system (sidebar tím) |
| `SchoolLayout` | Layout cho admin_school (sidebar xanh lá) |
| `StaffLayout` | Layout cho staff (sidebar cam) |
| `ParentLayout` | Layout cho parent (sidebar xanh dương) |
| `Sidebar` | Sidebar động theo role, hỗ trợ mobile |
| `TopHeader` | Header với dropdown user |
| `StatCard` | Card thống kê tái sử dụng |
| `DataTable` | Bảng dữ liệu dùng chung |
| `ChatWidget` | Widget chat nổi toàn app |
| `PaymentReceipt` | In biên lai thanh toán |

#### 4.4.4. Xây dựng các views theo từng vai trò
**Admin System (10 views):**
- `AdminSystemDashboard` — biểu đồ AreaChart, PieChart, top 5 trường
- `SchoolsView` — quản lý trường, impersonate
- `UsersView` — quản lý toàn bộ user
- `ReportsView` — báo cáo doanh thu hệ thống
- `LogsView` — nhật ký hoạt động
- `SettingsView` — cài đặt hệ thống
- `RolesView`, `ProfileView`...

**Admin School (10 views — theme xanh lá):**
- `SchoolDashboard` — dashboard trường
- `SchoolStudentsView` — quản lý học sinh
- `SchoolClassesView` — quản lý lớp
- `SchoolStaffView` — quản lý nhân viên
- `SchoolFeesView` — khoản phí
- `SchoolPaymentsView` — xác nhận thanh toán
- `SchoolReportsView`, `SchoolNotificationsView`, `SchoolSettingsView`, `SchoolContactView`

**Staff (9 views — theme cam):**
- `StaffDashboardView`, `StaffStudentsView`, `StaffFeesView`
- `StaffPaymentsView` — xác nhận / từ chối thanh toán
- `StaffNotificationsView`, `StaffReportsView`
- `StaffSettingsView`, `StaffLogsView`, `StaffContactView`

**Parent (10 views — theme xanh dương):**
- `ParentDashboardView` — tổng quan, thông báo, lịch sắp tới
- `ParentFeesView` — lịch sử học phí + danh mục dịch vụ (2 tab)
- `ParentCatalogView` — đăng ký / hủy dịch vụ tùy chọn
- `ParentPaymentView` — thanh toán (chọn khoản, chọn phương thức)
- `ParentHistoryView` — lịch sử thanh toán + in biên lai
- `ParentNotificationsView` — thông báo có tab lọc
- `ParentChildrenView` — thông tin con (4 tab: cá nhân, học tập, điểm danh, sức khỏe)
- `ParentScheduleView` — thời khóa biểu + sự kiện
- `ParentContactView` — tin nhắn real-time (polling 4s)
- `ParentSettingsView` — cài đặt tài khoản, đổi mật khẩu

#### 4.4.5. Tích hợp API và quản lý state
- `apiClient.js` — Axios instance, interceptor request/response
- 5 custom hooks quản lý state theo từng domain:
  - `useDashboardController` — gọi `/dashboard/school` hoặc `/dashboard/system` tùy role
  - `useStudentsController` — CRUD học sinh, form modal
  - `useFeesController` — CRUD fee_types
  - `usePaymentsController` — danh sách, confirm, reject
  - `useReportsController` — tổng hợp dữ liệu báo cáo từ dashboard API
- Polling tin nhắn: `setInterval` 4 giây trong `ParentContactView` và `SchoolContactView`

### 4.5. Kết quả xây dựng — demo giao diện
#### 4.5.1. Màn hình đăng nhập và phân quyền tự động
#### 4.5.2. Dashboard Admin System (biểu đồ doanh thu, top trường)
#### 4.5.3. Dashboard Admin School (thống kê trường, lớp, công nợ)
#### 4.5.4. Luồng gán phí hàng loạt và xác nhận thanh toán
#### 4.5.5. Cổng phụ huynh — thanh toán và nhắn tin

---

## CHƯƠNG 5: KIỂM THỬ VÀ ĐÁNH GIÁ

### 5.1. Kế hoạch và phương pháp kiểm thử
#### 5.1.1. Phương pháp kiểm thử hộp đen (Black-box testing)
#### 5.1.2. Công cụ kiểm thử: Postman (API), trình duyệt (UI)
#### 5.1.3. Dữ liệu kiểm thử: dùng seed data trong `full_setup.sql`
#### 5.1.4. Tài khoản kiểm thử theo từng vai trò
- `admin@system.vn / 123456` — Admin hệ thống
- `admin@abc.edu.vn / 123456` — Admin trường ABC
- `finance@abc.edu.vn / 123456` — Nhân viên
- `nguyenminhduc@email.com / 123456` — Phụ huynh

### 5.2. Kiểm thử chức năng từng module
#### 5.2.1. Module xác thực
- TC01: Đăng nhập đúng thông tin → nhận token, redirect đúng trang theo role
- TC02: Đăng nhập sai mật khẩu → thông báo lỗi 401
- TC03: Token hết hạn → tự động logout, redirect về `/login`
- TC04: Truy cập route không đúng role → redirect về trang chủ của role

#### 5.2.2. Module quản lý trường và người dùng
- TC05: Admin system tạo trường mới + tự động tạo tài khoản admin_school
- TC06: Impersonate — admin system đăng nhập vào trường
- TC07: Khóa/mở khóa tài khoản người dùng

#### 5.2.3. Module thu phí
- TC08: Tạo khoản phí mới (fee_types)
- TC09: Gán khoản phí hàng loạt cho toàn trường → kiểm tra `student_fees` được tạo
- TC10: Gán khoản phí hàng loạt tự động gửi thông báo đến phụ huynh

#### 5.2.4. Module thanh toán
- TC11: Phụ huynh gửi thanh toán → trạng thái `pending`
- TC12: Nhân viên xác nhận → trạng thái `confirmed`, `student_fees.status = paid`
- TC13: Nhân viên từ chối → trạng thái `rejected`
- TC14: Phụ huynh xem lịch sử, in biên lai thanh toán đã xác nhận

#### 5.2.5. Module đăng ký dịch vụ tùy chọn
- TC15: Phụ huynh đăng ký dịch vụ tùy chọn → gửi thông báo cho nhân viên
- TC16: Nhân viên duyệt → tự động gán `student_fees`, thông báo phụ huynh
- TC17: Phụ huynh hủy đăng ký khi còn `pending`

#### 5.2.6. Module tin nhắn
- TC18: Phụ huynh gửi tin nhắn cho nhân viên
- TC19: Polling 4 giây cập nhật tin mới
- TC20: Badge đếm tin chưa đọc

### 5.3. Kiểm thử tích hợp API
#### 5.3.1. Kiểm thử chuỗi luồng hoàn chỉnh qua Postman
- Luồng: Login → lấy token → gọi API có xác thực → kiểm tra response
#### 5.3.2. Kiểm thử phân quyền — gọi API sai role → 403 Forbidden
#### 5.3.3. Kiểm thử CORS — request từ `localhost:5173` đến `localhost/api`

### 5.4. Kiểm thử bảo mật
#### 5.4.1. SQL Injection — dùng Prepared Statements, không thể inject
#### 5.4.2. Giả mạo token — thay đổi payload → chữ ký không khớp → 401
#### 5.4.3. Truy cập dữ liệu trường khác — kiểm tra `school_id` tại mọi endpoint

### 5.5. Đánh giá kết quả và hạn chế
#### 5.5.1. Kết quả đạt được
- Toàn bộ 20 use case đã triển khai và hoạt động
- Giao diện 4 theme đẹp, rõ ràng theo vai trò
#### 5.5.2. Hạn chế
- Chưa có WebSocket (đang dùng polling 4s cho chat)
- Chưa tích hợp cổng thanh toán thực (VNPay, Momo)
- Chưa có chức năng xuất báo cáo PDF/Excel
- Chưa triển khai trên server thực (đang ở localhost)

---

## CHƯƠNG 6: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### 6.1. Kết quả đạt được
#### 6.1.1. Về mặt chức năng
- Hệ thống multi-tenant quản lý nhiều trường mầm non
- 20 use case hoàn chỉnh cho 4 vai trò
- 30+ RESTful API endpoints
- 40+ màn hình giao diện người dùng
#### 6.1.2. Về mặt kỹ thuật
- Backend PHP thuần theo mô hình MVC, không phụ thuộc framework
- Frontend SPA với React 18, routing, state management
- Bảo mật JWT tự implement, phân quyền RBAC đầy đủ
- Cơ sở dữ liệu chuẩn hóa 11 bảng, có index tối ưu

### 6.2. Hạn chế của hệ thống
#### 6.2.1. Hạn chế kỹ thuật
- Real-time chat dùng polling (4s) thay vì WebSocket
- Chưa có hàng đợi xử lý tác vụ nền (queue/job)
- Chưa có caching (Redis/Memcached)
#### 6.2.2. Hạn chế chức năng
- Thanh toán online chưa tích hợp cổng thực (VNPay, Momo, ZaloPay)
- Chưa xuất báo cáo PDF, Excel
- Chưa có app mobile (chỉ có web)
- Chưa có chức năng backup/restore database

### 6.3. Hướng phát triển trong tương lai
#### 6.3.1. Ngắn hạn
- Tích hợp VNPay / Momo cho thanh toán thực
- Thay polling bằng WebSocket (Ratchet PHP hoặc Socket.io)
- Thêm chức năng xuất báo cáo PDF (dùng TCPDF hoặc DomPDF)
#### 6.3.2. Trung hạn
- Phát triển mobile app (React Native) cho phụ huynh
- Migrate backend sang Laravel để dễ mở rộng
- Triển khai lên cloud (VPS, AWS, hoặc shared hosting)
- Thêm module điểm danh bằng QR code
#### 6.3.3. Dài hạn
- Tích hợp AI phân tích xu hướng thanh toán, dự báo công nợ
- Mở rộng sang các cấp trường khác (tiểu học, THCS)
- Xây dựng marketplace cho nhiều đơn vị giáo dục

---

## TÀI LIỆU THAM KHẢO

**Sách và giáo trình:**

[1] Nguyễn Văn A (2020). *Lập trình PHP và MySQL*. NXB Đại học Quốc gia TP.HCM.

[2] Flanagan, D. (2020). *JavaScript: The Definitive Guide* (7th ed.). O'Reilly Media.

[3] Nixon, R. (2021). *Learning PHP, MySQL & JavaScript* (6th ed.). O'Reilly Media.

**Tài liệu kỹ thuật chính thức:**

[4] React Documentation (2024). *React 18 Official Docs*. https://react.dev

[5] PHP Group (2024). *PHP 8 Manual*. https://www.php.net/manual/en/

[6] MySQL (2024). *MySQL 8.0 Reference Manual*. https://dev.mysql.com/doc/refman/8.0/en/

[7] MDN Web Docs (2024). *HTTP — MDN*. https://developer.mozilla.org/en-US/docs/Web/HTTP

[8] React Router (2024). *React Router v6 Docs*. https://reactrouter.com/en/main

[9] Axios (2024). *Axios Documentation*. https://axios-http.com/docs/intro

[10] Recharts (2024). *Recharts — Redefined chart library*. https://recharts.org

[11] RFC 7519 (2015). *JSON Web Token (JWT)*. https://datatracker.ietf.org/doc/html/rfc7519

[12] OWASP (2024). *OWASP Top 10 Web Application Security Risks*. https://owasp.org/www-project-top-ten/

---

## PHỤ LỤC

### Phụ lục A: Hướng dẫn cài đặt và chạy dự án
#### A.1. Yêu cầu hệ thống
- XAMPP 8.x (PHP 8+, MySQL 8+)
- Node.js 18+
#### A.2. Cài đặt Backend
1. Copy thư mục `backend/` vào `htdocs/he-thong-thu-phi-mam-non/`
2. Import `database/full_setup.sql` vào phpMyAdmin
3. Kiểm tra cấu hình `backend/src/config/Database.php`
#### A.3. Cài đặt Frontend
```bash
cd frontend
npm install
npm run dev
```
#### A.4. Tài khoản demo
| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Admin System | admin@system.vn | 123456 |
| Admin School | admin@abc.edu.vn | 123456 |
| Nhân viên | finance@abc.edu.vn | 123456 |
| Phụ huynh | nguyenminhduc@email.com | 123456 |

### Phụ lục B: Danh sách API Endpoints đầy đủ

### Phụ lục C: Sơ đồ ERD

### Phụ lục D: Sơ đồ Use Case
