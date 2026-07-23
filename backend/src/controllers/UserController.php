<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class UserController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Lấy tất cả users (admin_system only)
    public function index() {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $stmt = $this->pdo->query("
            SELECT u.id, u.full_name, u.email, u.phone, u.role, u.status,
                   u.last_login, u.created_at, s.name as school_name, u.school_id
            FROM users u
            LEFT JOIN schools s ON u.school_id = s.id
            ORDER BY u.role, u.full_name
        ");
        Response::success($stmt->fetchAll());
    }

    // Tạo user mới (admin_system only)
    public function store() {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $body = json_decode(file_get_contents('php://input'), true);
        if (!($body['email'] ?? '') || !($body['full_name'] ?? '') || !($body['role'] ?? '')) {
            Response::error('Thiếu thông tin bắt buộc');
        }

        $check = $this->pdo->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$body['email']]);
        if ($check->fetch()) Response::error('Email đã tồn tại');

        $username = strtolower(preg_replace('/\s+/', '_', $body['full_name'])) . '_' . time();
        $password = password_hash($body['password'] ?? '123456', PASSWORD_BCRYPT);

        $stmt = $this->pdo->prepare("
            INSERT INTO users (school_id, username, password, email, full_name, phone, role, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
        ");
        $stmt->execute([
            $body['school_id'] ?? null,
            $username,
            $password,
            $body['email'],
            $body['full_name'],
            $body['phone'] ?? null,
            $body['role'],
        ]);
        Response::success(['id' => $this->pdo->lastInsertId()], 'Thêm người dùng thành công');
    }

    // Cập nhật user
    public function update($id) {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $body = json_decode(file_get_contents('php://input'), true);
        $allowed = ['full_name', 'phone', 'role', 'status', 'school_id'];
        $sets = []; $params = [];

        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) { $sets[] = "$f = ?"; $params[] = $body[$f]; }
        }
        if (empty($sets)) Response::error('Không có dữ liệu');

        $params[] = $id;
        $stmt = $this->pdo->prepare("UPDATE users SET " . implode(', ', $sets) . " WHERE id = ?");
        $stmt->execute($params);
        Response::success(null, 'Cập nhật thành công');
    }

    // Toggle trạng thái
    public function toggle($id) {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $stmt = $this->pdo->prepare("
            UPDATE users SET status = IF(status='active','inactive','active') WHERE id = ?
        ");
        $stmt->execute([$id]);
        Response::success(null, 'Đã cập nhật trạng thái');
    }
}
