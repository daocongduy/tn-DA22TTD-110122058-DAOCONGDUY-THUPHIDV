<?php
/**
 * Student Model
 * Handle student-related database operations
 */

require_once(__DIR__ . '/../config/Database.php');

class Student {
    private $pdo;
    
    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    /**
     * Get student by ID
     */
    public function getStudentById($id) {
        $stmt = $this->pdo->prepare("
            SELECT s.*, c.name as class_name, c.level, u.full_name as parent_name, u.phone as parent_phone
            FROM students s
            LEFT JOIN classes c ON s.class_id = c.id
            LEFT JOIN users u ON s.parent_id = u.id
            WHERE s.id = ?
        ");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    /**
     * Get all students by parent
     */
    public function getStudentsByParent($parent_id) {
        $stmt = $this->pdo->prepare("
            SELECT s.*, c.name as class_name, c.level
            FROM students s
            LEFT JOIN classes c ON s.class_id = c.id
            WHERE s.parent_id = ?
            AND s.status = 'active'
            ORDER BY s.full_name
        ");
        $stmt->execute([$parent_id]);
        return $stmt->fetchAll();
    }

    /**
     * Get all students by class
     */
    public function getStudentsByClass($class_id) {
        $stmt = $this->pdo->prepare("
            SELECT s.*, u.full_name as parent_name
            FROM students s
            LEFT JOIN users u ON s.parent_id = u.id
            WHERE s.class_id = ?
            AND s.status = 'active'
            ORDER BY s.full_name
        ");
        $stmt->execute([$class_id]);
        return $stmt->fetchAll();
    }

    /**
     * Get all students by school
     */
    public function getStudentsBySchool($school_id) {
        $stmt = $this->pdo->prepare("
            SELECT s.*, c.name as class_name, u.full_name as parent_name,
                COALESCE((
                    SELECT SUM(sf.amount) FROM student_fees sf
                    WHERE sf.student_id = s.id AND sf.status IN ('pending','overdue')
                ), 0) as total_debt
            FROM students s
            LEFT JOIN classes c ON s.class_id = c.id
            LEFT JOIN users u ON s.parent_id = u.id
            WHERE s.school_id = ?
            ORDER BY c.name, s.full_name
        ");
        $stmt->execute([$school_id]);
        return $stmt->fetchAll();
    }

    /**
     * Create new student
     */
    public function createStudent($data) {
        $stmt = $this->pdo->prepare("
            INSERT INTO students (school_id, class_id, parent_id, full_name, date_of_birth, gender, code, status, enrollment_date)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");

        return $stmt->execute([
            $data['school_id'],
            $data['class_id'],
            $data['parent_id'],
            $data['full_name'],
            $data['date_of_birth'] ?? null,
            $data['gender'] ?? null,
            $data['code'],
            $data['status'] ?? 'active',
            $data['enrollment_date'] ?? date('Y-m-d')
        ]);
    }

    /**
     * Update student
     */
    public function updateStudent($id, $data) {
        $allowed_fields = ['full_name', 'date_of_birth', 'gender', 'class_id', 'status', 'notes'];
        $updates = [];
        $params = [];

        foreach ($allowed_fields as $field) {
            if (isset($data[$field])) {
                $updates[] = "$field = ?";
                $params[] = $data[$field];
            }
        }

        if (empty($updates)) {
            return false;
        }

        $updates[] = 'updated_at = CURRENT_TIMESTAMP';
        $params[] = $id;

        $query = "UPDATE students SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $this->pdo->prepare($query);
        return $stmt->execute($params);
    }

    /**
     * Get student fees
     */
    public function getStudentFees($student_id) {
        $stmt = $this->pdo->prepare("
            SELECT sf.*, ft.name as fee_name, ft.description
            FROM student_fees sf
            LEFT JOIN fee_types ft ON sf.fee_type_id = ft.id
            WHERE sf.student_id = ?
            ORDER BY sf.year DESC, sf.month DESC
        ");
        $stmt->execute([$student_id]);
        return $stmt->fetchAll();
    }

    /**
     * Get total debt for student
     */
    public function getTotalDebt($student_id) {
        $stmt = $this->pdo->prepare("
            SELECT 
                COALESCE(SUM(CASE WHEN sf.status IN ('pending', 'overdue') THEN sf.amount ELSE 0 END), 0) as total_debt,
                COALESCE(SUM(CASE WHEN sf.status = 'paid' THEN sf.amount ELSE 0 END), 0) as total_paid,
                COUNT(*) as total_fees
            FROM student_fees sf
            WHERE sf.student_id = ?
        ");
        $stmt->execute([$student_id]);
        return $stmt->fetch();
    }
}

?>
