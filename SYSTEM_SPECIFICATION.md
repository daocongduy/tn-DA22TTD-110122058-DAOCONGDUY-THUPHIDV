# ĐẶC TẢ HỆ THỐNG QUẢN LÝ THU PHÍ MẦM NON

## 📋 THÔNG TIN DỰ ÁN

**Tên dự án**: Hệ thống Quản lý Thu phí Mầm non  
**Phiên bản**: 1.0  
**Ngày tạo**: 19/04/2026  
**Công nghệ**: React + PHP + MySQL

---

## 👥 CÁC ACTOR (NGƯỜI DÙNG)

### 1. Admin Hệ thống (admin_system)
- Quản lý toàn bộ hệ thống
- Quản lý nhiều trường học
- Cấu hình hệ thống toàn cục
- Xem báo cáo tổng hợp

### 2. Admin Trường (admin_school)
- Quản lý một trường cụ thể
- Quản lý nhân viên, giáo viên
- Quản lý lớp học và học sinh
- Cấu hình khoản thu
- Xem báo cáo trường

### 3. Nhân viên (staff)
- Xử lý thanh toán
- Điểm danh học sinh
- Xử lý khiếu nại
- Gửi thông báo

### 4. Phụ huynh (parent)
- Xem thông tin con
- Xem khoản phí và công nợ
- Thanh toán trực tuyến
- Gửi khiếu nại/phản hồi
- Xem điểm danh
- Nhận thông báo

---

## 📊 USE CASE DIAGRAM

```mermaid
graph TB
    subgraph "Hệ thống Thu phí Mầm non"
        AdminSystem[Admin Hệ thống]
        AdminSchool[Admin Trường]
        Staff[Nhân viên]
        Parent[Phụ huynh]
        
        AdminSystem --> UC1[UC1: Quản lý Trường học]
        AdminSystem --> UC9[UC9: Báo cáo Tổng hợp]
        
        AdminSchool --> UC2[UC2: Quản lý Lớp học]
        AdminSchool --> UC3[UC3: Quản lý Học sinh]
        AdminSchool --> UC4[UC4: Quản lý Khoản thu]
        AdminSchool --> UC10[UC10: Quản lý Nhân viên]
        
        Staff --> UC5[UC5: Xử lý Thanh toán]
        Staff --> UC6[UC6: Điểm danh]
        Staff --> UC7[UC7: Xử lý Khiếu nại]
        Staff --> UC8[UC8: Gửi Thông báo]
        
        Parent --> UC11[UC11: Xem thông tin Con]
        Parent --> UC12[UC12: Xem Khoản phí]
        Parent --> UC13[UC13: Thanh toán]
        Parent --> UC14[UC14: Gửi Khiếu nại]
        Parent --> UC15[UC15: Xem Điểm danh]
        Parent --> UC16[UC16: Nhận Thông báo]
    end
```

---

## 📝 CHI TIẾT USE CASE

### UC1: Quản lý Trường học
**Actor**: Admin Hệ thống  
**Mô tả**: Quản lý thông tin các trường mầm non trong hệ thống

**Luồng chính**:
1. Admin đăng nhập hệ thống
2. Chọn menu "Quản lý Trường"
3. Xem danh sách trường
4. Thực hiện: Thêm/Sửa/Xóa/Kích hoạt trường
5. Hệ thống lưu và hiển thị kết quả

**Dữ liệu**:
- Tên trường, mã trường
- Địa chỉ, số điện thoại, email
- Tên hiệu trưởng
- Trạng thái hoạt động

---

### UC2: Quản lý Lớp học
**Actor**: Admin Trường  
**Mô tả**: Quản lý các lớp học trong trường

**Luồng chính**:
1. Admin trường đăng nhập
2. Chọn menu "Quản lý Lớp"
3. Xem danh sách lớp
4. Thực hiện: Thêm/Sửa/Xóa lớp
5. Phân công giáo viên chủ nhiệm
6. Hệ thống cập nhật

**Dữ liệu**:
- Tên lớp, mã lớp
- Khối (Mầm/Chồi/Lá)
- Giáo viên chủ nhiệm
- Sĩ số tối đa

---

### UC3: Quản lý Học sinh
**Actor**: Admin Trường, Nhân viên  
**Mô tả**: Quản lý thông tin học sinh

**Luồng chính**:
1. Đăng nhập hệ thống
2. Chọn menu "Quản lý Học sinh"
3. Xem danh sách học sinh
4. Thực hiện: Thêm/Sửa/Xóa học sinh
5. Gán học sinh vào lớp
6. Liên kết với phụ huynh
7. Hệ thống lưu thông tin

**Dữ liệu**:
- Họ tên, ngày sinh, giới tính
- Mã học sinh
- Lớp học
- Thông tin phụ huynh
- Trạng thái (Đang học/Nghỉ/Tốt nghiệp)

---

### UC4: Quản lý Khoản thu
**Actor**: Admin Trường  
**Mô tả**: Cấu hình các loại phí và tạo khoản thu cho học sinh

**Luồng chính**:
1. Admin trường đăng nhập
2. Chọn "Quản lý Khoản thu"
3. Tạo/Sửa loại phí (học phí, tiền ăn, bán trú...)
4. Cấu hình mức phí và ngày đến hạn
5. Tạo khoản thu hàng tháng cho học sinh
6. Hệ thống tự động tính toán

**Dữ liệu**:
- Loại phí
- Mức phí
- Tháng/Năm áp dụng
- Ngày đến hạn
- Trạng thái (Chưa đóng/Đã đóng/Quá hạn)

---

### UC5: Xử lý Thanh toán
**Actor**: Nhân viên, Admin Trường  
**Mô tả**: Xác nhận thanh toán từ phụ huynh

**Luồng chính**:
1. Nhân viên đăng nhập
2. Xem danh sách thanh toán chờ xác nhận
3. Kiểm tra thông tin thanh toán
4. Xác nhận hoặc từ chối thanh toán
5. Hệ thống cập nhật trạng thái khoản phí
6. Gửi thông báo cho phụ huynh

**Dữ liệu**:
- Mã giao dịch
- Số tiền
- Phương thức thanh toán
- Ngày thanh toán
- Trạng thái xác nhận

---

### UC6: Điểm danh
**Actor**: Nhân viên, Giáo viên  
**Mô tả**: Điểm danh học sinh hàng ngày

**Luồng chính**:
1. Giáo viên đăng nhập
2. Chọn lớp và ngày điểm danh
3. Xem danh sách học sinh
4. Đánh dấu trạng thái (Có mặt/Vắng/Muộn/Ốm/Có phép)
5. Ghi chú nếu cần
6. Lưu điểm danh

**Dữ liệu**:
- Học sinh
- Ngày điểm danh
- Trạng thái
- Ghi chú

---

### UC7: Xử lý Khiếu nại
**Actor**: Nhân viên, Admin Trường  
**Mô tả**: Tiếp nhận và xử lý khiếu nại từ phụ huynh

**Luồng chính**:
1. Nhân viên xem danh sách khiếu nại
2. Chọn khiếu nại cần xử lý
3. Đọc nội dung khiếu nại
4. Phân loại và đánh giá mức độ ưu tiên
5. Trả lời và cập nhật trạng thái
6. Đánh dấu đã giải quyết

**Dữ liệu**:
- Tiêu đề, nội dung khiếu nại
- Loại (Khiếu nại/Phản hồi/Góp ý)
- Mức độ ưu tiên
- Trạng thái (Chờ/Đang xử lý/Đã giải quyết)
- Phản hồi

---

### UC8: Gửi Thông báo
**Actor**: Nhân viên, Admin Trường  
**Mô tả**: Gửi thông báo cho phụ huynh

**Luồng chính**:
1. Nhân viên chọn "Gửi thông báo"
2. Chọn đối tượng nhận (Tất cả/Theo lớp/Cá nhân)
3. Nhập tiêu đề và nội dung
4. Chọn loại thông báo
5. Gửi thông báo
6. Hệ thống gửi đến phụ huynh

**Dữ liệu**:
- Người nhận
- Tiêu đề, nội dung
- Loại thông báo
- Thời gian gửi

---

### UC11: Xem thông tin Con
**Actor**: Phụ huynh  
**Mô tả**: Phụ huynh xem thông tin các con

**Luồng chính**:
1. Phụ huynh đăng nhập
2. Xem danh sách con
3. Chọn con để xem chi tiết
4. Xem thông tin: lớp, giáo viên, trạng thái

---

### UC12: Xem Khoản phí
**Actor**: Phụ huynh  
**Mô tả**: Xem các khoản phí phải đóng

**Luồng chính**:
1. Phụ huynh đăng nhập
2. Chọn con
3. Xem danh sách khoản phí theo tháng
4. Xem chi tiết từng khoản
5. Xem tổng công nợ

**Dữ liệu**:
- Loại phí
- Số tiền
- Tháng/Năm
- Hạn đóng
- Trạng thái

---

### UC13: Thanh toán
**Actor**: Phụ huynh  
**Mô tả**: Thực hiện thanh toán học phí

**Luồng chính**:
1. Phụ huynh chọn khoản phí cần đóng
2. Chọn phương thức thanh toán
3. Nhập thông tin thanh toán
4. Xác nhận thanh toán
5. Hệ thống tạo phiếu thanh toán
6. Chờ nhân viên xác nhận

**Dữ liệu**:
- Khoản phí
- Số tiền
- Phương thức (Chuyển khoản/Tiền mặt/QR Code)
- Mã tham chiếu
- Ghi chú

---

### UC14: Gửi Khiếu nại
**Actor**: Phụ huynh  
**Mô tả**: Gửi khiếu nại/phản hồi đến trường

**Luồng chính**:
1. Phụ huynh chọn "Gửi khiếu nại"
2. Chọn con liên quan
3. Chọn loại (Khiếu nại/Phản hồi/Góp ý)
4. Nhập tiêu đề và nội dung
5. Gửi khiếu nại
6. Theo dõi trạng thái xử lý

**Dữ liệu**:
- Học sinh liên quan
- Loại khiếu nại
- Tiêu đề, nội dung
- Trạng thái
- Phản hồi từ trường

---

### UC15: Xem Điểm danh
**Actor**: Phụ huynh  
**Mô tả**: Xem lịch sử điểm danh của con

**Luồng chính**:
1. Phụ huynh chọn con
2. Chọn "Xem điểm danh"
3. Chọn khoảng thời gian
4. Xem lịch sử điểm danh
5. Xem thống kê vắng mặt

**Dữ liệu**:
- Ngày điểm danh
- Trạng thái
- Ghi chú
- Thống kê tháng

---

### UC16: Nhận Thông báo
**Actor**: Phụ huynh  
**Mô tả**: Nhận và xem thông báo từ trường

**Luồng chính**:
1. Hệ thống gửi thông báo
2. Phụ huynh nhận thông báo
3. Xem danh sách thông báo
4. Đọc chi tiết thông báo
5. Đánh dấu đã đọc

**Dữ liệu**:
- Tiêu đề, nội dung
- Loại thông báo
- Thời gian
- Trạng thái đọc

---

## 🏗️ SƠ ĐỒ LỚP (CLASS DIAGRAM)

### Sơ đồ tổng quan

```mermaid
classDiagram
    class School {
        +int id
        +string name
        +string code
        +string address
        +string phone
        +string email
        +string principal_name
        +boolean active
        +getClasses()
        +getStudents()
        +getFeeTypes()
        +getStats()
    }
    
    class Class {
        +int id
        +int school_id
        +string name
        +string code
        +string level
        +int teacher_id
        +int capacity
        +boolean active
        +getStudents()
        +getTeacher()
        +getAttendanceRate()
    }
    
    class User {
        +int id
        +int school_id
        +string username
        +string password
        +string email
        +string full_name
        +string phone
        +string role
        +string status
        +authenticate()
        +getChildren()
        +getPermissions()
        +hasRole()
    }
    
    class Student {
        +int id
        +int school_id
        +int class_id
        +int parent_id
        +string full_name
        +date date_of_birth
        +string gender
        +string code
        +string status
        +getFees()
        +getPayments()
        +getAttendance()
        +getTotalDebt()
        +getMonthlyFees()
    }
    
    class FeeType {
        +int id
        +int school_id
        +string name
        +string description
        +decimal amount
        +int due_day
        +boolean active
        +calculateAmount()
        +isActive()
    }
    
    class StudentFee {
        +int id
        +int student_id
        +int fee_type_id
        +int month
        +int year
        +decimal amount
        +date due_date
        +string status
        +isPaid()
        +isOverdue()
        +getRemainingAmount()
        +updateStatus()
    }
    
    class Payment {
        +int id
        +string transaction_id
        +int student_fee_id
        +int parent_id
        +decimal amount
        +string payment_method
        +datetime payment_date
        +string status
        +int confirmed_by
        +confirm()
        +reject()
        +refund()
        +generateReceipt()
    }
    
    class Attendance {
        +int id
        +int student_id
        +date attendance_date
        +string status
        +string notes
        +int recorded_by
        +record()
        +getMonthlyStats()
        +getAbsentDays()
    }
    
    class Complaint {
        +int id
        +int student_id
        +int parent_id
        +string complaint_type
        +string title
        +string message
        +string status
        +string priority
        +int assigned_to
        +assign()
        +resolve()
        +reply()
        +updateStatus()
    }
    
    class Notification {
        +int id
        +int recipient_id
        +int sender_id
        +string title
        +string message
        +string notification_type
        +boolean is_read
        +send()
        +markAsRead()
        +sendBulk()
    }
    
    class NotificationSettings {
        +int id
        +int user_id
        +boolean payment_reminder
        +boolean payment_confirmed
        +boolean school_announcement
        +string notification_method
        +update()
        +getPreferences()
    }
    
    class SystemSettings {
        +int id
        +int school_id
        +string setting_key
        +string setting_value
        +get()
        +set()
        +getBySchool()
    }
    
    %% Relationships
    School "1" --> "*" Class : has
    School "1" --> "*" User : has
    School "1" --> "*" FeeType : defines
    School "1" --> "*" Student : enrolls
    
    Class "1" --> "*" Student : contains
    Class "*" --> "1" User : taught by
    
    User "1" --> "*" Student : parent of
    User "1" --> "*" Payment : makes
    User "1" --> "*" Complaint : submits
    User "1" --> "*" Notification : receives
    User "1" --> "1" NotificationSettings : has
    
    Student "1" --> "*" StudentFee : has
    Student "1" --> "*" Attendance : has
    Student "1" --> "*" Complaint : related to
    
    FeeType "1" --> "*" StudentFee : generates
    
    StudentFee "1" --> "*" Payment : paid by
    
    Payment "*" --> "1" User : confirmed by
```

---

## 📐 CHI TIẾT CÁC LỚP

### 1. School (Trường học)
**Thuộc tính**:
- `id`: Mã trường (Primary Key)
- `name`: Tên trường
- `code`: Mã định danh trường
- `address`: Địa chỉ
- `phone`: Số điện thoại
- `email`: Email
- `principal_name`: Tên hiệu trưởng
- `active`: Trạng thái hoạt động

**Phương thức**:
- `getClasses()`: Lấy danh sách lớp
- `getStudents()`: Lấy danh sách học sinh
- `getFeeTypes()`: Lấy các loại phí
- `getStats()`: Thống kê trường

---

### 2. Class (Lớp học)
**Thuộc tính**:
- `id`: Mã lớp
- `school_id`: Mã trường (Foreign Key)
- `name`: Tên lớp
- `code`: Mã lớp
- `level`: Khối (Mầm/Chồi/Lá)
- `teacher_id`: Giáo viên chủ nhiệm
- `capacity`: Sĩ số tối đa

**Phương thức**:
- `getStudents()`: Lấy danh sách học sinh
- `getTeacher()`: Lấy thông tin giáo viên
- `getAttendanceRate()`: Tỷ lệ điểm danh

---

### 3. User (Người dùng)
**Thuộc tính**:
- `id`: Mã người dùng
- `school_id`: Mã trường
- `username`: Tên đăng nhập
- `password`: Mật khẩu (hash)
- `email`: Email
- `full_name`: Họ tên
- `phone`: Số điện thoại
- `role`: Vai trò (admin_system/admin_school/staff/parent)
- `status`: Trạng thái (active/inactive/suspended)

**Phương thức**:
- `authenticate()`: Xác thực đăng nhập
- `getChildren()`: Lấy danh sách con (với parent)
- `getPermissions()`: Lấy quyền hạn
- `hasRole()`: Kiểm tra vai trò

---

### 4. Student (Học sinh)
**Thuộc tính**:
- `id`: Mã học sinh
- `school_id`: Mã trường
- `class_id`: Mã lớp
- `parent_id`: Mã phụ huynh
- `full_name`: Họ tên
- `date_of_birth`: Ngày sinh
- `gender`: Giới tính
- `code`: Mã học sinh
- `status`: Trạng thái

**Phương thức**:
- `getFees()`: Lấy danh sách khoản phí
- `getPayments()`: Lấy lịch sử thanh toán
- `getAttendance()`: Lấy điểm danh
- `getTotalDebt()`: Tính tổng công nợ
- `getMonthlyFees()`: Lấy phí theo tháng

---

### 5. FeeType (Loại phí)
**Thuộc tính**:
- `id`: Mã loại phí
- `school_id`: Mã trường
- `name`: Tên loại phí
- `description`: Mô tả
- `amount`: Mức phí
- `due_day`: Ngày đến hạn
- `active`: Trạng thái

**Phương thức**:
- `calculateAmount()`: Tính số tiền
- `isActive()`: Kiểm tra còn hiệu lực

---

### 6. StudentFee (Khoản phí học sinh)
**Thuộc tính**:
- `id`: Mã khoản phí
- `student_id`: Mã học sinh
- `fee_type_id`: Mã loại phí
- `month`: Tháng
- `year`: Năm
- `amount`: Số tiền
- `due_date`: Hạn đóng
- `status`: Trạng thái (pending/partial/paid/overdue)

**Phương thức**:
- `isPaid()`: Kiểm tra đã đóng
- `isOverdue()`: Kiểm tra quá hạn
- `getRemainingAmount()`: Số tiền còn nợ
- `updateStatus()`: Cập nhật trạng thái

---

### 7. Payment (Thanh toán)
**Thuộc tính**:
- `id`: Mã thanh toán
- `transaction_id`: Mã giao dịch
- `student_fee_id`: Mã khoản phí
- `parent_id`: Mã phụ huynh
- `amount`: Số tiền
- `payment_method`: Phương thức (bank_transfer/cash/qr_code)
- `payment_date`: Ngày thanh toán
- `status`: Trạng thái (pending/confirmed/rejected)
- `confirmed_by`: Người xác nhận

**Phương thức**:
- `confirm()`: Xác nhận thanh toán
- `reject()`: Từ chối thanh toán
- `refund()`: Hoàn tiền
- `generateReceipt()`: Tạo biên lai

---

### 8. Attendance (Điểm danh)
**Thuộc tính**:
- `id`: Mã điểm danh
- `student_id`: Mã học sinh
- `attendance_date`: Ngày điểm danh
- `status`: Trạng thái (present/absent/late/sick/excused)
- `notes`: Ghi chú
- `recorded_by`: Người điểm danh

**Phương thức**:
- `record()`: Ghi điểm danh
- `getMonthlyStats()`: Thống kê tháng
- `getAbsentDays()`: Số ngày vắng

---

### 9. Complaint (Khiếu nại)
**Thuộc tính**:
- `id`: Mã khiếu nại
- `student_id`: Mã học sinh
- `parent_id`: Mã phụ huynh
- `complaint_type`: Loại (complaint/feedback/suggestion)
- `title`: Tiêu đề
- `message`: Nội dung
- `status`: Trạng thái (pending/processing/resolved)
- `priority`: Mức độ (low/normal/high/critical)
- `assigned_to`: Người xử lý

**Phương thức**:
- `assign()`: Phân công xử lý
- `resolve()`: Giải quyết
- `reply()`: Trả lời
- `updateStatus()`: Cập nhật trạng thái

---

### 10. Notification (Thông báo)
**Thuộc tính**:
- `id`: Mã thông báo
- `recipient_id`: Người nhận
- `sender_id`: Người gửi
- `title`: Tiêu đề
- `message`: Nội dung
- `notification_type`: Loại thông báo
- `is_read`: Đã đọc

**Phương thức**:
- `send()`: Gửi thông báo
- `markAsRead()`: Đánh dấu đã đọc
- `sendBulk()`: Gửi hàng loạt

---

## 🔗 QUAN HỆ GIỮA CÁC LỚP

### Quan hệ 1-N (One to Many)

1. **School → Class**: Một trường có nhiều lớp
2. **School → User**: Một trường có nhiều người dùng
3. **School → FeeType**: Một trường có nhiều loại phí
4. **School → Student**: Một trường có nhiều học sinh
5. **Class → Student**: Một lớp có nhiều học sinh
6. **User (Parent) → Student**: Một phụ huynh có nhiều con
7. **User (Parent) → Payment**: Một phụ huynh có nhiều thanh toán
8. **Student → StudentFee**: Một học sinh có nhiều khoản phí
9. **Student → Attendance**: Một học sinh có nhiều bản điểm danh
10. **FeeType → StudentFee**: Một loại phí tạo nhiều khoản phí
11. **StudentFee → Payment**: Một khoản phí có nhiều lần thanh toán

### Quan hệ N-1 (Many to One)

1. **Class → User (Teacher)**: Nhiều lớp có một giáo viên chủ nhiệm
2. **Payment → User (Staff)**: Nhiều thanh toán được xác nhận bởi một nhân viên

---

## 🎯 CÁC DESIGN PATTERN ÁP DỤNG

### 1. MVC Pattern
- **Model**: Các class entity (School, Student, Payment...)
- **View**: React components
- **Controller**: PHP controllers xử lý logic

### 2. Repository Pattern
- Tách biệt logic truy cập database
- Các Model class đóng vai trò Repository

### 3. Singleton Pattern
- Database connection
- Configuration settings

### 4. Factory Pattern
- Tạo các đối tượng notification
- Tạo payment methods

### 5. Observer Pattern
- Notification system
- Payment status updates

---

## 🔐 PHÂN QUYỀN HỆ THỐNG

### Admin Hệ thống (admin_system)
✅ Quản lý tất cả trường  
✅ Xem báo cáo tổng hợp  
✅ Cấu hình hệ thống  
✅ Quản lý admin trường  

### Admin Trường (admin_school)
✅ Quản lý trường của mình  
✅ Quản lý lớp, học sinh  
✅ Quản lý nhân viên  
✅ Cấu hình khoản thu  
✅ Xem báo cáo trường  
✅ Xử lý thanh toán  
✅ Xử lý khiếu nại  

### Nhân viên (staff)
✅ Xem danh sách học sinh  
✅ Xử lý thanh toán  
✅ Điểm danh  
✅ Xử lý khiếu nại  
✅ Gửi thông báo  
❌ Không thể sửa cấu hình trường  

### Phụ huynh (parent)
✅ Xem thông tin con  
✅ Xem khoản phí  
✅ Thanh toán  
✅ Xem điểm danh  
✅ Gửi khiếu nại  
✅ Nhận thông báo  
❌ Không thể truy cập quản trị  

---

## 📊 LUỒNG DỮ LIỆU CHÍNH

### Luồng Thanh toán

```
1. Admin tạo FeeType (Loại phí)
2. Hệ thống tạo StudentFee cho học sinh (Hàng tháng)
3. Phụ huynh xem StudentFee và tạo Payment
4. Nhân viên xác nhận Payment
5. Hệ thống cập nhật StudentFee.status = 'paid'
6. Gửi Notification cho phụ huynh
```

### Luồng Điểm danh
```
1. Giáo viên chọn Class
2. Hệ thống hiển thị danh sách Student
3. Giáo viên tạo Attendance cho từng Student
4. Hệ thống lưu Attendance
5. Phụ huynh có thể xem Attendance của con
```

### Luồng Khiếu nại
```
1. Phụ huynh tạo Complaint
2. Hệ thống gửi Notification cho Admin/Staff
3. Staff xem và xử lý Complaint
4. Staff cập nhật Complaint.status và reply
5. Hệ thống gửi Notification cho phụ huynh
```

---

## 🗄️ MAPPING DATABASE - CLASS

| Database Table | Class Name | Mô tả |
|---|---|---|
| schools | School | Trường học |
| classes | Class | Lớp học |
| users | User | Người dùng |
| students | Student | Học sinh |
| fee_types | FeeType | Loại phí |
| student_fees | StudentFee | Khoản phí học sinh |
| payments | Payment | Thanh toán |
| attendance | Attendance | Điểm danh |
| complaints | Complaint | Khiếu nại |
| notifications | Notification | Thông báo |
| notification_settings | NotificationSettings | Cấu hình thông báo |
| system_settings | SystemSettings | Cấu hình hệ thống |

---

## 📈 THỐNG KÊ VÀ BÁO CÁO

### Báo cáo cho Admin Trường
- Doanh thu theo tháng/năm
- Công nợ theo lớp
- Tỷ lệ thu phí
- Thống kê điểm danh
- Số lượng khiếu nại

### Báo cáo cho Phụ huynh
- Lịch sử thanh toán
- Công nợ hiện tại
- Điểm danh theo tháng
- Lịch sử khiếu nại

---

## 🚀 TÍNH NĂNG MỞ RỘNG

### Phase 2
- Tích hợp cổng thanh toán online (VNPay, Momo)
- Xuất báo cáo Excel/PDF
- Gửi SMS/Email tự động
- Chat trực tiếp giữa phụ huynh và giáo viên

### Phase 3
- Mobile App (React Native)
- Quản lý thực đơn
- Quản lý sức khỏe học sinh
- Thư viện ảnh hoạt động

---

## 📝 GHI CHÚ KỸ THUẬT

### Backend (PHP)
- Framework: Custom MVC
- Database: MySQL 8.0
- Authentication: JWT hoặc Session
- API: RESTful

### Frontend (React)
- Framework: React 18 + Vite
- State Management: Context API
- Routing: React Router
- UI: Custom CSS + Icons

### Security
- Password: bcrypt hash
- SQL Injection: PDO Prepared Statements
- XSS: Input sanitization
- CSRF: Token validation
- Role-based Access Control (RBAC)

---

## 📞 LIÊN HỆ & HỖ TRỢ

**Tài liệu tham khảo**:
- DATABASE_SETUP.md - Hướng dẫn cài đặt database
- ghichu.md - Ghi chú phát triển
- API Documentation - (Cần tạo)

**Demo Accounts**:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin hệ thống | admin@system.vn | 123456 |
| Admin trường | admin@abc.edu.vn | 123456 |
| Nhân viên | finance@abc.edu.vn | 123456 |
| Phụ huynh | nguyenminhduc@email.com | 123456 |

---

## ✅ CHECKLIST PHÁT TRIỂN

### Backend API
- [ ] Auth API (Login/Logout/Refresh)
- [ ] School Management API
- [ ] Class Management API
- [ ] Student Management API
- [ ] Fee Management API
- [ ] Payment Processing API
- [ ] Attendance API
- [ ] Complaint API
- [ ] Notification API
- [ ] Report API

### Frontend Views
- [x] LoginView
- [x] DashboardView
- [x] AdminSystemDashboard
- [x] AdminSchoolDashboard
- [x] StaffDashboard
- [x] ParentDashboard
- [x] SchoolsView
- [x] ClassesView
- [x] StudentsView (cần hoàn thiện CRUD)
- [x] FeesView (cần hoàn thiện)
- [x] PaymentsView (cần hoàn thiện)
- [x] DebtView
- [x] ReportsView
- [ ] AttendanceView
- [ ] ComplaintsView
- [ ] NotificationsView
- [ ] SettingsView

### Tính năng cần bổ sung
- [ ] Form tạo/sửa học sinh
- [ ] Form tạo/sửa lớp học
- [ ] Form tạo/edit khoản thu chi tiết
- [ ] Form thanh toán & cập nhật trạng thái
- [ ] Chi tiết công nợ học sinh cho phụ huynh
- [ ] Cấu hình mức phí cho mỗi trường
- [ ] Lịch sử thanh toán chi tiết
- [ ] Xuất biên lai PDF
- [ ] Gửi email/SMS thông báo

---

**Phiên bản**: 1.0  
**Ngày cập nhật**: 19/04/2026  
**Trạng thái**: Draft - Đang phát triển
