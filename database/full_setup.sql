-- ============================================================
-- FULL SETUP: Tạo database + bảng + dữ liệu demo
-- Đồng bộ với class_diagram.html — Đã sửa các điểm không khớp
-- Chạy trong phpMyAdmin > tab SQL > paste > Go
-- ============================================================

CREATE DATABASE IF NOT EXISTS `he_thong_thu_phi` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `he_thong_thu_phi`;
SET FOREIGN_KEY_CHECKS=0;

-- ==================== TABLES ====================

-- 1. Trường học (schools) ✅ Khớp
CREATE TABLE IF NOT EXISTS `schools` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL UNIQUE,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `address` TEXT,
  `phone` VARCHAR(20),
  `email` VARCHAR(255),
  `principal_name` VARCHAR(255),
  `description` TEXT,
  `active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Lớp học (classes) ⚠️ SỬA: thêm FK cho teacher_id
CREATE TABLE IF NOT EXISTS `classes` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `school_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `level` VARCHAR(50),
  `teacher_id` INT,
  `capacity` INT DEFAULT 30,
  `active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`teacher_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  UNIQUE KEY `school_class_code` (`school_id`, `code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Người dùng (users) ✅ Khớp
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `school_id` INT,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `full_name` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20),
  `address` TEXT,
  `avatar` VARCHAR(255),
  `role` ENUM('admin_system', 'admin_school', 'staff', 'parent') NOT NULL,
  `status` ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  `last_login` TIMESTAMP NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON DELETE SET NULL,
  INDEX `idx_role` (`role`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Học sinh (students) ⚠️ SỬA: thêm cột maCCCD
CREATE TABLE IF NOT EXISTS `students` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `school_id` INT NOT NULL,
  `class_id` INT NOT NULL,
  `parent_id` INT NOT NULL,
  `full_name` VARCHAR(255) NOT NULL,
  `date_of_birth` DATE,
  `gender` ENUM('male', 'female', 'other'),
  `maCCCD` VARCHAR(20),
  `code` VARCHAR(50) NOT NULL,
  `status` ENUM('active', 'suspended', 'graduated') DEFAULT 'active',
  `enrollment_date` DATE,
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`parent_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `school_student_code` (`school_id`, `code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Loại khoản phí (fee_types)
CREATE TABLE IF NOT EXISTS `fee_types` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `school_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `amount` DECIMAL(12, 2) NOT NULL,
  `ngayBatDau` DATE,
  `active` BOOLEAN DEFAULT TRUE,
  `is_required` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `school_fee_type` (`school_id`, `name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Khoản phí học sinh (student_fees) ✅ Khớp
CREATE TABLE IF NOT EXISTS `student_fees` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `student_id` INT NOT NULL,
  `fee_type_id` INT NOT NULL,
  `month` INT NOT NULL,
  `year` INT NOT NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `due_date` DATE NOT NULL,
  `status` ENUM('pending', 'partial', 'paid', 'overdue') DEFAULT 'pending',
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`fee_type_id`) REFERENCES `fee_types`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `student_monthly_fee` (`student_id`, `fee_type_id`, `month`, `year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Thanh toán (payments) ✅ Khớp
CREATE TABLE IF NOT EXISTS `payments` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `transaction_id` VARCHAR(50) UNIQUE,
  `student_fee_id` INT NOT NULL,
  `parent_id` INT NOT NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `payment_method` ENUM('bank_transfer', 'cash', 'qr_code', 'check', 'other') DEFAULT 'other',
  `payment_date` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `reference_number` VARCHAR(100),
  `note` TEXT,
  `status` ENUM('pending', 'confirmed', 'rejected', 'refunded') DEFAULT 'pending',
  `confirmed_by` INT,
  `confirmed_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`student_fee_id`) REFERENCES `student_fees`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`parent_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`confirmed_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_payment_date` (`payment_date`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Điểm danh (attendance) ✅ Khớp
CREATE TABLE IF NOT EXISTS `attendance` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `student_id` INT NOT NULL,
  `attendance_date` DATE NOT NULL,
  `status` ENUM('present', 'absent', 'late', 'sick', 'excused') DEFAULT 'present',
  `notes` TEXT,
  `recorded_by` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`recorded_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  UNIQUE KEY `student_daily_attendance` (`student_id`, `attendance_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Thông báo (notifications) ✅ Khớp
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `recipient_id` INT NOT NULL,
  `sender_id` INT,
  `title` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `notification_type` ENUM('payment_reminder', 'payment_confirmed', 'school_announcement', 'complaint_update', 'system_alert', 'other') DEFAULT 'other',
  `is_read` BOOLEAN DEFAULT FALSE,
  `read_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`recipient_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Cài đặt thông báo (notification_settings) ⚠️ SỬA: gộp 3 cột bool → thongBaoTruong
CREATE TABLE IF NOT EXISTS `notification_settings` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `user_id` INT NOT NULL UNIQUE,
  `nhacHocPhi` BOOLEAN DEFAULT TRUE,
  `xacNhanThanhToan` BOOLEAN DEFAULT TRUE,
  `thongBaoTruong` BOOLEAN DEFAULT TRUE,
  `notification_method` ENUM('email', 'sms', 'both') DEFAULT 'both',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Cài đặt hệ thống (system_settings) ✅ Khớp
CREATE TABLE IF NOT EXISTS `system_settings` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `school_id` INT,
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` TEXT NOT NULL,
  `description` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`school_id`) REFERENCES `schools`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `school_setting` (`school_id`, `setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== DEMO DATA ====================

INSERT INTO `schools` (`id`, `name`, `code`, `address`, `phone`, `email`, `principal_name`, `description`) VALUES
(1, 'Trường Mầm Non ABC', 'ABC001', '123 Đường ABC, Quận 1, TP.HCM', '028-1234567', 'truong@abc.edu.vn', 'Nguyễn Văn A', 'Trường mầm non chất lượng cao'),
(2, 'Trường Mầm Non XYZ', 'XYZ001', '456 Đường XYZ, Quận 2, TP.HCM', '028-9876543', 'truong@xyz.edu.vn', 'Trần Thị B', 'Trường mầm non với cơ sở vật chất hiện đại');

-- classes: cần thêm teacher_id sau khi users đã có (user 5, 6 là giáo viên)
INSERT INTO `classes` (`id`, `school_id`, `name`, `code`, `level`, `teacher_id`, `capacity`) VALUES
(1, 1, 'Mầm A1', 'A1', 'Mầm', 5, 30),
(2, 1, 'Chồi B2', 'B2', 'Chồi', 6, 28),
(3, 1, 'Lá C3', 'C3', 'Lá', NULL, 32),
(4, 2, 'Mầm A', 'MA', 'Mầm', NULL, 30),
(5, 2, 'Chồi B', 'MB', 'Chồi', NULL, 28);

-- users
INSERT INTO `users` (`id`, `school_id`, `username`, `password`, `email`, `full_name`, `phone`, `role`, `status`) VALUES
(1, NULL, 'admin_system',    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin@system.vn',         'Admin Hệ Thống',              '0900000001', 'admin_system', 'active'),
(2, 1,    'admin_abc',       '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin@abc.edu.vn',        'Nguyễn Văn Anh',              '0901111111', 'admin_school', 'active'),
(3, 2,    'admin_xyz',       '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin@xyz.edu.vn',        'Trần Thị Bích',               '0902222222', 'admin_school', 'active'),
(4, 1,    'staff_finance_1', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'finance@abc.edu.vn',      'Lê Văn Cường',                '0903333333', 'staff',        'active'),
(5, 1,    'staff_teacher_a1','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'colan@abc.edu.vn',        'Cô Lan',                      '0987654321', 'staff',        'active'),
(6, 1,    'staff_teacher_b2','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'coha@abc.edu.vn',         'Cô Hà',                       '0912345678', 'staff',        'active'),
(7, 2,    'staff_finance_2', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'finance@xyz.edu.vn',      'Hoàng Văn Dũng',              '0904444444', 'staff',        'active'),
(8, 1,    'parent_duc',      '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'nguyenminhduc@email.com', 'Nguyễn Minh Đức',             '0987654321', 'parent',       'active'),
(9, 1,    'parent_huong',    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'dothihuong@email.com',    'Đỗ Thị Hương',                '0912345679', 'parent',       'active'),
(10,1,    'parent_minh',     '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'duongthiminh@email.com',  'Dương Thị Minh',              '0987654322', 'parent',       'active');

-- students: ⚠️ THÊM cột maCCCD
INSERT INTO `students` (`id`, `school_id`, `class_id`, `parent_id`, `full_name`, `date_of_birth`, `gender`, `maCCCD`, `code`, `status`, `enrollment_date`) VALUES
(1, 1, 1, 8,  'Nguyễn Minh Khoa', '2022-05-15', 'male',   '081200001234', 'STU001', 'active', '2023-09-01'),
(2, 1, 2, 8,  'Nguyễn Minh An',   '2023-03-20', 'female', '091200005678', 'STU002', 'active', '2023-09-01'),
(3, 1, 1, 9,  'Phạm Minh Huy',    '2022-08-10', 'male',   '071200009012', 'STU003', 'active', '2023-09-01'),
(4, 1, 2, 10, 'Võ Thị Lan',       '2023-01-15', 'female', '121200003456', 'STU004', 'active', '2023-09-01');

-- fee_types
INSERT INTO `fee_types` (`id`, `school_id`, `name`, `description`, `amount`, `ngayBatDau`, `is_required`) VALUES
(1, 1, 'Học phí',          'Học phí hàng tháng',           1200000, '2026-01-01', TRUE),
(2, 1, 'Tiền ăn',          'Chi phí ăn uống',               900000, '2026-01-01', TRUE),
(3, 1, 'Bán trú',          'Phí bán trú',                   650000, '2026-01-01', TRUE),
(4, 1, 'Hoạt động ngoài',  'Chi phí hoạt động ngoại khóa',  200000, '2026-02-01', FALSE);

-- student_fees ✅ Khớp
INSERT INTO `student_fees` (`id`, `student_id`, `fee_type_id`, `month`, `year`, `amount`, `due_date`, `status`) VALUES
(1,  1, 1, 3, 2026, 1200000, '2026-03-15', 'paid'),
(2,  1, 2, 3, 2026,  900000, '2026-03-15', 'paid'),
(3,  1, 3, 3, 2026,  650000, '2026-03-15', 'paid'),
(4,  1, 1, 4, 2026, 1200000, '2026-04-15', 'pending'),
(5,  1, 2, 4, 2026,  900000, '2026-04-15', 'pending'),
(6,  1, 3, 4, 2026,  650000, '2026-04-15', 'pending'),
(7,  2, 1, 3, 2026, 1200000, '2026-03-15', 'pending'),
(8,  2, 2, 3, 2026,  900000, '2026-03-15', 'pending'),
(9,  2, 1, 4, 2026, 1200000, '2026-04-15', 'overdue'),
(10, 2, 2, 4, 2026,  900000, '2026-04-15', 'overdue'),
(11, 3, 1, 4, 2026, 1200000, '2026-04-15', 'paid'),
(12, 3, 2, 4, 2026,  900000, '2026-04-15', 'paid'),
(13, 4, 1, 4, 2026, 1200000, '2026-04-15', 'pending'),
(14, 4, 2, 4, 2026,  900000, '2026-04-15', 'pending');

-- payments ✅ Khớp
INSERT INTO `payments` (`id`, `transaction_id`, `student_fee_id`, `parent_id`, `amount`, `payment_method`, `payment_date`, `status`, `confirmed_by`, `confirmed_at`) VALUES
(1, 'TXN001', 1,  8, 1200000, 'bank_transfer', '2026-03-06 10:30:00', 'confirmed', 4, '2026-03-06 11:00:00'),
(2, 'TXN002', 2,  8,  900000, 'bank_transfer', '2026-03-06 10:35:00', 'confirmed', 4, '2026-03-06 11:00:00'),
(3, 'TXN003', 3,  8,  650000, 'bank_transfer', '2026-03-10 14:20:00', 'confirmed', 4, '2026-03-10 15:00:00'),
(4, 'TXN004', 11, 9, 1200000, 'qr_code',       '2026-04-01 09:15:00', 'confirmed', 4, '2026-04-01 10:00:00'),
(5, 'TXN005', 12, 9,  900000, 'qr_code',       '2026-04-01 09:20:00', 'confirmed', 4, '2026-04-01 10:00:00');

-- attendance ✅ Khớp
INSERT INTO `attendance` (`student_id`, `attendance_date`, `status`, `notes`, `recorded_by`) VALUES
(1, '2026-04-04', 'present', '-',              5),
(1, '2026-04-03', 'present', '-',              5),
(1, '2026-04-02', 'absent',  'Ốm sốt',         5),
(1, '2026-04-01', 'present', '-',              5),
(2, '2026-04-04', 'present', '-',              6),
(2, '2026-04-03', 'absent',  'Phép gia đình',  6),
(2, '2026-04-02', 'present', '-',              6),
(3, '2026-04-04', 'late',    'Đến muộn 15 phút', 5),
(3, '2026-04-03', 'present', '-',              5);

-- notifications ✅ Khớp
INSERT INTO `notifications` (`recipient_id`, `sender_id`, `title`, `message`, `notification_type`, `is_read`) VALUES
(8, NULL, 'Sắp hết hạn thanh toán',  'Học phí tháng 4 của Nguyễn Minh An hết hạn ngày 15/04/2026', 'payment_reminder',   FALSE),
(8, 4,    'Thanh toán thành công',    'Tiền ăn tháng 3 của Nguyễn Minh Khoa đã được xác nhận',      'payment_confirmed',  FALSE),
(8, 2,    'Thông báo từ trường',      'Trường sẽ tổ chức ngày hội gia đình vào 20/04/2026',          'school_announcement',FALSE);

-- notification_settings: ⚠️ THAY 3 cột bool riêng → thongBaoTruong
INSERT INTO `notification_settings` (`user_id`, `nhacHocPhi`, `xacNhanThanhToan`, `thongBaoTruong`, `notification_method`) VALUES
(1, TRUE, TRUE, TRUE, 'both'),
(2, TRUE, TRUE, TRUE, 'both'),
(3, TRUE, TRUE, TRUE, 'both'),
(4, TRUE, TRUE, TRUE, 'both'),
(5, TRUE, TRUE, TRUE, 'both'),
(6, TRUE, TRUE, TRUE, 'both'),
(7, TRUE, TRUE, TRUE, 'both'),
(8, TRUE, TRUE, TRUE, 'both'),
(9, TRUE, TRUE, TRUE, 'both'),
(10, TRUE, TRUE, TRUE, 'both');

-- system_settings ✅ Khớp
INSERT INTO `system_settings` (`school_id`, `setting_key`, `setting_value`, `description`) VALUES
(1, 'fee_payment_deadline', '15',   'Ngày hạn thanh toán trong tháng'),
(1, 'late_fee_percentage',  '0.05', 'Phí trễ thanh toán (5%)'),
(1, 'school_year_start',    '09',   'Tháng bắt đầu năm học');

SET FOREIGN_KEY_CHECKS=1;