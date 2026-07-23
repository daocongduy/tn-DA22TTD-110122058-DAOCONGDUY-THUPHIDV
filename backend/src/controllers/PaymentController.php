<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';
require_once __DIR__ . '/../models/Payment.php';

class PaymentController {
    private $model;

    public function __construct($pdo) {
        $this->model = new Payment($pdo);
    }

    public function index() {
        $auth = Auth::require();

        if ($auth['role'] === 'parent') {
            $data = $this->model->getPaymentsByParent($auth['id']);
        } elseif (in_array($auth['role'], ['admin_school', 'staff'])) {
            $data = $this->model->getPaymentsBySchool($auth['school_id']);
        } else {
            Response::error('Không có quyền', 403);
        }

        Response::success($data);
    }

    public function store() {
        $auth = Auth::require();
        $body = json_decode(file_get_contents('php://input'), true);
        $body['parent_id'] = $auth['id'];

        if (!($body['student_fee_id'] ?? '') || !($body['amount'] ?? '')) {
            Response::error('Thiếu thông tin thanh toán');
        }

        $ok = $this->model->createPayment($body);
        if (!$ok) Response::error('Tạo thanh toán thất bại', 500);

        // Gửi thông báo cho staff/admin_school của trường
        try {
            // Lấy school_id từ student_fee
            $stmt = $this->model->getPdo()->prepare("
                SELECT s.school_id, s.full_name as student_name, ft.name as fee_name
                FROM student_fees sf
                JOIN students s ON sf.student_id = s.id
                JOIN fee_types ft ON sf.fee_type_id = ft.id
                WHERE sf.id = ?
            ");
            $stmt->execute([$body['student_fee_id']]);
            $info = $stmt->fetch();

            if ($info) {
                // Lấy danh sách staff của trường
                $stmt2 = $this->model->getPdo()->prepare("
                    SELECT id FROM users WHERE school_id = ? AND role IN ('staff','admin_school') AND status = 'active'
                ");
                $stmt2->execute([$info['school_id']]);
                $staffList = $stmt2->fetchAll();

                $notifStmt = $this->model->getPdo()->prepare("
                    INSERT INTO notifications (recipient_id, sender_id, title, message, notification_type)
                    VALUES (?, ?, ?, ?, 'payment_confirmed')
                ");
                foreach ($staffList as $staff) {
                    $notifStmt->execute([
                        $staff['id'],
                        $auth['id'],
                        'Phụ huynh gửi thanh toán',
                        "Phụ huynh đã gửi thanh toán {$info['fee_name']} cho học sinh {$info['student_name']}. Vui lòng xác nhận.",
                    ]);
                }
            }
        } catch (\Exception $e) { /* không block nếu notify lỗi */ }

        Response::success(null, 'Gửi thanh toán thành công');
    }

    public function confirm($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $ok = $this->model->confirmPayment($id, $auth['id']);
        if (!$ok) Response::error('Xác nhận thất bại', 500);

        // Gửi thông báo cho phụ huynh
        try {
            $pdo = $this->model->getPdo();
            $stmt = $pdo->prepare("
                SELECT p.parent_id, p.amount, s.full_name as student_name, ft.name as fee_name
                FROM payments p
                JOIN student_fees sf ON p.student_fee_id = sf.id
                JOIN students s ON sf.student_id = s.id
                JOIN fee_types ft ON sf.fee_type_id = ft.id
                WHERE p.id = ?
            ");
            $stmt->execute([$id]);
            $info = $stmt->fetch();

            if ($info) {
                $amount = number_format($info['amount'], 0, ',', '.');
                $notif = $pdo->prepare("
                    INSERT INTO notifications (recipient_id, sender_id, title, message, notification_type)
                    VALUES (?, ?, ?, ?, 'payment_confirmed')
                ");
                $notif->execute([
                    $info['parent_id'],
                    $auth['id'],
                    'Thanh toán đã được xác nhận',
                    "Thanh toán {$info['fee_name']} cho học sinh {$info['student_name']} số tiền {$amount}đ đã được xác nhận thành công.",
                ]);
            }
        } catch (\Exception $e) { /* không block */ }

        Response::success(null, 'Xác nhận thanh toán thành công');
    }

    public function reject($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $ok = $this->model->rejectPayment($id);
        if (!$ok) Response::error('Từ chối thất bại', 500);
        Response::success(null, 'Đã từ chối thanh toán');
    }

    public function stats() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff', 'admin_system'])) {
            Response::error('Không có quyền', 403);
        }

        $year  = $_GET['year']  ?? date('Y');
        $month = $_GET['month'] ?? date('m');
        $data  = $this->model->getPaymentStats($auth['school_id'], $year, $month);
        Response::success($data);
    }
}
