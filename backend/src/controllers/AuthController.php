<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';
require_once __DIR__ . '/../models/User.php';

class AuthController {
    private $userModel;

    public function __construct($pdo) {
        $this->userModel = new User($pdo);
    }

    public function login() {
        $body = json_decode(file_get_contents('php://input'), true);
        $credential = trim($body['email'] ?? $body['username'] ?? '');
        $password = $body['password'] ?? '';

        if (!$credential || !$password) {
            Response::error('Vui lòng nhập email và mật khẩu');
        }

        $user = $this->userModel->authenticate($credential, $password);
        if (!$user) {
            Response::error('Email hoặc mật khẩu không đúng', 401);
        }

        if ($user['status'] !== 'active') {
            Response::error('Tài khoản đã bị khóa', 403);
        }

        $this->userModel->updateLastLogin($user['id']);

        $token = Auth::generateToken([
            'id'        => $user['id'],
            'role'      => $user['role'],
            'school_id' => $user['school_id'],
        ]);

        Response::success([
            'token' => $token,
            'user'  => [
                'id'        => $user['id'],
                'name'      => $user['full_name'],
                'email'     => $user['email'],
                'role'      => $user['role'],
                'school_id' => $user['school_id'],
            ],
        ], 'Đăng nhập thành công');
    }

    public function me() {
        $auth = Auth::require();
        $user = $this->userModel->getUserById($auth['id']);
        if (!$user) Response::error('Không tìm thấy người dùng', 404);
        Response::success($user);
    }

    public function updateProfile() {
        $auth = Auth::require();
        $body = json_decode(file_get_contents('php://input'), true);

        $allowed = ['full_name', 'phone', 'address'];
        $sets = []; $params = [];
        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) {
                $sets[] = "$f = ?";
                $params[] = $body[$f];
            }
        }
        if (empty($sets)) Response::error('Không có dữ liệu');

        $params[] = $auth['id'];
        $stmt = $this->userModel->getPdo()->prepare(
            "UPDATE users SET " . implode(', ', $sets) . " WHERE id = ?"
        );
        $stmt->execute($params);
        Response::success(null, 'Cập nhật thông tin thành công');
    }

    public function changePassword() {
        $auth = Auth::require();
        $body = json_decode(file_get_contents('php://input'), true);

        $current = $body['current_password'] ?? '';
        $newPw   = $body['new_password'] ?? '';

        if (!$current || !$newPw) Response::error('Thiếu thông tin');
        if (strlen($newPw) < 6) Response::error('Mật khẩu mới phải ít nhất 6 ký tự');

        // Lấy password hash hiện tại
        $stmt = $this->userModel->getPdo()->prepare("SELECT password FROM users WHERE id = ?");
        $stmt->execute([$auth['id']]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($current, $row['password'])) {
            Response::error('Mật khẩu hiện tại không đúng', 401);
        }

        $hash = password_hash($newPw, PASSWORD_BCRYPT);
        $stmt = $this->userModel->getPdo()->prepare("UPDATE users SET password = ? WHERE id = ?");
        $stmt->execute([$hash, $auth['id']]);
        Response::success(null, 'Đổi mật khẩu thành công');
    }
}
