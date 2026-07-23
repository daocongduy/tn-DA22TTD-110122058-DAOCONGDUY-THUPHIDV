<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class DashboardController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function school() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $school_id = $auth['school_id'];

        // Tổng học sinh
        $stmt = $this->pdo->prepare("SELECT COUNT(*) as total FROM students WHERE school_id = ? AND status = 'active'");
        $stmt->execute([$school_id]);
        $totalStudents = $stmt->fetch()['total'];

        // Tổng lớp
        $stmt = $this->pdo->prepare("SELECT COUNT(*) as total FROM classes WHERE school_id = ? AND active = 1");
        $stmt->execute([$school_id]);
        $totalClasses = $stmt->fetch()['total'];

        // Tổng nhân viên
        $stmt = $this->pdo->prepare("SELECT COUNT(*) as total FROM users WHERE school_id = ? AND role IN ('staff','admin_school') AND status = 'active'");
        $stmt->execute([$school_id]);
        $totalStaff = $stmt->fetch()['total'];

        // Doanh thu tháng này
        $stmt = $this->pdo->prepare("
            SELECT COALESCE(SUM(p.amount), 0) as revenue
            FROM payments p
            JOIN student_fees sf ON p.student_fee_id = sf.id
            JOIN students s ON sf.student_id = s.id
            WHERE s.school_id = ? AND p.status = 'confirmed'
            AND MONTH(p.payment_date) = MONTH(NOW()) AND YEAR(p.payment_date) = YEAR(NOW())
        ");
        $stmt->execute([$school_id]);
        $monthRevenue = $stmt->fetch()['revenue'];

        // Công nợ
        $stmt = $this->pdo->prepare("
            SELECT COALESCE(SUM(sf.amount), 0) as debt
            FROM student_fees sf
            JOIN students s ON sf.student_id = s.id
            WHERE s.school_id = ? AND sf.status IN ('pending', 'overdue')
        ");
        $stmt->execute([$school_id]);
        $totalDebt = $stmt->fetch()['debt'];

        // Thống kê theo lớp
        $stmt = $this->pdo->prepare("
            SELECT c.name as className,
                COUNT(DISTINCT s.id) as students,
                COALESCE(SUM(CASE WHEN sf.status = 'paid' THEN sf.amount ELSE 0 END), 0) as revenue,
                COALESCE(SUM(CASE WHEN sf.status IN ('pending','overdue') THEN sf.amount ELSE 0 END), 0) as debt
            FROM classes c
            LEFT JOIN students s ON s.class_id = c.id AND s.status = 'active'
            LEFT JOIN student_fees sf ON sf.student_id = s.id
                AND MONTH(sf.due_date) = MONTH(NOW()) AND YEAR(sf.due_date) = YEAR(NOW())
            WHERE c.school_id = ?
            GROUP BY c.id, c.name
            ORDER BY c.name
        ");
        $stmt->execute([$school_id]);
        $classSummary = $stmt->fetchAll();

        // Doanh thu 6 tháng gần nhất
        $stmt = $this->pdo->prepare("
            SELECT DATE_FORMAT(p.payment_date, '%m/%Y') as month,
                SUM(CASE WHEN p.status = 'confirmed' THEN p.amount ELSE 0 END) as revenue
            FROM payments p
            JOIN student_fees sf ON p.student_fee_id = sf.id
            JOIN students s ON sf.student_id = s.id
            WHERE s.school_id = ? AND p.payment_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
            GROUP BY DATE_FORMAT(p.payment_date, '%Y-%m')
            ORDER BY DATE_FORMAT(p.payment_date, '%Y-%m')
        ");
        $stmt->execute([$school_id]);
        $monthlyRevenue = $stmt->fetchAll();

        Response::success([
            'totalStudents'  => (int)$totalStudents,
            'totalClasses'   => (int)$totalClasses,
            'totalStaff'     => (int)$totalStaff,
            'monthRevenue'   => (float)$monthRevenue,
            'totalDebt'      => (float)$totalDebt,
            'classSummary'   => $classSummary,
            'monthlyRevenue' => $monthlyRevenue,
        ]);
    }

    public function system() {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') {
            Response::error('Không có quyền', 403);
        }

        // Tổng trường
        $stmt = $this->pdo->query("SELECT COUNT(*) as total FROM schools WHERE active = 1");
        $totalSchools = (int)$stmt->fetch()['total'];

        // Tổng học sinh
        $stmt = $this->pdo->query("SELECT COUNT(*) as total FROM students WHERE status = 'active'");
        $totalStudents = (int)$stmt->fetch()['total'];

        // Tổng doanh thu tháng này
        $stmt = $this->pdo->query("
            SELECT COALESCE(SUM(amount), 0) as revenue FROM payments
            WHERE status = 'confirmed'
            AND MONTH(payment_date) = MONTH(NOW()) AND YEAR(payment_date) = YEAR(NOW())
        ");
        $monthRevenue = (float)$stmt->fetch()['revenue'];

        // Tổng công nợ toàn hệ thống
        $stmt = $this->pdo->query("
            SELECT COALESCE(SUM(amount), 0) as debt FROM student_fees
            WHERE status IN ('pending', 'overdue')
        ");
        $totalDebt = (float)$stmt->fetch()['debt'];

        // Thống kê từng trường
        $stmt = $this->pdo->query("
            SELECT
                s.id,
                s.name as schoolName,
                s.code as schoolCode,
                s.address,
                COUNT(DISTINCT st.id) as students,
                COUNT(DISTINCT c.id) as classes,
                COALESCE(SUM(CASE WHEN p.status = 'confirmed'
                    AND MONTH(p.payment_date) = MONTH(NOW())
                    AND YEAR(p.payment_date) = YEAR(NOW())
                    THEN p.amount ELSE 0 END), 0) as monthRevenue,
                COALESCE(SUM(CASE WHEN sf.status IN ('pending','overdue') THEN sf.amount ELSE 0 END), 0) as debt
            FROM schools s
            LEFT JOIN students st ON st.school_id = s.id AND st.status = 'active'
            LEFT JOIN classes c ON c.school_id = s.id AND c.active = 1
            LEFT JOIN student_fees sf ON sf.student_id = st.id
            LEFT JOIN payments p ON p.student_fee_id = sf.id
            WHERE s.active = 1
            GROUP BY s.id, s.name, s.code, s.address
            ORDER BY s.name
        ");
        $schoolStats = $stmt->fetchAll();

        // Doanh thu 6 tháng gần nhất toàn hệ thống
        $stmt = $this->pdo->query("
            SELECT
                DATE_FORMAT(payment_date, '%m/%Y') as month,
                DATE_FORMAT(payment_date, '%Y-%m') as monthKey,
                COALESCE(SUM(amount), 0) as revenue
            FROM payments
            WHERE status = 'confirmed'
            AND payment_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
            GROUP BY DATE_FORMAT(payment_date, '%Y-%m')
            ORDER BY monthKey
        ");
        $monthlyRevenue = $stmt->fetchAll();

        // Thống kê theo lớp toàn hệ thống
        $stmt = $this->pdo->query("
            SELECT
                CONCAT(s.name, ' - ', c.name) as className,
                s.name as schoolName,
                COUNT(DISTINCT st.id) as students,
                COALESCE(SUM(CASE WHEN sf.status = 'paid' THEN sf.amount ELSE 0 END), 0) as revenue,
                COALESCE(SUM(CASE WHEN sf.status IN ('pending','overdue') THEN sf.amount ELSE 0 END), 0) as debt
            FROM classes c
            JOIN schools s ON c.school_id = s.id
            LEFT JOIN students st ON st.class_id = c.id AND st.status = 'active'
            LEFT JOIN student_fees sf ON sf.student_id = st.id
                AND MONTH(sf.due_date) = MONTH(NOW()) AND YEAR(sf.due_date) = YEAR(NOW())
            WHERE s.active = 1 AND c.active = 1
            GROUP BY c.id, c.name, s.name
            ORDER BY s.name, c.name
        ");
        $classSummary = $stmt->fetchAll();

        // Top 5 trường doanh thu cao nhất tháng này
        $stmt = $this->pdo->query("
            SELECT s.name as schoolName,
                COALESCE(SUM(CASE WHEN p.status = 'confirmed'
                    AND MONTH(p.payment_date) = MONTH(NOW())
                    THEN p.amount ELSE 0 END), 0) as revenue,
                COUNT(DISTINCT st.id) as students
            FROM schools s
            LEFT JOIN students st ON st.school_id = s.id
            LEFT JOIN student_fees sf ON sf.student_id = st.id
            LEFT JOIN payments p ON p.student_fee_id = sf.id
            WHERE s.active = 1
            GROUP BY s.id, s.name
            ORDER BY revenue DESC
            LIMIT 5
        ");
        $topSchools = $stmt->fetchAll();

        Response::success([
            'totalSchools'   => $totalSchools,
            'totalStudents'  => $totalStudents,
            'monthRevenue'   => $monthRevenue,
            'totalDebt'      => $totalDebt,
            'schoolStats'    => $schoolStats,
            'classSummary'   => $classSummary,
            'monthlyRevenue' => $monthlyRevenue,
            'topSchools'     => $topSchools,
        ]);
    }
}
