<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class FeeController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function index() {
        $auth = Auth::require();
        $stmt = $this->pdo->prepare("
            SELECT * FROM fee_types WHERE school_id = ? AND active = 1 ORDER BY name
        ");
        $stmt->execute([$auth['school_id']]);
        Response::success($stmt->fetchAll());
    }

    public function store() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        if (!($body['name'] ?? '') || !($body['amount'] ?? 0)) {
            Response::error('Thiếu tên hoặc số tiền');
        }

        $stmt = $this->pdo->prepare("
            INSERT INTO fee_types (school_id, name, description, amount, due_day, is_required)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $auth['school_id'],
            $body['name'],
            $body['description'] ?? '',
            $body['amount'],
            $body['due_day'] ?? 15,
            isset($body['is_required']) ? (int)(bool)$body['is_required'] : 1,
        ]);
        Response::success(null, 'Thêm khoản thu thành công');
    }

    public function update($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        $allowed = ['name', 'description', 'amount', 'due_day', 'active', 'is_required'];
        $sets = []; $params = [];

        foreach ($allowed as $f) {
            if (isset($body[$f])) { $sets[] = "$f = ?"; $params[] = $body[$f]; }
        }
        if (empty($sets)) Response::error('Không có dữ liệu cập nhật');

        $params[] = $id;
        $params[] = $auth['school_id'];
        $stmt = $this->pdo->prepare("UPDATE fee_types SET " . implode(', ', $sets) . " WHERE id = ? AND school_id = ?");
        $stmt->execute($params);
        Response::success(null, 'Cập nhật thành công');
    }

    public function destroy($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system', 'staff'])) {
            Response::error('Không có quyền', 403);
        }
        $stmt = $this->pdo->prepare("UPDATE fee_types SET active = 0 WHERE id = ? AND school_id = ?");
        $stmt->execute([$id, $auth['school_id']]);
        Response::success(null, 'Đã xóa khoản thu');
    }
}
