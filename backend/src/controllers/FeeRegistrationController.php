<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class FeeRegistrationController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Phụ huynh: lấy danh mục phí (bắt buộc + tùy chọn) kèm trạng thái đăng ký
    public function catalog() {
        $auth = Auth::require();
        if ($auth['role'] !== 'parent') Response::error('Không có quyền', 403);

        $month = $_GET['month'] ?? date('m');
        $year  = $_GET['year']  ?? date('Y');

        // Lấy học sinh của phụ huynh
        $stmt = $this->pdo->prepare("SELECT id FROM students WHERE parent_id = ? AND status = 'active'");
        $stmt->execute([$auth['id']]);
        $students = $stmt->fetchAll();
        if (empty($students)) Response::success([]);

        $studentIds = array_column($students, 'id');
        $school_id = $this->getSchoolId($auth['id']);

        // Lấy tất cả fee_types của trường
        $stmt = $this->pdo->prepare("SELECT * FROM fee_types WHERE school_id = ? AND active = 1 ORDER BY is_required DESC, name");
        $stmt->execute([$school_id]);
        $feeTypes = $stmt->fetchAll();

        // Lấy trạng thái đăng ký và gán của từng học sinh
        $placeholders = implode(',', array_fill(0, count($studentIds), '?'));

        $regStmt = $this->pdo->prepare("
            SELECT student_id, fee_type_id, status
            FROM fee_registrations
            WHERE student_id IN ($placeholders) AND month = ? AND year = ?
        ");
        $regStmt->execute([...$studentIds, $month, $year]);
        $registrations = $regStmt->fetchAll();

        $assignedStmt = $this->pdo->prepare("
            SELECT student_id, fee_type_id
            FROM student_fees
            WHERE student_id IN ($placeholders) AND month = ? AND year = ?
        ");
        $assignedStmt->execute([...$studentIds, $month, $year]);
        $assigned = $assignedStmt->fetchAll();

        // Index để tra nhanh
        $regMap = [];
        foreach ($registrations as $r) {
            $regMap[$r['student_id']][$r['fee_type_id']] = $r['status'];
        }
        $assignedMap = [];
        foreach ($assigned as $a) {
            $assignedMap[$a['student_id']][$a['fee_type_id']] = true;
        }

        // Gắn trạng thái vào từng fee theo từng học sinh
        $result = [];
        foreach ($students as $s) {
            foreach ($feeTypes as $f) {
                $result[] = [
                    'fee_type_id'  => $f['id'],
                    'name'         => $f['name'],
                    'description'  => $f['description'],
                    'amount'       => $f['amount'],
                    'is_required'  => (bool)$f['is_required'],
                    'student_id'   => $s['id'],
                    'assigned'     => isset($assignedMap[$s['id']][$f['id']]),
                    'reg_status'   => $regMap[$s['id']][$f['id']] ?? null,
                ];
            }
        }

        Response::success($result);
    }

    // Phụ huynh: đăng ký dịch vụ tùy chọn
    public function register() {
        $auth = Auth::require();
        if ($auth['role'] !== 'parent') Response::error('Không có quyền', 403);

        $body = json_decode(file_get_contents('php://input'), true);
        $student_id  = $body['student_id']  ?? null;
        $fee_type_id = $body['fee_type_id']  ?? null;
        $month       = $body['month']        ?? date('m');
        $year        = $body['year']         ?? date('Y');
        $note        = $body['note']         ?? '';

        if (!$student_id || !$fee_type_id) Response::error('Thiếu thông tin');

        // Kiểm tra học sinh thuộc phụ huynh này
        $check = $this->pdo->prepare("SELECT id FROM students WHERE id = ? AND parent_id = ?");
        $check->execute([$student_id, $auth['id']]);
        if (!$check->fetch()) Response::error('Không có quyền với học sinh này', 403);

        // Kiểm tra fee_type có phải tùy chọn không
        $ftCheck = $this->pdo->prepare("SELECT id, name FROM fee_types WHERE id = ? AND is_required = 0");
        $ftCheck->execute([$fee_type_id]);
        $ft = $ftCheck->fetch();
        if (!$ft) Response::error('Chỉ có thể đăng ký khoản phí tùy chọn');

        // Kiểm tra đã gán chưa
        $assigned = $this->pdo->prepare("SELECT id FROM student_fees WHERE student_id = ? AND fee_type_id = ? AND month = ? AND year = ?");
        $assigned->execute([$student_id, $fee_type_id, $month, $year]);
        if ($assigned->fetch()) Response::error('Khoản phí này đã được gán cho học sinh');

        // Upsert đăng ký
        $stmt = $this->pdo->prepare("
            INSERT INTO fee_registrations (student_id, fee_type_id, month, year, note, status)
            VALUES (?, ?, ?, ?, ?, 'pending')
            ON DUPLICATE KEY UPDATE note = VALUES(note), status = 'pending'
        ");
        $stmt->execute([$student_id, $fee_type_id, $month, $year, $note]);

        // Thông báo cho nhân viên/admin trường
        $school_id = $this->getSchoolId($auth['id']);
        $staffStmt = $this->pdo->prepare("
            SELECT id FROM users WHERE school_id = ? AND role IN ('staff', 'admin_school') AND status = 'active'
        ");
        $staffStmt->execute([$school_id]);
        $staffList = $staffStmt->fetchAll();

        $notif = $this->pdo->prepare("
            INSERT INTO notifications (recipient_id, sender_id, title, message, notification_type)
            VALUES (?, ?, ?, ?, 'other')
        ");
        foreach ($staffList as $s) {
            $notif->execute([
                $s['id'],
                $auth['id'],
                'Yêu cầu đăng ký dịch vụ mới',
                "Phụ huynh vừa đăng ký dịch vụ \"{$ft['name']}\" tháng {$month}/{$year}. Vui lòng xem và duyệt.",
            ]);
        }

        Response::success(null, 'Đã gửi yêu cầu đăng ký. Nhân viên sẽ xác nhận sớm.');
    }

    // Phụ huynh: hủy đăng ký (chỉ khi còn pending)
    public function cancel() {
        $auth = Auth::require();
        if ($auth['role'] !== 'parent') Response::error('Không có quyền', 403);

        $body = json_decode(file_get_contents('php://input'), true);
        $student_id  = $body['student_id']  ?? null;
        $fee_type_id = $body['fee_type_id']  ?? null;
        $month       = $body['month']        ?? null;
        $year        = $body['year']         ?? null;

        $stmt = $this->pdo->prepare("
            DELETE FROM fee_registrations
            WHERE student_id = ? AND fee_type_id = ? AND month = ? AND year = ? AND status = 'pending'
        ");
        $stmt->execute([$student_id, $fee_type_id, $month, $year]);
        Response::success(null, 'Đã hủy đăng ký');
    }

    // Nhân viên: danh sách yêu cầu chờ duyệt
    public function pendingList() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['staff', 'admin_school'])) Response::error('Không có quyền', 403);

        $status = $_GET['status'] ?? 'pending';

        $stmt = $this->pdo->prepare("
            SELECT fr.*,
                s.full_name as student_name, c.name as class_name,
                ft.name as fee_name, ft.amount,
                u.full_name as parent_name, u.phone as parent_phone
            FROM fee_registrations fr
            JOIN students s ON fr.student_id = s.id
            JOIN classes c ON s.class_id = c.id
            JOIN fee_types ft ON fr.fee_type_id = ft.id
            JOIN users u ON s.parent_id = u.id
            WHERE s.school_id = ? AND fr.status = ?
            ORDER BY fr.created_at DESC
        ");
        $stmt->execute([$auth['school_id'], $status]);
        Response::success($stmt->fetchAll());
    }

    // Nhân viên: duyệt → tự động gán student_fees
    public function approve($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['staff', 'admin_school'])) Response::error('Không có quyền', 403);

        // Lấy thông tin đăng ký
        $stmt = $this->pdo->prepare("
            SELECT fr.*, ft.amount, ft.due_day
            FROM fee_registrations fr
            JOIN fee_types ft ON fr.fee_type_id = ft.id
            WHERE fr.id = ?
        ");
        $stmt->execute([$id]);
        $reg = $stmt->fetch();
        if (!$reg) Response::error('Không tìm thấy yêu cầu', 404);
        if ($reg['status'] !== 'pending') Response::error('Yêu cầu đã được xử lý rồi');

        // Gán student_fees
        $due_date = sprintf('%04d-%02d-%02d', $reg['year'], $reg['month'], $reg['due_day'] ?? 15);
        $insert = $this->pdo->prepare("
            INSERT INTO student_fees (student_id, fee_type_id, month, year, amount, due_date, status)
            VALUES (?, ?, ?, ?, ?, ?, 'pending')
            ON DUPLICATE KEY UPDATE amount = VALUES(amount)
        ");
        $insert->execute([$reg['student_id'], $reg['fee_type_id'], $reg['month'], $reg['year'], $reg['amount'], $due_date]);

        // Cập nhật trạng thái đăng ký
        $update = $this->pdo->prepare("UPDATE fee_registrations SET status = 'approved', reviewed_by = ?, reviewed_at = NOW() WHERE id = ?");
        $update->execute([$auth['id'], $id]);

        // Thông báo cho phụ huynh
        $parentStmt = $this->pdo->prepare("SELECT parent_id FROM students WHERE id = ?");
        $parentStmt->execute([$reg['student_id']]);
        $parent = $parentStmt->fetch();
        if ($parent) {
            $ftStmt = $this->pdo->prepare("SELECT name FROM fee_types WHERE id = ?");
            $ftStmt->execute([$reg['fee_type_id']]);
            $ft = $ftStmt->fetch();
            $notif = $this->pdo->prepare("
                INSERT INTO notifications (recipient_id, sender_id, title, message, notification_type)
                VALUES (?, ?, ?, ?, 'payment_reminder')
            ");
            $notif->execute([
                $parent['parent_id'],
                $auth['id'],
                'Yêu cầu đăng ký đã được duyệt',
                "Dịch vụ \"{$ft['name']}\" tháng {$reg['month']}/{$reg['year']} đã được xác nhận. Vui lòng thanh toán trước hạn.",
            ]);
        }

        Response::success(null, 'Đã duyệt và gán khoản phí thành công');
    }

    // Nhân viên: từ chối
    public function reject($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['staff', 'admin_school'])) Response::error('Không có quyền', 403);

        $body = json_decode(file_get_contents('php://input'), true);
        $stmt = $this->pdo->prepare("UPDATE fee_registrations SET status = 'rejected', reviewed_by = ?, reviewed_at = NOW(), note = CONCAT(COALESCE(note,''), ' [Từ chối: ', ?, ']') WHERE id = ? AND status = 'pending'");
        $stmt->execute([$auth['id'], $body['reason'] ?? '', $id]);

        // Thông báo phụ huynh
        $reg = $this->pdo->prepare("SELECT fr.student_id, fr.fee_type_id, fr.month, fr.year FROM fee_registrations fr WHERE fr.id = ?");
        $reg->execute([$id]);
        $r = $reg->fetch();
        if ($r) {
            $parentStmt = $this->pdo->prepare("SELECT parent_id FROM students WHERE id = ?");
            $parentStmt->execute([$r['student_id']]);
            $parent = $parentStmt->fetch();
            if ($parent) {
                $ftStmt = $this->pdo->prepare("SELECT name FROM fee_types WHERE id = ?");
                $ftStmt->execute([$r['fee_type_id']]);
                $ft = $ftStmt->fetch();
                $notif = $this->pdo->prepare("
                    INSERT INTO notifications (recipient_id, sender_id, title, message, notification_type)
                    VALUES (?, ?, ?, ?, 'other')
                ");
                $notif->execute([
                    $parent['parent_id'],
                    $auth['id'],
                    'Yêu cầu đăng ký không được duyệt',
                    "Đăng ký dịch vụ \"{$ft['name']}\" tháng {$r['month']}/{$r['year']} đã bị từ chối. Liên hệ nhà trường để biết thêm.",
                ]);
            }
        }

        Response::success(null, 'Đã từ chối yêu cầu');
    }

    private function getSchoolId($user_id) {
        $stmt = $this->pdo->prepare("SELECT school_id FROM users WHERE id = ?");
        $stmt->execute([$user_id]);
        $u = $stmt->fetch();
        return $u['school_id'] ?? null;
    }
}
