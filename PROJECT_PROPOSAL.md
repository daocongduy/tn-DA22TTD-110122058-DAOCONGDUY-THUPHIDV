# ĐẶC TẢ ĐỀ TÀI
# HỆ THỐNG QUẢN LÝ THU PHÍ MẦM NON

---

## 📌 THÔNG TIN ĐỀ TÀI

**Tên đề tài**: Xây dựng Hệ thống Quản lý Thu phí Mầm non  
**Tên tiếng Anh**: Kindergarten Fee Management System  
**Lĩnh vực**: Công nghệ thông tin - Quản lý giáo dục  
**Phiên bản**: 1.0  
**Ngày bắt đầu**: 01/01/2026  
**Thời gian thực hiện**: 6 tháng  

---

## 1. GIỚI THIỆU ĐỀ TÀI

### 1.1. Đặt vấn đề

Trong bối cảnh giáo dục mầm non hiện nay, việc quản lý thu phí học sinh đang gặp nhiều khó khăn:

**Vấn đề hiện tại**:
- Quản lý thủ công bằng sổ sách, dễ sai sót và mất thời gian
- Phụ huynh khó theo dõi khoản phí và công nợ của con
- Việc đối chiếu thanh toán phức tạp, dễ nhầm lẫn
- Thiếu minh bạch trong quá trình thu chi
- Khó khăn trong việc thống kê, báo cáo tài chính
- Giao tiếp giữa nhà trường và phụ huynh chưa hiệu quả

**Nhu cầu thực tế**:
- Cần một hệ thống số hóa quy trình thu phí
- Tăng tính minh bạch và trách nhiệm giải trình
- Giảm thiểu sai sót và tiết kiệm thời gian
- Tạo kênh giao tiếp trực tuyến giữa trường và phụ huynh
- Hỗ trợ thanh toán trực tuyến, tiện lợi cho phụ huynh

### 1.2. Mục tiêu đề tài

**Mục tiêu chung**:
Xây dựng hệ thống quản lý thu phí mầm non toàn diện, giúp số hóa quy trình thu phí, tăng tính minh bạch, và cải thiện trải nghiệm người dùng.

**Mục tiêu cụ thể**:
1. Xây dựng hệ thống quản lý thông tin trường, lớp, học sinh
2. Tự động hóa quy trình tạo và quản lý khoản thu
3. Hỗ trợ nhiều phương thức thanh toán
4. Cung cấp giao diện thân thiện cho phụ huynh theo dõi công nợ
5. Tích hợp hệ thống thông báo tự động
6. Hỗ trợ điểm danh và quản lý khiếu nại
7. Cung cấp báo cáo thống kê chi tiết

### 1.3. Đối tượng và phạm vi nghiên cứu

**Đối tượng nghiên cứu**:
- Quy trình quản lý thu phí tại các trường mầm non
- Nhu cầu của phụ huynh trong việc theo dõi học phí
- Yêu cầu quản lý của nhà trường

**Phạm vi nghiên cứu**:
- Các trường mầm non tư thục và công lập tại Việt Nam
- Quy trình thu phí hàng tháng (học phí, tiền ăn, bán trú...)
- Quản lý thông tin học sinh và phụ huynh
- Hệ thống thanh toán và đối chiếu công nợ

**Giới hạn đề tài**:
- Chỉ tập trung vào quản lý thu phí, không bao gồm quản lý học tập
- Hỗ trợ thanh toán online cơ bản (chưa tích hợp sâu cổng thanh toán)
- Áp dụng cho trường mầm non (chưa mở rộng cho cấp học khác)

---

## 2. CƠ SỞ LÝ THUYẾT

### 2.1. Hệ thống quản lý giáo dục (Education Management System)

Hệ thống quản lý giáo dục là phần mềm giúp tự động hóa các quy trình hành chính trong nhà trường, bao gồm:
- Quản lý thông tin học sinh, giáo viên
- Quản lý lớp học và chương trình học
- Quản lý tài chính và thu phí
- Giao tiếp với phụ huynh

### 2.2. Kiến trúc MVC (Model-View-Controller)

**Model**: Quản lý dữ liệu và logic nghiệp vụ
**View**: Giao diện người dùng
**Controller**: Xử lý tương tác giữa Model và View

### 2.3. RESTful API

Kiến trúc API tuân theo nguyên tắc REST:
- Sử dụng HTTP methods (GET, POST, PUT, DELETE)
- Stateless communication
- JSON format cho data exchange

### 2.4. Single Page Application (SPA)

Ứng dụng web hiện đại với:
- Tải một lần, cập nhật động
- Trải nghiệm mượt mà như ứng dụng desktop
- React framework

### 2.5. Bảo mật thông tin

- Mã hóa mật khẩu (bcrypt)
- Authentication & Authorization
- SQL Injection prevention
- XSS & CSRF protection

---

## 3. PHÂN TÍCH HỆ THỐNG

### 3.1. Yêu cầu chức năng

#### 3.1.1. Quản lý Trường học
- Thêm, sửa, xóa thông tin trường
- Cấu hình thông tin cơ bản
- Quản lý nhiều trường trong hệ thống

#### 3.1.2. Quản lý Lớp học
- Tạo và quản lý lớp học
- Phân công giáo viên chủ nhiệm
- Quản lý sĩ số lớp

#### 3.1.3. Quản lý Học sinh
- Thêm học sinh mới
- Cập nhật thông tin học sinh
- Gán học sinh vào lớp
- Liên kết với phụ huynh
- Theo dõi trạng thái học sinh

#### 3.1.4. Quản lý Khoản thu
- Tạo các loại phí (học phí, tiền ăn, bán trú...)
- Cấu hình mức phí theo trường
- Tự động tạo khoản thu hàng tháng
- Quản lý hạn thanh toán
- Theo dõi trạng thái thanh toán

#### 3.1.5. Xử lý Thanh toán
- Phụ huynh xem khoản phí cần đóng
- Tạo phiếu thanh toán
- Hỗ trợ nhiều phương thức (chuyển khoản, tiền mặt, QR code)
- Nhân viên xác nhận thanh toán
- Cập nhật trạng thái công nợ
- In biên lai thanh toán

#### 3.1.6. Điểm danh
- Giáo viên điểm danh hàng ngày
- Ghi chú trạng thái (Có mặt/Vắng/Muộn/Ốm/Có phép)
- Phụ huynh xem lịch sử điểm danh
- Thống kê tỷ lệ đi học

#### 3.1.7. Quản lý Khiếu nại
- Phụ huynh gửi khiếu nại/phản hồi
- Phân loại khiếu nại (Khiếu nại/Góp ý/Phản hồi)
- Đánh giá mức độ ưu tiên
- Nhân viên xử lý và trả lời
- Theo dõi trạng thái xử lý

#### 3.1.8. Hệ thống Thông báo
- Thông báo nhắc nợ tự động
- Thông báo xác nhận thanh toán
- Thông báo từ nhà trường
- Cấu hình nhận thông báo (Email/SMS)

#### 3.1.9. Báo cáo & Thống kê
- Báo cáo doanh thu theo tháng/năm
- Báo cáo công nợ theo lớp/học sinh
- Thống kê tỷ lệ thu phí
- Thống kê điểm danh
- Xuất báo cáo Excel/PDF

#### 3.1.10. Phân quyền người dùng
- Admin hệ thống: Quản lý toàn bộ
- Admin trường: Quản lý một trường
- Nhân viên: Xử lý nghiệp vụ
- Phụ huynh: Xem thông tin và thanh toán

### 3.2. Yêu cầu phi chức năng

#### 3.2.1. Hiệu năng
- Thời gian phản hồi < 2 giây
- Hỗ trợ 1000+ người dùng đồng thời
- Database tối ưu với indexing

#### 3.2.2. Bảo mật
- Mã hóa mật khẩu bcrypt
- HTTPS cho tất cả kết nối
- SQL Injection prevention
- XSS & CSRF protection
- Role-based access control

#### 3.2.3. Khả năng mở rộng
- Kiến trúc modular
- API-based architecture
- Dễ dàng thêm tính năng mới
- Hỗ trợ nhiều trường học

#### 3.2.4. Giao diện người dùng
- Responsive design (Desktop, Tablet, Mobile)
- Thân thiện, dễ sử dụng
- Hỗ trợ tiếng Việt
- Accessibility compliant

#### 3.2.5. Độ tin cậy
- Uptime 99.9%
- Backup dữ liệu tự động
- Error handling & logging
- Transaction management

---

## 4. THIẾT KẾ HỆ THỐNG

### 4.1. Kiến trúc tổng thể

```
┌─────────────────────────────────────────┐
│         FRONTEND (React + Vite)         │
│  - User Interface                       │
│  - State Management (Context API)       │
│  - Routing (React Router)               │
└─────────────────┬───────────────────────┘
                  │ HTTP/HTTPS
                  │ RESTful API
┌─────────────────▼───────────────────────┐
│         BACKEND (PHP MVC)               │
│  - Controllers (Business Logic)         │
│  - Models (Data Access)                 │
│  - Middlewares (Auth, Validation)       │
│  - Services (External APIs)             │
└─────────────────┬───────────────────────┘
                  │ PDO
                  │
┌─────────────────▼───────────────────────┐
│         DATABASE (MySQL 8.0)            │
│  - 12 Tables                            │
│  - Relationships & Constraints          │
│  - Indexes for Performance              │
└─────────────────────────────────────────┘
```

### 4.2. Công nghệ sử dụng

#### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **State Management**: Context API
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: CSS3 + Custom Components

#### Backend
- **Language**: PHP 8.0+
- **Architecture**: Custom MVC
- **Database**: MySQL 8.0
- **Authentication**: JWT / Session
- **API**: RESTful
- **Security**: bcrypt, PDO Prepared Statements

#### Database
- **DBMS**: MySQL 8.0
- **Charset**: utf8mb4
- **Engine**: InnoDB
- **12 Tables**: schools, classes, users, students, fee_types, student_fees, payments, attendance, complaints, notifications, notification_settings, system_settings

#### Development Tools
- **Version Control**: Git
- **Code Editor**: VS Code
- **Server**: XAMPP / LAMP
- **API Testing**: Postman

### 4.3. Cơ sở dữ liệu

#### Các bảng chính:

**1. schools** - Thông tin trường học
**2. classes** - Lớp học
**3. users** - Người dùng (4 roles)
**4. students** - Học sinh
**5. fee_types** - Loại phí
**6. student_fees** - Khoản phí học sinh
**7. payments** - Thanh toán
**8. attendance** - Điểm danh
**9. complaints** - Khiếu nại
**10. notifications** - Thông báo
**11. notification_settings** - Cấu hình thông báo
**12. system_settings** - Cấu hình hệ thống

#### Quan hệ chính:
- School (1) → (N) Class
- School (1) → (N) User
- Class (1) → (N) Student
- User (Parent) (1) → (N) Student
- Student (1) → (N) StudentFee
- StudentFee (1) → (N) Payment
- Student (1) → (N) Attendance

### 4.4. API Endpoints

#### Authentication
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/logout` - Đăng xuất
- `POST /api/auth/refresh` - Refresh token

#### Schools
- `GET /api/schools` - Danh sách trường
- `POST /api/schools` - Tạo trường
- `PUT /api/schools/:id` - Cập nhật trường
- `DELETE /api/schools/:id` - Xóa trường

#### Students
- `GET /api/students` - Danh sách học sinh
- `POST /api/students` - Thêm học sinh
- `PUT /api/students/:id` - Cập nhật học sinh
- `DELETE /api/students/:id` - Xóa học sinh

#### Fees
- `GET /api/fees` - Danh sách khoản phí
- `POST /api/fees` - Tạo khoản phí
- `GET /api/fees/student/:id` - Phí của học sinh

#### Payments
- `GET /api/payments` - Danh sách thanh toán
- `POST /api/payments` - Tạo thanh toán
- `PUT /api/payments/:id/confirm` - Xác nhận thanh toán

#### Parent
- `GET /api/parent/children` - Danh sách con
- `GET /api/parent/fees` - Khoản phí
- `GET /api/parent/payments` - Lịch sử thanh toán
- `GET /api/parent/attendance` - Điểm danh

---

## 5. KẾ HOẠCH THỰC HIỆN

### 5.1. Lộ trình phát triển

#### Phase 1: Chuẩn bị (Tháng 1)
- ✅ Nghiên cứu yêu cầu
- ✅ Thiết kế database
- ✅ Thiết kế giao diện
- ✅ Setup môi trường phát triển

#### Phase 2: Backend Development (Tháng 2-3)
- ✅ Xây dựng Models
- ✅ Xây dựng Controllers
- ✅ Xây dựng API endpoints
- ⏳ Authentication & Authorization
- ⏳ Testing API

#### Phase 3: Frontend Development (Tháng 3-4)
- ✅ Setup React project
- ✅ Xây dựng components
- ✅ Xây dựng views cơ bản
- ⏳ Tích hợp API
- ⏳ State management
- ⏳ Form validation

#### Phase 4: Integration & Testing (Tháng 5)
- ⏳ Tích hợp Frontend-Backend
- ⏳ Unit testing
- ⏳ Integration testing
- ⏳ User acceptance testing
- ⏳ Bug fixing

#### Phase 5: Deployment & Documentation (Tháng 6)
- ⏳ Deploy lên server
- ⏳ Viết tài liệu hướng dẫn
- ⏳ Training người dùng
- ⏳ Bảo trì và hỗ trợ

### 5.2. Phân công công việc

#### Backend Developer
- Thiết kế database
- Xây dựng API
- Xử lý logic nghiệp vụ
- Bảo mật hệ thống

#### Frontend Developer
- Thiết kế giao diện
- Xây dựng components
- Tích hợp API
- Responsive design

#### Tester
- Viết test cases
- Thực hiện testing
- Báo cáo bugs
- Verify fixes

---

## 6. KẾT QUẢ DỰ KIẾN

### 6.1. Sản phẩm

**Hệ thống web hoàn chỉnh** bao gồm:
- Frontend: React SPA
- Backend: PHP RESTful API
- Database: MySQL với dữ liệu demo
- Documentation: Tài liệu đầy đủ

### 6.2. Tính năng chính

✅ Quản lý trường, lớp, học sinh  
✅ Quản lý khoản thu và thanh toán  
✅ Điểm danh học sinh  
✅ Quản lý khiếu nại  
✅ Hệ thống thông báo  
✅ Báo cáo thống kê  
✅ Phân quyền 4 cấp  

### 6.3. Lợi ích mang lại

#### Cho Nhà trường:
- Tiết kiệm thời gian quản lý (70%)
- Giảm sai sót trong thu chi
- Tăng tính minh bạch
- Dễ dàng thống kê, báo cáo
- Cải thiện hình ảnh chuyên nghiệp

#### Cho Phụ huynh:
- Theo dõi học phí mọi lúc, mọi nơi
- Thanh toán tiện lợi
- Nhận thông báo kịp thời
- Xem điểm danh của con
- Gửi phản hồi dễ dàng

#### Cho Nhân viên:
- Giảm khối lượng công việc thủ công
- Xử lý thanh toán nhanh chóng
- Dễ dàng đối chiếu công nợ
- Tự động hóa thông báo

---

## 7. ĐÁNH GIÁ VÀ KIỂM THỬ

### 7.1. Phương pháp kiểm thử

#### Unit Testing
- Test từng function/method
- Coverage > 80%

#### Integration Testing
- Test API endpoints
- Test database operations
- Test authentication flow

#### User Acceptance Testing (UAT)
- Test với người dùng thực
- Thu thập feedback
- Điều chỉnh theo yêu cầu

### 7.2. Tiêu chí đánh giá

#### Chức năng
- ✅ Đầy đủ tính năng theo yêu cầu
- ✅ Hoạt động chính xác
- ✅ Xử lý lỗi tốt

#### Hiệu năng
- ✅ Thời gian phản hồi < 2s
- ✅ Hỗ trợ nhiều người dùng đồng thời
- ✅ Database tối ưu

#### Bảo mật
- ✅ Mã hóa mật khẩu
- ✅ Phân quyền chặt chẽ
- ✅ Bảo vệ khỏi SQL Injection, XSS

#### Giao diện
- ✅ Thân thiện, dễ sử dụng
- ✅ Responsive trên mọi thiết bị
- ✅ Hỗ trợ tiếng Việt

---

## 8. KHÓ KHĂN VÀ GIẢI PHÁP

### 8.1. Khó khăn dự kiến

#### Kỹ thuật
- **Vấn đề**: Tích hợp thanh toán online phức tạp
- **Giải pháp**: Bắt đầu với thanh toán cơ bản, tích hợp cổng thanh toán ở phase sau

#### Nghiệp vụ
- **Vấn đề**: Quy trình thu phí khác nhau giữa các trường
- **Giải pháp**: Thiết kế hệ thống linh hoạt, cho phép cấu hình

#### Người dùng
- **Vấn đề**: Phụ huynh chưa quen sử dụng công nghệ
- **Giải pháp**: Giao diện đơn giản, có hướng dẫn chi tiết

### 8.2. Rủi ro và quản lý rủi ro

| Rủi ro | Mức độ | Giải pháp |
|--------|--------|-----------|
| Thay đổi yêu cầu | Cao | Agile development, sprint ngắn |
| Bảo mật dữ liệu | Cao | Áp dụng best practices, code review |
| Hiệu năng kém | Trung bình | Tối ưu database, caching |
| Lỗi phần mềm | Trung bình | Testing kỹ lưỡng, QA process |
| Chậm tiến độ | Thấp | Quản lý dự án chặt chẽ |

---

## 9. TÍNH MỚI VÀ ĐÓNG GÓP

### 9.1. Tính mới của đề tài

- Tích hợp đầy đủ các chức năng quản lý mầm non
- Giao diện thân thiện, dễ sử dụng cho phụ huynh
- Hỗ trợ nhiều trường trong một hệ thống
- Tự động hóa quy trình thu phí và thông báo
- Minh bạch trong quản lý tài chính

### 9.2. Đóng góp của đề tài

#### Về mặt khoa học
- Áp dụng kiến trúc MVC hiện đại
- Thiết kế RESTful API chuẩn
- Áp dụng best practices trong bảo mật

#### Về mặt thực tiễn
- Giải quyết bài toán thực tế của trường mầm non
- Tiết kiệm thời gian và chi phí quản lý
- Tăng tính minh bạch và trách nhiệm giải trình
- Cải thiện trải nghiệm phụ huynh

#### Về mặt kinh tế
- Giảm chi phí nhân sự
- Tăng hiệu quả thu phí
- Giảm sai sót và thất thoát
- Có thể thương mại hóa sản phẩm

---

## 10. KẾT LUẬN

### 10.1. Tổng kết

Đề tài "Hệ thống Quản lý Thu phí Mầm non" là một giải pháp toàn diện giúp số hóa quy trình quản lý thu phí tại các trường mầm non. Hệ thống không chỉ giải quyết các vấn đề hiện tại mà còn mang lại nhiều lợi ích thiết thực cho cả nhà trường và phụ huynh.

### 10.2. Ý nghĩa

**Ý nghĩa khoa học**:
- Áp dụng công nghệ web hiện đại
- Thiết kế hệ thống theo chuẩn quốc tế
- Đóng góp vào xu hướng chuyển đổi số giáo dục

**Ý nghĩa thực tiễn**:
- Giải quyết bài toán cụ thể của trường mầm non
- Có thể triển khai rộng rãi
- Dễ dàng bảo trì và nâng cấp

### 10.3. Hướng phát triển

#### Ngắn hạn (6-12 tháng)
- Tích hợp cổng thanh toán VNPay, Momo
- Gửi SMS/Email tự động
- Xuất báo cáo Excel/PDF
- Mobile app (React Native)

#### Trung hạn (1-2 năm)
- Mở rộng cho cấp tiểu học, THCS
- Quản lý thực đơn và dinh dưỡng
- Quản lý sức khỏe học sinh
- Chat trực tiếp giữa phụ huynh và giáo viên
- Thư viện ảnh hoạt động

#### Dài hạn (2-5 năm)
- AI phân tích dữ liệu học sinh
- Dự đoán xu hướng thu phí
- Tích hợp với hệ thống quốc gia
- Mở rộng ra thị trường quốc tế

---

## 11. TÀI LIỆU THAM KHẢO

### 11.1. Tài liệu kỹ thuật

1. **React Documentation** - https://react.dev
2. **PHP Manual** - https://www.php.net/manual
3. **MySQL Documentation** - https://dev.mysql.com/doc
4. **RESTful API Design** - Best Practices Guide
5. **Web Security** - OWASP Top 10

### 11.2. Nghiên cứu liên quan

1. Nguyễn Văn A (2024). "Ứng dụng công nghệ thông tin trong quản lý giáo dục"
2. Trần Thị B (2023). "Chuyển đổi số trong giáo dục mầm non Việt Nam"
3. Lê Văn C (2025). "Hệ thống quản lý học sinh thông minh"

### 11.3. Quy định pháp lý

1. Luật Giáo dục 2019
2. Thông tư 28/2020/TT-BGDĐT về thu chi trong giáo dục
3. Nghị định 85/2021/NĐ-CP về bảo vệ dữ liệu cá nhân

---

## 12. PHỤ LỤC

### 12.1. Giao diện hệ thống

(Xem thư mục `/frontend/src/views/` để xem các màn hình)

### 12.2. Database Schema

(Xem file `database/full_setup.sql`)

### 12.3. API Documentation

(Xem file `API_DOCUMENTATION.md` - sẽ tạo)

### 12.4. Demo Accounts

| Vai trò | Email | Mật khẩu | Mô tả |
|---------|-------|----------|-------|
| Admin Hệ thống | admin@system.vn | 123456 | Quản lý toàn hệ thống |
| Admin Trường | admin@abc.edu.vn | 123456 | Quản lý trường ABC |
| Nhân viên | finance@abc.edu.vn | 123456 | Nhân viên tài chính |
| Phụ huynh | nguyenminhduc@email.com | 123456 | Phụ huynh có 2 con |

### 12.5. Thống kê dự án

**Số lượng**:
- 12 bảng database
- 16 use cases
- 10+ API endpoints
- 15+ React views
- 4 user roles

**Công nghệ**:
- Frontend: React 18 + Vite
- Backend: PHP 8.0 + Custom MVC
- Database: MySQL 8.0
- Architecture: RESTful API

---

## 📞 THÔNG TIN LIÊN HỆ

**Tên dự án**: Hệ thống Quản lý Thu phí Mầm non  
**Phiên bản**: 1.0  
**Ngày**: 19/04/2026  
**Trạng thái**: Đang phát triển (70% hoàn thành)

**Tài liệu liên quan**:
- `SYSTEM_SPECIFICATION.md` - Đặc tả hệ thống chi tiết
- `DATABASE_SETUP.md` - Hướng dẫn cài đặt database
- `ghichu.md` - Ghi chú phát triển

---

**CHỮ KÝ XÁC NHẬN**

_Người thực hiện_: ___________________  
_Ngày_: ___________________

_Giảng viên hướng dẫn_: ___________________  
_Ngày_: ___________________

---

**KẾT THÚC ĐẶC TẢ ĐỀ TÀI**
