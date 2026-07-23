<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class ParentController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Danh sách con của phụ huynh
    public function children() {
        $auth = Auth::require();
        $stmt = $this->pdo->prepare("
            SELECT s.*, c.name as class_name, u.full_name as teacher_name, u.phone as teacher_phone
            FROM students s
            LEFT JOIN classes c ON s.class_id = c.id
            LEFT JOIN users u ON c.teacher_id = u.id
            WHERE s.parent_id = ? AND s.status = 'active'
            ORDER BY s.full_name
        ");
        $stmt->execute([$auth['id']]);
        Response::success($stmt->fetchAll());
    }

    // Khoản phí của từng con (pending + overdue)
    public function fees() {
        $auth = Auth::require();
        $stmt = $this->pdo->prepare("
            SELECT sf.*, s.full_name as student_name, ft.name as fee_name, c.name as class_name
            FROM student_fees sf
            JOIN students s ON sf.student_id = s.id
            JOIN fee_types ft ON sf.fee_type_id = ft.id
            JOIN classes c ON s.class_id = c.id
            WHERE s.parent_id = ?
            ORDER BY sf.year DESC, sf.month DESC, s.full_name
        ");
        $stmt->execute([$auth['id']]);
        Response::success($stmt->fetchAll());
    }

    // Lịch sử thanh toán
    public function payments() {
        $auth = Auth::require();
        // Lấy theo parent_id trên payments HOẶC học sinh thuộc phụ huynh này
        // Trường hợp nhân viên thu tiền mặt trực tiếp, parent_id trong payments
        // có thể không khớp nếu dữ liệu được tạo qua luồng khác
        $stmt = $this->pdo->prepare("
            SELECT p.*, s.full_name as student_name, ft.name as fee_name,
                sf.month, sf.year
            FROM payments p
            JOIN student_fees sf ON p.student_fee_id = sf.id
            JOIN students s ON sf.student_id = s.id
            JOIN fee_types ft ON sf.fee_type_id = ft.id
            WHERE s.parent_id = ?
            ORDER BY p.payment_date DESC
        ");
        $stmt->execute([$auth['id']]);
        Response::success($stmt->fetchAll());
    }

    // Điểm danh của con
    public function attendance() {
        $auth = Auth::require();
        $student_id = $_GET['student_id'] ?? null;

        $query = "
            SELECT a.*, s.full_name as student_name
            FROM attendance a
            JOIN students s ON a.student_id = s.id
            WHERE s.parent_id = ?
        ";
        $params = [$auth['id']];

        if ($student_id) {
            $query .= " AND a.student_id = ?";
            $params[] = $student_id;
        }

        $query .= " ORDER BY a.attendance_date DESC LIMIT 30";
        $stmt = $this->pdo->prepare($query);
        $stmt->execute($params);
        Response::success($stmt->fetchAll());
    }

    // Thông báo
    public function notifications() {
        $auth = Auth::require();
        $stmt = $this->pdo->prepare("
            SELECT * FROM notifications
            WHERE recipient_id = ?
            ORDER BY created_at DESC
            LIMIT 20
        ");
        $stmt->execute([$auth['id']]);
        Response::success($stmt->fetchAll());
    }

    // Cập nhật thông tin phụ huynh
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
        $stmt = $this->pdo->prepare("UPDATE users SET " . implode(', ', $sets) . " WHERE id = ?");
        $stmt->execute($params);
        Response::success(null, 'Cập nhật thông tin thành công');
    }
}
