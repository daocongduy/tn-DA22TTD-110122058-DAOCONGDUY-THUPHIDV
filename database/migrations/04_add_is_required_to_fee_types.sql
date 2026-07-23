-- Migration 04: Thêm cột is_required vào fee_types
-- Bắt buộc = TRUE (mặc định), Tùy chọn = FALSE
USE `he_thong_thu_phi`;

ALTER TABLE `fee_types`
  ADD COLUMN `is_required` BOOLEAN NOT NULL DEFAULT TRUE
  AFTER `active`;
