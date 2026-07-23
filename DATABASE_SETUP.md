# Database Setup Guide - Kindergarten Fee Management System

## Quick Start

### 1. Database Creation (via PHP Setup Script)

Visit this URL in your browser:
```
http://localhost/he-thong-thu-phi-mam-non/backend/setup.php
```

This will automatically:
- ✓ Create the `he_thong_thu_phi` database
- ✓ Create all required tables
- ✓ Load demo data

### 2. Alternative: Manual SQL Import

If you prefer using MySQL directly:

```bash
# Using MySQL command line
mysql -u root -p < database/schema/01_create_database.sql
mysql -u root -p he_thong_thu_phi < database/seeders/01_demo_data.sql
```

Or use phpMyAdmin:
1. Create new database: `he_thong_thu_phi`
2. Import `database/schema/01_create_database.sql`
3. Import `database/seeders/01_demo_data.sql`

---

## Database Configuration

File: `backend/src/config/Database.php`

Default settings for XAMPP:
- **Host**: localhost
- **User**: root
- **Password**: (empty)
- **Database**: he_thong_thu_phi
- **Charset**: utf8mb4

Update if you have different MySQL settings.

---

## Database Schema Overview

### Core Tables (12)

1. **schools** - Kindergarten schools
2. **classes** - Classes/grades
3. **users** - Parents, admin, staff (4 roles)
4. **students** - Children enrolled
5. **fee_types** - Types of fees
6. **student_fees** - Monthly fees for students
7. **payments** - Payment transactions
8. **attendance** - Daily attendance records
9. **complaints** - Parent complaints/feedback
10. **notifications** - System notifications
11. **notification_settings** - User notification preferences
12. **system_settings** - School settings

### Relationships
```
schools
├── classes
├── fee_types
├── student_fees
│   ├── payments
│   └── students
│       ├── users (parent)
│       └── attendance
├── users (staff/admin)
└── complaints
    └── users (parent + staff)
```

---

## Demo Data

### Demo Accounts (All passwords: `password123`)

**System Admin**
- Username: `admin_system`
- Role: admin_system

**School Admin (ABC School)**
- Username: `admin_abc`
- Password: password123
- Role: admin_school

**Finance Staff**
- Username: `staff_finance_1`
- Password: password123
- Role: staff

**Parent**
- Username: `parent_duc`
- Email: nguyenminhduc@email.com
- Password: password123
- Role: parent
- Children: Nguyễn Minh Khoa, Nguyễn Minh An

### Sample Data
- 2 Schools
- 5 Classes
- 4 Students
- 4 Fee Types
- 13 Student Fees
- 5 Payments
- 9 Attendance Records
- 3 Complaints
- 4 Notifications

---

## PHP Models Usage

### User Model
```php
require_once 'backend/src/models/User.php';
require_once 'backend/src/config/Database.php';

$user = new User($pdo);

// Get user by ID
$user_data = $user->getUserById(1);

// Authenticate
$user_data = $user->authenticate('parent_duc', 'password123');

// Get users by role
$admin_users = $user->getUsersByRole('admin_system');
```

### Student Model
```php
require_once 'backend/src/models/Student.php';

$student = new Student($pdo);

// Get students by parent
$students = $student->getStudentsByParent($parent_id);

// Get total debt
$debt = $student->getTotalDebt($student_id);
```

### Payment Model
```php
require_once 'backend/src/models/Payment.php';

$payment = new Payment($pdo);

// Get payments by parent
$payments = $payment->getPaymentsByParent($parent_id);

// Create payment
$payment->createPayment([
    'student_fee_id' => 1,
    'parent_id' => 8,
    'amount' => 1200000,
    'payment_method' => 'bank_transfer'
]);

// Confirm payment
$payment->confirmPayment($payment_id, $staff_id);
```

### Attendance Model
```php
require_once 'backend/src/models/Attendance.php';

$attendance = new Attendance($pdo);

// Get student attendance
$records = $attendance->getStudentAttendance($student_id);

// Record attendance
$attendance->recordAttendance([
    'student_id' => 1,
    'attendance_date' => '2026-04-04',
    'status' => 'present',
    'recorded_by' => 5
]);
```

### Complaint Model
```php
require_once 'backend/src/models/Attendance.php';

$complaint = new Complaint($pdo);

// Get complaints by parent
$complaints = $complaint->getComplaintsByParent($parent_id);

// Create complaint
$complaint->createComplaint([
    'student_id' => 1,
    'parent_id' => 8,
    'complaint_type' => 'complaint',
    'title' => 'Title',
    'message' => 'Complaint message'
]);
```

---

## API Endpoints to Build

Based on frontend requirements:

### Auth
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh token

### Parents
- `GET /api/parent/profile` - Get parent profile
- `GET /api/parent/children` - Get parent's children
- `GET /api/parent/fees` - Get all fees
- `GET /api/parent/payments` - Get payment history
- `GET /api/parent/complaints` - Get complaints
- `POST /api/parent/complaints` - Create complaint
- `GET /api/parent/attendance` - Get attendance
- `GET /api/parent/notifications` - Get notifications

### Admin/Staff
- `GET /api/students` - Get all students
- `GET /api/payments` - Get payments
- `POST /api/payments/:id/confirm` - Confirm payment
- `GET /api/fees` - Get fees
- `POST /api/fees` - Create fee
- `GET /api/schools` - Get schools
- `GET /api/dashboard/stats` - Dashboard statistics

---

## Next Steps

1. Import database schema
2. Build REST API endpoints
3. Create authentication middleware
4. Connect React frontend to API
5. Replace demo data with real data

---

## Troubleshooting

### Connection Error
Check `backend/src/config/Database.php` settings match your MySQL setup.

### Tables Already Exist
The schema includes `IF NOT EXISTS`, so you can re-run safely.

### Password Verification
Demo password is `password123` for all accounts. Update in production!

### Foreign Key Issues
Ensure you import tables in correct order: schools → users → students → fees → payments

