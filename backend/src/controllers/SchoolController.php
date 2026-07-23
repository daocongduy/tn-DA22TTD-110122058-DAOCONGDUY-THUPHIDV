<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class SchoolController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function index() {
        Auth::require();
        $stmt = $this->pdo->query("
            SELECT s.*,
                COUNT(DISTINCT st.id) as total_students,
                COUNT(DISTINCT c.id)  as total_classes,
                COUNT(DISTINCT u.id)  as total_staff
            FROM schools s
            LEFT JOIN students st ON st.school_id = s.id AND st.status = 'active'
            LEFT JOIN classes  c  ON c.school_id  = s.id AND c.active = 1
            LEFT JOIN users    u  ON u.school_id  = s.id AND u.role IN ('admin_school','staff')
            GROUP BY s.id
            ORDER BY s.name
        ");
        Response::success($stmt->fetchAll());
    }

    public function store() {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $body = json_decode(file_get_contents('php://input'), true);
        if (!($body['name'] ?? '') || !($body['code'] ?? '')) {
            Response::error('Thiếu tên hoặc mã trường');
        }

        // Kiểm tra username đã tồn tại chưa
        if (!empty($body['admin_username'])) {
            $check = $this->pdo->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
            $check->execute([$body['admin_username'], $body['admin_email'] ?? '']);
            if ($check->fetch()) Response::error('Tên đăng nhập hoặc email đã tồn tại');
        }

        // Tạo trường
        $stmt = $this->pdo->prepare("
            INSERT INTO schools (name, code, address, phone, email, principal_name, description)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        try {
            $stmt->execute([
                $body['name'],
                strtoupper($body['code']),
                $body['address']        ?? null,
                $body['phone']          ?? null,
                $body['email']          ?? null,
                $body['principal_name'] ?? null,
                $body['description']    ?? null,
            ]);
        } catch (\PDOException $e) {
            if (str_contains($e->getMessage(), 'Duplicate')) {
                Response::error('Tên trường hoặc mã trường đã tồn tại trong hệ thống');
            }
            Response::error('Lỗi tạo trường: ' . $e->getMessage(), 500);
        }
        $school_id = $this->pdo->lastInsertId();

        // Tự động tạo tài khoản admin_school nếu có thông tin
        $admin_id = null;
        if (!empty($body['admin_username']) && !empty($body['admin_email'])) {
            $password = $body['admin_password'] ?? '123456';
            $password_hash = password_hash($password, PASSWORD_BCRYPT);
            $full_name = $body['principal_name'] ?? ('Admin ' . $body['name']);

            $userStmt = $this->pdo->prepare("
                INSERT INTO users (school_id, username, password, email, full_name, role, status)
                VALUES (?, ?, ?, ?, ?, 'admin_school', 'active')
            ");
            $userStmt->execute([
                $school_id,
                $body['admin_username'],
                $password_hash,
                $body['admin_email'],
                $full_name,
            ]);
            $admin_id = $this->pdo->lastInsertId();
        }

        Response::success([
            'id'       => $school_id,
            'admin_id' => $admin_id,
        ], 'Thêm trường thành công' . ($admin_id ? ' và đã tạo tài khoản đăng nhập' : ''));
    }

    public function update($id) {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $body = json_decode(file_get_contents('php://input'), true);
        $allowed = ['name', 'code', 'address', 'phone', 'email', 'principal_name', 'description', 'active'];
        $sets = []; $params = [];

        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) { $sets[] = "$f = ?"; $params[] = $body[$f]; }
        }
        if (empty($sets)) Response::error('Không có dữ liệu');

        $params[] = $id;
        $stmt = $this->pdo->prepare("UPDATE schools SET " . implode(', ', $sets) . " WHERE id = ?");
        $stmt->execute($params);
        Response::success(null, 'Cập nhật thành công');
    }

    public function toggle($id) {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $stmt = $this->pdo->prepare("UPDATE schools SET active = NOT active WHERE id = ?");
        $stmt->execute([$id]);
        Response::success(null, 'Đã cập nhật trạng thái');
    }

    /**
     * Lấy danh sách thông báo của trường (admin_school)
     */
    public function notifications() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $school_id = $auth['school_id'];

        // Lấy tất cả notifications liên quan đến trường này
        // (gửi bởi staff/admin của trường, hoặc nhận bởi phụ huynh trong trường)
        $stmt = $this->pdo->prepare("
            SELECT n.*,
                u_sender.full_name as sender_name,
                u_recipient.full_name as recipient_name
            FROM notifications n
            LEFT JOIN users u_sender ON n.sender_id = u_sender.id
            LEFT JOIN users u_recipient ON n.recipient_id = u_recipient.id
            WHERE u_sender.school_id = ?
               OR u_recipient.school_id = ?
            ORDER BY n.created_at DESC
            LIMIT 50
        ");
        $stmt->execute([$school_id, $school_id]);
        Response::success($stmt->fetchAll());
    }

    /**
     * Gửi thông báo đến phụ huynh trong trường
     */
    public function sendNotification() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        if (!($body['title'] ?? '') || !($body['message'] ?? '')) {
            Response::error('Thiếu tiêu đề hoặc nội dung');
        }

        $school_id = $auth['school_id'];
        $type = $body['notification_type'] ?? 'school_announcement';

        // Lấy tất cả phụ huynh trong trường
        $stmt = $this->pdo->prepare("
            SELECT DISTINCT u.id FROM users u
            JOIN students s ON s.parent_id = u.id
            WHERE s.school_id = ? AND u.role = 'parent' AND u.status = 'active'
        ");
        $stmt->execute([$school_id]);
        $parents = $stmt->fetchAll();

        if (empty($parents)) {
            Response::error('Không có phụ huynh nào trong trường');
        }

        $insert = $this->pdo->prepare("
            INSERT INTO notifications (recipient_id, sender_id, title, message, notification_type)
            VALUES (?, ?, ?, ?, ?)
        ");

        $count = 0;
        foreach ($parents as $parent) {
            $insert->execute([
                $parent['id'],
                $auth['id'],
                $body['title'],
                $body['message'],
                $type,
            ]);
            $count++;
        }

        Response::success(['sent' => $count], "Đã gửi thông báo đến {$count} phụ huynh");
    }
    /**
     * Lấy danh sách phụ huynh trong trường (admin_school/staff)
     */
    public function getParents() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $stmt = $this->pdo->prepare("
            SELECT u.id, u.full_name, u.email, u.phone, u.username, u.status
            FROM users u
            WHERE u.school_id = ? AND u.role = 'parent' AND u.status = 'active'
            ORDER BY u.full_name
        ");
        $stmt->execute([$auth['school_id']]);
        Response::success($stmt->fetchAll());
    }

    /**
     * Tạo tài khoản phụ huynh (admin_school tạo trong trường của mình)
     */
    public function createParent() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        if (!($body['username'] ?? '') || !($body['full_name'] ?? '')) {
            Response::error('Thiếu tên đăng nhập hoặc họ tên');
        }

        // Kiểm tra username trùng
        $check = $this->pdo->prepare("SELECT id FROM users WHERE username = ?");
        $check->execute([$body['username']]);
        if ($check->fetch()) Response::error('Tên đăng nhập đã tồn tại');

        // Kiểm tra email trùng nếu có
        if (!empty($body['email'])) {
            $checkEmail = $this->pdo->prepare("SELECT id FROM users WHERE email = ?");
            $checkEmail->execute([$body['email']]);
            if ($checkEmail->fetch()) Response::error('Email đã tồn tại');
        }

        $password_hash = password_hash($body['password'] ?? '123456', PASSWORD_BCRYPT);

        $stmt = $this->pdo->prepare("
            INSERT INTO users (school_id, username, password, email, full_name, phone, role, status)
            VALUES (?, ?, ?, ?, ?, ?, 'parent', 'active')
        ");
        $stmt->execute([
            $auth['school_id'],
            $body['username'],
            $password_hash,
            $body['email'] ?? null,
            $body['full_name'],
            $body['phone'] ?? null,
        ]);

        Response::success(['id' => $this->pdo->lastInsertId()], 'Tạo tài khoản phụ huynh thành công');
    }

    public function impersonate($school_id) {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        // Lấy admin_school của trường này
        $stmt = $this->pdo->prepare("
            SELECT id, username, email, full_name, role, school_id, status
            FROM users
            WHERE school_id = ? AND role = 'admin_school' AND status = 'active'
            ORDER BY id ASC
            LIMIT 1
        ");
        $stmt->execute([$school_id]);
        $schoolAdmin = $stmt->fetch();

        if (!$schoolAdmin) {
            Response::error('Trường này chưa có tài khoản admin. Vui lòng tạo tài khoản trước.', 404);
        }

        // Tạo token cho admin_school
        $token = Auth::generateToken([
            'id'        => $schoolAdmin['id'],
            'role'      => $schoolAdmin['role'],
            'school_id' => $schoolAdmin['school_id'],
        ]);

        Response::success([
            'token' => $token,
            'user'  => [
                'id'        => $schoolAdmin['id'],
                'name'      => $schoolAdmin['full_name'],
                'email'     => $schoolAdmin['email'],
                'role'      => $schoolAdmin['role'],
                'school_id' => $schoolAdmin['school_id'],
            ],
        ], 'Đăng nhập vào trường thành công');
    }
}
