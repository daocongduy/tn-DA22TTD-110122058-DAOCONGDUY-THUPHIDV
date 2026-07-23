<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class ClassController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function index() {
        $auth = Auth::require();
        $stmt = $this->pdo->prepare("
            SELECT c.*,
                u.full_name as teacher_name,
                COUNT(DISTINCT s.id) as total_students
            FROM classes c
            LEFT JOIN users u ON c.teacher_id = u.id
            LEFT JOIN students s ON s.class_id = c.id AND s.status = 'active'
            WHERE c.school_id = ?
            GROUP BY c.id
            ORDER BY c.name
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
        if (!($body['name'] ?? '') || !($body['code'] ?? '')) {
            Response::error('Thiếu tên hoặc mã lớp');
        }

        $stmt = $this->pdo->prepare("
            INSERT INTO classes (school_id, name, code, level, teacher_id, capacity)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $auth['school_id'],
            $body['name'],
            $body['code'],
            $body['level']      ?: null,
            ($body['teacher_id'] ?? '') !== '' ? $body['teacher_id'] : null,
            $body['capacity']   ?? 30,
        ]);
        Response::success(null, 'Thêm lớp thành công');
    }

    public function update($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        $allowed = ['name', 'level', 'teacher_id', 'capacity', 'active'];
        $sets = []; $params = [];

        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) {
                $sets[] = "$f = ?";
                // teacher_id rỗng → NULL để tránh lỗi foreign key
                $params[] = ($f === 'teacher_id' && $body[$f] === '') ? null : $body[$f];
            }
        }
        if (empty($sets)) Response::error('Không có dữ liệu');

        $params[] = $id;
        $params[] = $auth['school_id'];
        $stmt = $this->pdo->prepare("UPDATE classes SET " . implode(', ', $sets) . " WHERE id = ? AND school_id = ?");
        $stmt->execute($params);
        Response::success(null, 'Cập nhật thành công');
    }
}
