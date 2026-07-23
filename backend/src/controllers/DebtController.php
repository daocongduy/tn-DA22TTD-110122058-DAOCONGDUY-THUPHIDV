<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class DebtController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Danh sách học sinh có công nợ
    public function index() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $stmt = $this->pdo->prepare("
            SELECT
                s.id as student_id,
                s.full_name as student_name,
                s.code as student_code,
                c.name as class_name,
                u.full_name as parent_name,
                u.phone as parent_phone,
                u.email as parent_email,
                u.id as parent_id,
                COUNT(sf.id) as debt_count,
                COALESCE(SUM(sf.amount), 0) as total_debt,
                MIN(sf.due_date) as oldest_due,
                DATEDIFF(NOW(), MIN(sf.due_date)) as days_overdue,
                GROUP_CONCAT(CONCAT(ft.name, ' T', sf.month, '/', sf.year) ORDER BY sf.due_date SEPARATOR ', ') as fee_details
            FROM students s
            JOIN classes c ON s.class_id = c.id
            JOIN users u ON s.parent_id = u.id
            JOIN student_fees sf ON sf.student_id = s.id
            JOIN fee_types ft ON sf.fee_type_id = ft.id
            WHERE s.school_id = ?
              AND s.status = 'active'
              AND sf.status IN ('pending', 'overdue')
            GROUP BY s.id, s.full_name, s.code, c.name, u.full_name, u.phone, u.email, u.id
            ORDER BY total_debt DESC
        ");
        $stmt->execute([$auth['school_id']]);
        Response::success($stmt->fetchAll());
    }

    // Gửi nhắc nhở cho 1 phụ huynh
    public function remind($parent_id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        // Lấy thông tin công nợ
        $stmt = $this->pdo->prepare("
            SELECT u.full_name as parent_name,
                COALESCE(SUM(sf.amount), 0) as total_debt
            FROM users u
            JOIN students s ON s.parent_id = u.id
            JOIN student_fees sf ON sf.student_id = s.id
            WHERE u.id = ? AND s.school_id = ? AND sf.status IN ('pending','overdue')
        ");
        $stmt->execute([$parent_id, $auth['school_id']]);
        $info = $stmt->fetch();

        if (!$info || $info['total_debt'] == 0) {
            Response::error('Phụ huynh này không có công nợ');
        }

        // Tạo thông báo trong DB
        $stmt = $this->pdo->prepare("
            INSERT INTO notifications (recipient_id, sender_id, title, message, notification_type)
            VALUES (?, ?, ?, ?, 'payment_reminder')
        ");
        $amount = number_format($info['total_debt'], 0, ',', '.');
        $stmt->execute([
            $parent_id,
            $auth['id'],
            'Nhắc nhở thanh toán học phí',
            "Kính gửi phụ huynh {$info['parent_name']}, bạn hiện có công nợ {$amount}đ. Vui lòng thanh toán trước hạn để tránh phát sinh phí trễ hạn.",
        ]);

        Response::success(null, 'Đã gửi nhắc nhở');
    }

    // Gửi nhắc nhở hàng loạt cho tất cả phụ huynh có công nợ
    public function remindAll() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $stmt = $this->pdo->prepare("
            SELECT DISTINCT u.id as parent_id, u.full_name as parent_name,
                COALESCE(SUM(sf.amount), 0) as total_debt
            FROM users u
            JOIN students s ON s.parent_id = u.id
            JOIN student_fees sf ON sf.student_id = s.id
            WHERE s.school_id = ? AND sf.status IN ('pending','overdue')
            GROUP BY u.id, u.full_name
            HAVING total_debt > 0
        ");
        $stmt->execute([$auth['school_id']]);
        $parents = $stmt->fetchAll();

        $insert = $this->pdo->prepare("
            INSERT INTO notifications (recipient_id, sender_id, title, message, notification_type)
            VALUES (?, ?, ?, ?, 'payment_reminder')
        ");

        foreach ($parents as $p) {
            $amount = number_format($p['total_debt'], 0, ',', '.');
            $insert->execute([
                $p['parent_id'],
                $auth['id'],
                'Nhắc nhở thanh toán học phí',
                "Kính gửi phụ huynh {$p['parent_name']}, bạn hiện có công nợ {$amount}đ. Vui lòng thanh toán trước hạn.",
            ]);
        }

        Response::success(['sent' => count($parents)], 'Đã gửi nhắc nhở cho ' . count($parents) . ' phụ huynh');
    }
}
