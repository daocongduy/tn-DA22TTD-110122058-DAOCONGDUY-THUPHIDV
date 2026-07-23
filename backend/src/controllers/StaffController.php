<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class StaffController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function index() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system'])) {
            Response::error('Không có quyền', 403);
        }

        $stmt = $this->pdo->prepare("
            SELECT id, username, full_name, email, phone, role, status, last_login, created_at
            FROM users
            WHERE school_id = ? AND role IN ('admin_school', 'staff', 'teacher')
            ORDER BY role, full_name
        ");
        $stmt->execute([$auth['school_id']]);
        Response::success($stmt->fetchAll());
    }

    public function store() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        if (!($body['email'] ?? '') || !($body['full_name'] ?? '') || !($body['role'] ?? '')) {
            Response::error('Thiếu thông tin bắt buộc');
        }

        // Kiểm tra email tồn tại
        $check = $this->pdo->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$body['email']]);
        if ($check->fetch()) Response::error('Email đã tồn tại');

        // Dùng username từ form nếu có, không thì tự generate
        $username = !empty($body['username'])
            ? $body['username']
            : strtolower(preg_replace('/\s+/', '_', $body['full_name'])) . '_' . time();

        // Kiểm tra username tồn tại
        $checkUser = $this->pdo->prepare("SELECT id FROM users WHERE username = ?");
        $checkUser->execute([$username]);
        if ($checkUser->fetch()) Response::error('Tên đăng nhập đã tồn tại');

        $password = password_hash($body['password'] ?? '123456', PASSWORD_BCRYPT);

        $stmt = $this->pdo->prepare("
            INSERT INTO users (school_id, username, password, email, full_name, phone, role, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
        ");
        $stmt->execute([
            $auth['school_id'],
            $username,
            $password,
            $body['email'],
            $body['full_name'],
            $body['phone'] ?? null,
            $body['role'],
        ]);
        Response::success(null, 'Thêm nhân viên thành công');
    }

    public function update($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        $allowed = ['full_name', 'phone', 'role', 'status'];
        $sets = []; $params = [];

        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) { $sets[] = "$f = ?"; $params[] = $body[$f]; }
        }
        if (empty($sets)) Response::error('Không có dữ liệu');

        $params[] = $id;
        $params[] = $auth['school_id'];
        $stmt = $this->pdo->prepare("UPDATE users SET " . implode(', ', $sets) . " WHERE id = ? AND school_id = ?");
        $stmt->execute($params);
        Response::success(null, 'Cập nhật thành công');
    }

    public function toggle($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system'])) {
            Response::error('Không có quyền', 403);
        }

        $stmt = $this->pdo->prepare("
            UPDATE users SET status = IF(status='active','inactive','active')
            WHERE id = ? AND school_id = ?
        ");
        $stmt->execute([$id, $auth['school_id']]);
        Response::success(null, 'Đã cập nhật trạng thái');
    }
}
