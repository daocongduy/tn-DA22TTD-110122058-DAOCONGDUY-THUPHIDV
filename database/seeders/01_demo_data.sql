-- Seeder data for Kindergarten Fee Management System
-- Demo data that matches the React frontend

SET FOREIGN_KEY_CHECKS=0;

-- ==================== INSERT DEMO DATA ====================

-- 1. Insert Schools
INSERT INTO `schools` (`id`, `name`, `code`, `address`, `phone`, `email`, `principal_name`, `description`) VALUES
(1, 'Trường Mầm Non ABC', 'ABC001', '123 Đường ABC, Quận 1, TP.HCM', '028-1234567', 'truong@abc.edu.vn', 'Nguyễn Văn A', 'Trường mầm non chất lượng cao'),
(2, 'Trường Mầm Non XYZ', 'XYZ001', '456 Đường XYZ, Quận 2, TP.HCM', '028-9876543', 'truong@xyz.edu.vn', 'Trần Thị B', 'Trường mầm non với cơ sở vật chất hiện đại');

-- 2. Insert Classes
INSERT INTO `classes` (`id`, `school_id`, `name`, `code`, `level`, `capacity`) VALUES
(1, 1, 'Mầm A1', 'A1', 'Mầm', 30),
(2, 1, 'Chồi B2', 'B2', 'Chồi', 28),
(3, 1, 'Lá C3', 'C3', 'Lá', 32),
(4, 2, 'Mầm A', 'MA', 'Mầm', 30),
(5, 2, 'Chồi B', 'MB', 'Chồi', 28);

-- 3. Insert Users (Admins, Staff, Parents)
INSERT INTO `users` (`id`, `school_id`, `username`, `password`, `email`, `full_name`, `phone`, `address`, `role`, `status`) VALUES
-- Admin System (no school_id)
(1, NULL, 'admin_system', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'admin@system.vn', 'Admin Hệ Thống', '0900000001', 'Hà Nội', 'admin_system', 'active'),

-- Admin School 1
(2, 1, 'admin_abc', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'admin@abc.edu.vn', 'Nguyễn Văn Anh', '0901111111', '123 Đường ABC', 'admin_school', 'active'),

-- Admin School 2
(3, 2, 'admin_xyz', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'admin@xyz.edu.vn', 'Trần Thị Bích', '0902222222', '456 Đường XYZ', 'admin_school', 'active'),

-- Staff School 1
(4, 1, 'staff_finance_1', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'finance@abc.edu.vn', 'Lê Văn Cường (Tài Chính)', '0903333333', '123 Đường ABC', 'staff', 'active'),
(5, 1, 'staff_teacher_a1', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'colan@abc.edu.vn', 'Cô Lan', '0987654321', '123 Đường ABC', 'staff', 'active'),
(6, 1, 'staff_teacher_b2', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'coha@abc.edu.vn', 'Cô Hà', '0912345678', '123 Đường ABC', 'staff', 'active'),

-- Staff School 2
(7, 2, 'staff_finance_2', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'finance@xyz.edu.vn', 'Hoàng Văn Dũng (Tài Chính)', '0904444444', '456 Đường XYZ', 'staff', 'active'),

-- Parents School 1
(8, 1, 'parent_duc', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'nguyenminhduc@email.com', 'Nguyễn Minh Đức', '0987654321', 'Số 123, Đường ABC, Quận 1, TP.HCM', 'parent', 'active'),
(9, 1, 'parent_huong', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'dothihuong@email.com', 'Đỗ Thị Hương', '0912345679', 'Số 456, Đường ABC, Quận 1, TP.HCM', 'parent', 'active'),
(10, 1, 'parent_minh', '$2y$10$N9qo8uLOickgxNLnHh8VGeA90oJg', 'duongthiminh@email.com', 'Dương Thị Minh', '0987654322', 'Số 789, Đường ABC, Quận 1, TP.HCM', 'parent', 'active');

-- 4. Insert Students
INSERT INTO `students` (`id`, `school_id`, `class_id`, `parent_id`, `full_name`, `date_of_birth`, `gender`, `code`, `status`, `enrollment_date`) VALUES
(1, 1, 1, 8, 'Nguyễn Minh Khoa', '2022-05-15', 'male', 'STU001', 'active', '2023-09-01'),
(2, 1, 2, 8, 'Nguyễn Minh An', '2023-03-20', 'female', 'STU002', 'active', '2023-09-01'),
(3, 1, 1, 9, 'Phạm Minh Huy', '2022-08-10', 'male', 'STU003', 'active', '2023-09-01'),
(4, 1, 2, 10, 'Võ Thị Lan', '2023-01-15', 'female', 'STU004', 'active', '2023-09-01');

-- 5. Insert Fee Types
INSERT INTO `fee_types` (`id`, `school_id`, `name`, `description`, `amount`, `due_day`) VALUES
(1, 1, 'Học phí', 'Học phí hàng tháng', 1200000, 1),
(2, 1, 'Tiền ăn', 'Chi phí ăn uống', 900000, 1),
(3, 1, 'Bán trú', 'Phí bán trú', 650000, 1),
(4, 1, 'Hoạt động ngoài', 'Chi phí hoạt động ngoại khóa', 200000, 5);

-- 6. Insert Student Fees (April 2026)
INSERT INTO `student_fees` (`id`, `student_id`, `fee_type_id`, `month`, `year`, `amount`, `due_date`, `status`) VALUES
-- Student 1: Nguyễn Minh Khoa - March (Paid)
(1, 1, 1, 3, 2026, 1200000, '2026-03-15', 'paid'),
(2, 1, 2, 3, 2026, 900000, '2026-03-15', 'paid'),
(3, 1, 3, 3, 2026, 650000, '2026-03-15', 'paid'),

-- Student 1: Nguyễn Minh Khoa - April (Pending)
(4, 1, 1, 4, 2026, 1200000, '2026-04-15', 'pending'),
(5, 1, 2, 4, 2026, 900000, '2026-04-15', 'pending'),
(6, 1, 3, 4, 2026, 650000, '2026-04-15', 'pending'),

-- Student 2: Nguyễn Minh An - March (Partial)
(7, 2, 1, 3, 2026, 1200000, '2026-03-15', 'pending'),
(8, 2, 2, 3, 2026, 900000, '2026-03-15', 'pending'),

-- Student 2: Nguyễn Minh An - April (Due)
(9, 2, 1, 4, 2026, 1200000, '2026-04-15', 'overdue'),
(10, 2, 2, 4, 2026, 900000, '2026-04-15', 'overdue'),

-- Other students - sample fees
(11, 3, 1, 4, 2026, 1200000, '2026-04-15', 'paid'),
(12, 3, 2, 4, 2026, 900000, '2026-04-15', 'paid'),
(13, 4, 1, 10, 4, 2026, 1200000, '2026-04-15', 'pending');

-- 7. Insert Payments (Transactions)
INSERT INTO `payments` (`id`, `transaction_id`, `student_fee_id`, `parent_id`, `amount`, `payment_method`, `payment_date`, `status`, `confirmed_by`, `confirmed_at`) VALUES
(1, 'TXN001', 1, 8, 1200000, 'bank_transfer', '2026-03-06 10:30:00', 'confirmed', 4, '2026-03-06 11:00:00'),
(2, 'TXN002', 2, 8, 900000, 'bank_transfer', '2026-03-06 10:35:00', 'confirmed', 4, '2026-03-06 11:00:00'),
(3, 'TXN003', 3, 8, 650000, 'bank_transfer', '2026-03-10 14:20:00', 'confirmed', 4, '2026-03-10 15:00:00'),
(4, 'TXN004', 11, 9, 1200000, 'qr_code', '2026-04-01 09:15:00', 'confirmed', 4, '2026-04-01 10:00:00'),
(5, 'TXN005', 12, 9, 900000, 'qr_code', '2026-04-01 09:20:00', 'confirmed', 4, '2026-04-01 10:00:00');

-- 8. Insert Attendance Records
INSERT INTO `attendance` (`id`, `student_id`, `attendance_date`, `status`, `notes`, `recorded_by`) VALUES
(1, 1, '2026-04-04', 'present', '-', 5),
(2, 1, '2026-04-03', 'present', '-', 5),
(3, 1, '2026-04-02', 'absent', 'Ốm sốt', 5),
(4, 1, '2026-04-01', 'present', '-', 5),
(5, 2, '2026-04-04', 'present', '-', 6),
(6, 2, '2026-04-03', 'absent', 'Phép gia đình', 6),
(7, 2, '2026-04-02', 'present', '-', 6),
(8, 3, '2026-04-04', 'late', 'Đến muộn 15 phút', 5),
(9, 3, '2026-04-03', 'present', '-', 5);

-- 9. Insert Complaints
INSERT INTO `complaints` (`id`, `student_id`, `parent_id`, `complaint_type`, `title`, `message`, `status`, `priority`, `assigned_to`, `reply_message`, `resolved_at`) VALUES
(1, 1, 8, 'complaint', 'Ăn cơm không đủ', 'Con nói không được ăn cơm như các bạn khác', 'resolved', 'normal', 5, 'Chúng tôi đã kiểm tra và sửa lại. Xin lỗi vì sự bất tiện.', '2026-03-25 10:00:00'),
(2, 1, 8, 'feedback', 'Nên tổ chức hoạt động ngoài trời', 'Trẻ em cần tiếp xúc với thiên nhiên nhiều hơn', 'pending', 'normal', NULL, NULL, NULL),
(3, 2, 8, 'complaint', 'Con bị các bạn b欺负', 'Con nói bị các bạn khinh thường vì...', 'pending', 'high', 6, NULL, NULL);

-- 10. Insert Notifications
INSERT INTO `notifications` (`id`, `recipient_id`, `sender_id`, `title`, `message`, `notification_type`, `is_read`) VALUES
(1, 8, NULL, 'Sắp hết hạn thanh toán', 'Học phí tháng 4 của Nguyễn Minh An hết hạn ngày 15/04/2026', 'payment_reminder', FALSE),
(2, 8, 4, 'Thanh toán thành công', 'Tiền ăn tháng 3 của Nguyễn Minh Khoa đã được xác nhận', 'payment_confirmed', FALSE),
(3, 8, 2, 'Thông báo từ trường', 'Trường sẽ tổ chức ngày hội gia đình vào 20/04/2026', 'school_announcement', FALSE),
(4, 8, NULL, 'Nhắc nhở thanh toán', 'Bạn còn công nợ 2.1 triệu đ. Vui lòng thanh toán khi có thể', 'payment_reminder', FALSE);

-- 11. Insert Notification Settings
INSERT INTO `notification_settings` (`id`, `user_id`, `payment_reminder`, `payment_confirmed`, `school_announcement`, `complaint_update`, `system_alert`, `notification_method`) VALUES
(1, 8, TRUE, TRUE, TRUE, TRUE, TRUE, 'both'),
(2, 9, TRUE, TRUE, TRUE, FALSE, TRUE, 'email'),
(3, 10, TRUE, TRUE, FALSE, TRUE, TRUE, 'both');

-- 12. Insert System Settings
INSERT INTO `system_settings` (`id`, `school_id`, `setting_key`, `setting_value`, `description`) VALUES
(1, 1, 'fee_payment_deadline', '15', 'Ngày hạn thanh toán trong tháng'),
(2, 1, 'late_fee_percentage', '0.05', 'Phí trễ thanh toán (5%)'),
(3, 1, 'school_year_start', '09', 'Tháng bắt đầu năm học'),
(4, 1, 'currency_symbol', 'đ', 'Ký hiệu tiền tệ');

SET FOREIGN_KEY_CHECKS=1;
