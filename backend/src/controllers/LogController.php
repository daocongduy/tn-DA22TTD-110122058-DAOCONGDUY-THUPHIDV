<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class LogController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Tổng hợp hoạt động thực từ database
    public function index() {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $logs = [];

        // 1. Thanh toán được xác nhận
        $stmt = $this->pdo->query("
            SELECT
                p.confirmed_at as time,
                u_staff.full_name as actor,
                'Xác nhận thanh toán' as action,
                CONCAT('Xác nhận thanh toán ', ft.name, ' T', sf.month, '/', sf.year,
                    ' của ', s.full_name, ' — ', FORMAT(p.amount, 0), 'đ') as content,
                sc.name as school_name
            FROM payments p
            JOIN student_fees sf ON p.student_fee_id = sf.id
            JOIN students s ON sf.student_id = s.id
            JOIN fee_types ft ON sf.fee_type_id = ft.id
            JOIN schools sc ON s.school_id = sc.id
            LEFT JOIN users u_staff ON p.confirmed_by = u_staff.id
            WHERE p.status = 'confirmed' AND p.confirmed_at IS NOT NULL
            ORDER BY p.confirmed_at DESC
            LIMIT 30
        ");
        foreach ($stmt->fetchAll() as $r) {
            $logs[] = $r;
        }

        // 2. Thanh toán mới (phụ huynh gửi)
        $stmt = $this->pdo->query("
            SELECT
                p.created_at as time,
                u_parent.full_name as actor,
                'Gửi thanh toán' as action,
                CONCAT('Phụ huynh gửi thanh toán ', ft.name, ' T', sf.month, '/', sf.year,
                    ' cho ', s.full_name, ' — ', FORMAT(p.amount, 0), 'đ') as content,
                sc.name as school_name
            FROM payments p
            JOIN student_fees sf ON p.student_fee_id = sf.id
            JOIN students s ON sf.student_id = s.id
            JOIN fee_types ft ON sf.fee_type_id = ft.id
            JOIN schools sc ON s.school_id = sc.id
            JOIN users u_parent ON p.parent_id = u_parent.id
            ORDER BY p.created_at DESC
            LIMIT 30
        ");
        foreach ($stmt->fetchAll() as $r) {
            $logs[] = $r;
        }

        // 3. Học sinh mới được thêm vào
        $stmt = $this->pdo->query("
            SELECT
                s.created_at as time,
                sc.name as actor,
                'Thêm học sinh' as action,
                CONCAT('Thêm học sinh mới: ', s.full_name, ' — Lớp ', c.name) as content,
                sc.name as school_name
            FROM students s
            JOIN classes c ON s.class_id = c.id
            JOIN schools sc ON s.school_id = sc.id
            ORDER BY s.created_at DESC
            LIMIT 20
        ");
        foreach ($stmt->fetchAll() as $r) {
            $logs[] = $r;
        }

        // 4. Trường mới được tạo
        $stmt = $this->pdo->query("
            SELECT
                sc.created_at as time,
                'Admin Hệ thống' as actor,
                'Thêm trường' as action,
                CONCAT('Tạo trường mới: ', sc.name, ' (', sc.code, ')') as content,
                sc.name as school_name
            FROM schools sc
            ORDER BY sc.created_at DESC
            LIMIT 10
        ");
        foreach ($stmt->fetchAll() as $r) {
            $logs[] = $r;
        }

        // 5. Người dùng mới
        $stmt = $this->pdo->query("
            SELECT
                u.created_at as time,
                COALESCE(s.name, 'Hệ thống') as actor,
                'Thêm người dùng' as action,
                CONCAT('Tạo tài khoản: ', u.full_name, ' (', u.role, ')') as content,
                COALESCE(s.name, 'Hệ thống') as school_name
            FROM users u
            LEFT JOIN schools s ON u.school_id = s.id
            ORDER BY u.created_at DESC
            LIMIT 20
        ");
        foreach ($stmt->fetchAll() as $r) {
            $logs[] = $r;
        }

        // 6. Gán khoản thu (student_fees mới)
        $stmt = $this->pdo->query("
            SELECT
                sf.created_at as time,
                sc.name as actor,
                'Gán khoản thu' as action,
                CONCAT('Gán ', ft.name, ' T', sf.month, '/', sf.year,
                    ' cho ', s.full_name, ' — ', FORMAT(sf.amount, 0), 'đ') as content,
                sc.name as school_name
            FROM student_fees sf
            JOIN students s ON sf.student_id = s.id
            JOIN fee_types ft ON sf.fee_type_id = ft.id
            JOIN schools sc ON s.school_id = sc.id
            ORDER BY sf.created_at DESC
            LIMIT 30
        ");
        foreach ($stmt->fetchAll() as $r) {
            $logs[] = $r;
        }

        // 7. Thông báo được gửi
        $stmt = $this->pdo->query("
            SELECT
                n.created_at as time,
                COALESCE(u.full_name, 'Hệ thống') as actor,
                'Gửi thông báo' as action,
                CONCAT('Gửi thông báo: ', n.title) as content,
                COALESCE(s.name, 'Hệ thống') as school_name
            FROM notifications n
            LEFT JOIN users u ON n.sender_id = u.id
            LEFT JOIN schools s ON u.school_id = s.id
            ORDER BY n.created_at DESC
            LIMIT 20
        ");
        foreach ($stmt->fetchAll() as $r) {
            $logs[] = $r;
        }

        // Sắp xếp tất cả theo thời gian mới nhất
        usort($logs, fn($a, $b) => strtotime($b['time']) - strtotime($a['time']));

        // Giới hạn 100 bản ghi
        $logs = array_slice($logs, 0, 100);

        // Thêm id
        foreach ($logs as $i => &$log) {
            $log['id'] = $i + 1;
        }

        Response::success($logs);
    }

    // Thống kê nhanh
    public function stats() {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $today = date('Y-m-d');

        $stmt = $this->pdo->query("SELECT COUNT(*) as c FROM payments WHERE DATE(created_at) = '$today'");
        $todayPayments = $stmt->fetch()['c'];

        $stmt = $this->pdo->query("SELECT COUNT(*) as c FROM students WHERE DATE(created_at) = '$today'");
        $todayStudents = $stmt->fetch()['c'];

        $stmt = $this->pdo->query("SELECT COUNT(*) as c FROM users WHERE DATE(created_at) = '$today'");
        $todayUsers = $stmt->fetch()['c'];

        $stmt = $this->pdo->query("SELECT COUNT(*) as c FROM payments WHERE status = 'confirmed' AND DATE(confirmed_at) = '$today'");
        $todayConfirmed = $stmt->fetch()['c'];

        Response::success([
            'today_payments'  => (int)$todayPayments,
            'today_students'  => (int)$todayStudents,
            'today_users'     => (int)$todayUsers,
            'today_confirmed' => (int)$todayConfirmed,
        ]);
    }
}
