<?php
/**
 * Chạy file này 1 lần để cập nhật password hash cho tất cả demo users
 * Truy cập: http://localhost/he-thong-thu-phi-mam-non/backend/reset_passwords.php
 */
require_once __DIR__ . '/src/config/Database.php';

$newHash = password_hash('123456', PASSWORD_BCRYPT);

$stmt = $pdo->prepare("UPDATE users SET password = ?");
$stmt->execute([$newHash]);

echo "✓ Đã cập nhật password cho " . $stmt->rowCount() . " users.<br>";
echo "Password mới: <strong>123456</strong><br>";
echo "<br><a href='/he-thong-thu-phi-mam-non/'>Về trang chủ</a>";
