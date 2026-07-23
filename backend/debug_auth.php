<?php
require_once __DIR__ . '/src/config/Database.php';

// Kiểm tra user trong DB
$stmt = $pdo->query("SELECT id, email, username, LEFT(password, 30) as pass_preview, role FROM users LIMIT 5");
$users = $stmt->fetchAll();

echo "<h3>Users trong DB:</h3><pre>";
print_r($users);
echo "</pre>";

// Test hash
$hash = password_hash('123456', PASSWORD_BCRYPT);
echo "<h3>Hash mới của '123456':</h3><code>$hash</code><br><br>";

// Test verify với hash từ DB
$stmt2 = $pdo->query("SELECT password FROM users WHERE email = 'admin@abc.edu.vn'");
$row = $stmt2->fetch();
if ($row) {
    $ok = password_verify('123456', $row['password']);
    echo "<h3>Verify '123456' với hash trong DB:</h3>";
    echo $ok ? "<span style='color:green'>✓ ĐÚNG</span>" : "<span style='color:red'>✗ SAI - cần reset password</span>";
    echo "<br><br>Hash hiện tại: <code>" . $row['password'] . "</code>";
}

// Reset tất cả password về 123456
echo "<br><br><h3>Reset password:</h3>";
$newHash = password_hash('123456', PASSWORD_BCRYPT);
$stmt3 = $pdo->prepare("UPDATE users SET password = ?");
$stmt3->execute([$newHash]);
echo "✓ Đã reset password cho <strong>" . $stmt3->rowCount() . " users</strong> về <strong>123456</strong>";
