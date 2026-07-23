<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class StudentFeeController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Danh sách khoản thu đã gán (có thể filter theo tháng/năm)
    public function index() {
        $auth = Auth::require();
        $month = $_GET['month'] ?? date('m');
        $year  = $_GET['year']  ?? date('Y');

        $stmt = $this->pdo->prepare("
            SELECT sf.*, s.full_name as student_name, c.name as class_name,
                ft.name as fee_name
            FROM student_fees sf
            JOIN students s ON sf.student_id = s.id
            JOIN classes c ON s.class_id = c.id
            JOIN fee_types ft ON sf.fee_type_id = ft.id
            WHERE s.school_id = ? AND sf.month = ? AND sf.year = ?
            ORDER BY c.name, s.full_name, ft.name
        ");
        $stmt->execute([$auth['school_id'], $month, $year]);
        Response::success($stmt->fetchAll());
    }

    // Gán khoản thu cho 1 học sinh
    public function store() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        if (!($body['student_id'] ?? '') || !($body['fee_type_id'] ?? '') ||
            !($body['month'] ?? '') || !($body['year'] ?? '')) {
            Response::error('Thiếu thông tin bắt buộc');
        }

        // Lấy amount từ fee_types nếu không truyền
        if (!($body['amount'] ?? '')) {
            $stmt = $this->pdo->prepare("SELECT amount FROM fee_types WHERE id = ?");
            $stmt->execute([$body['fee_type_id']]);
            $ft = $stmt->fetch();
            if (!$ft) Response::error('Khoản thu không tồn tại', 404);
            $body['amount'] = $ft['amount'];
        }

        $due_day = $body['due_day'] ?? 15;
        $due_date = sprintf('%04d-%02d-%02d', $body['year'], $body['month'], $due_day);

        $stmt = $this->pdo->prepare("
            INSERT INTO student_fees (student_id, fee_type_id, month, year, amount, due_date, status)
            VALUES (?, ?, ?, ?, ?, ?, 'pending')
            ON DUPLICATE KEY UPDATE amount = VALUES(amount), due_date = VALUES(due_date)
        ");
        $stmt->execute([
            $body['student_id'],
            $body['fee_type_id'],
            $body['month'],
            $body['year'],
            $body['amount'],
            $due_date,
        ]);
        Response::success(null, 'Gán khoản thu thành công');
    }

    // Gán hàng loạt cho tất cả học sinh trong trường theo tháng
    public function bulkAssign() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        $month = $body['month'] ?? date('m');
        $year  = $body['year']  ?? date('Y');
        $fee_type_ids = $body['fee_type_ids'] ?? [];
        $class_id = $body['class_id'] ?? null; // null = tất cả lớp

        if (empty($fee_type_ids)) Response::error('Chưa chọn khoản thu');

        // Lấy học sinh theo lớp hoặc toàn trường
        if ($class_id) {
            $stmt = $this->pdo->prepare("SELECT id FROM students WHERE school_id = ? AND class_id = ? AND status = 'active'");
            $stmt->execute([$auth['school_id'], $class_id]);
        } else {
            $stmt = $this->pdo->prepare("SELECT id FROM students WHERE school_id = ? AND status = 'active'");
            $stmt->execute([$auth['school_id']]);
        }
        $students = $stmt->fetchAll();

        // Lấy amount của từng fee_type
        $placeholders = implode(',', array_fill(0, count($fee_type_ids), '?'));
        $stmt = $this->pdo->prepare("SELECT id, amount, due_day FROM fee_types WHERE id IN ($placeholders)");
        $stmt->execute($fee_type_ids);
        $feeTypes = $stmt->fetchAll();

        $count = 0;
        $insert = $this->pdo->prepare("
            INSERT INTO student_fees (student_id, fee_type_id, month, year, amount, due_date, status)
            VALUES (?, ?, ?, ?, ?, ?, 'pending')
            ON DUPLICATE KEY UPDATE amount = VALUES(amount)
        ");

        foreach ($students as $student) {
            foreach ($feeTypes as $ft) {
                $due_date = sprintf('%04d-%02d-%02d', $year, $month, $ft['due_day'] ?? 15);
                $insert->execute([$student['id'], $ft['id'], $month, $year, $ft['amount'], $due_date]);
                $count++;
            }
        }

        // Gửi thông báo nhắc phụ huynh đóng phí TRƯỚC khi response
        try {
            $parentStmt = $this->pdo->prepare("
                SELECT DISTINCT s.parent_id, u.full_name as parent_name
                FROM students s
                JOIN users u ON s.parent_id = u.id
                WHERE s.school_id = ? AND s.status = 'active' AND s.parent_id IS NOT NULL
            ");
            $parentStmt->execute([$auth['school_id']]);
            $parents = $parentStmt->fetchAll();

            $notif = $this->pdo->prepare("
                INSERT INTO notifications (recipient_id, sender_id, title, message, notification_type)
                VALUES (?, ?, ?, ?, 'payment_reminder')
            ");
            foreach ($parents as $parent) {
                $notif->execute([
                    $parent['parent_id'],
                    $auth['id'],
                    "Thông báo học phí tháng {$month}/{$year}",
                    "Nhà trường đã tạo khoản thu học phí tháng {$month}/{$year}. Vui lòng đóng phí trước hạn.",
                ]);
            }
        } catch (\Exception $e) { /* không block */ }

        Response::success(['assigned' => $count], "Đã gán " . count($fee_type_ids) . " khoản phí cho " . count($students) . " học sinh (tổng $count bản ghi)");
    }

    // Cập nhật trạng thái (staff đánh dấu đã thu tiền mặt)
    public function update($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        $allowed = ['status', 'amount', 'notes'];
        $sets = []; $params = [];

        foreach ($allowed as $f) {
            if (array_key_exists($f, $body)) { $sets[] = "$f = ?"; $params[] = $body[$f]; }
        }
        if (empty($sets)) Response::error('Không có dữ liệu');

        $params[] = $id;
        $stmt = $this->pdo->prepare("UPDATE student_fees SET " . implode(', ', $sets) . " WHERE id = ?");
        $stmt->execute($params);

        // Khi đánh dấu paid → tạo bản ghi payments để phụ huynh thấy lịch sử
        if (($body['status'] ?? '') === 'paid') {
            // Lấy thông tin student_fee
            $sf = $this->pdo->prepare("
                SELECT sf.amount, s.parent_id
                FROM student_fees sf
                JOIN students s ON sf.student_id = s.id
                WHERE sf.id = ?
            ");
            $sf->execute([$id]);
            $sfRow = $sf->fetch();

            if ($sfRow && $sfRow['parent_id']) {
                $txnId = 'TXN-' . strtoupper(uniqid());
                $method = $body['payment_method'] ?? 'cash';
                $pay = $this->pdo->prepare("
                    INSERT INTO payments (transaction_id, student_fee_id, parent_id, amount, payment_method, status, confirmed_by, confirmed_at)
                    VALUES (?, ?, ?, ?, ?, 'confirmed', ?, NOW())
                    ON DUPLICATE KEY UPDATE status = 'confirmed'
                ");
                $pay->execute([
                    $txnId,
                    $id,
                    $sfRow['parent_id'],
                    $sfRow['amount'],
                    $method,
                    $auth['id'],
                ]);
            }
        }

        Response::success(null, 'Cập nhật thành công');
    }
}
