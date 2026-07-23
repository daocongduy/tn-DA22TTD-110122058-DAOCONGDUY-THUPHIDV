-- Thêm vai trò teacher vào enum role của bảng users
ALTER TABLE `users`
  MODIFY COLUMN `role` ENUM('admin_system', 'admin_school', 'staff', 'teacher', 'parent') NOT NULL;
