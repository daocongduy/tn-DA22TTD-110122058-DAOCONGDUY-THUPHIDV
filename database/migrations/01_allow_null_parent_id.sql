-- Migration: Cho phép parent_id NULL trong bảng students
-- Chạy lệnh này nếu muốn thêm học sinh không cần phụ huynh ngay

ALTER TABLE `students` MODIFY `parent_id` INT NULL;
