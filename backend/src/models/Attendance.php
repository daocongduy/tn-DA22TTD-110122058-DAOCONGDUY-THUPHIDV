<?php
/**
 * Attendance Model
 * Handle attendance-related database operations
 */

require_once(__DIR__ . '/../config/Database.php');

class Attendance {
    private $pdo;
    
    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    /**
     * Get attendance records for student
     */
    public function getStudentAttendance($student_id, $limit = 30) {
        $stmt = $this->pdo->prepare("
            SELECT a.*, u.full_name as recorded_by_name
            FROM attendance a
            LEFT JOIN users u ON a.recorded_by = u.id
            WHERE a.student_id = ?
            ORDER BY a.attendance_date DESC
            LIMIT ?
        ");
        $stmt->execute([$student_id, $limit]);
        return $stmt->fetchAll();
    }

    /**
     * Get class attendance for date
     */
    public function getClassAttendanceByDate($class_id, $attendance_date) {
        $stmt = $this->pdo->prepare("
            SELECT a.*, s.full_name as student_name
            FROM attendance a
            LEFT JOIN students s ON a.student_id = s.id
            WHERE s.class_id = ? AND a.attendance_date = ?
            ORDER BY s.full_name
        ");
        $stmt->execute([$class_id, $attendance_date]);
        return $stmt->fetchAll();
    }

    /**
     * Record attendance
     */
    public function recordAttendance($data) {
        $stmt = $this->pdo->prepare("
            INSERT INTO attendance (student_id, attendance_date, status, notes, recorded_by)
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                status = VALUES(status),
                notes = VALUES(notes),
                recorded_by = VALUES(recorded_by),
                updated_at = CURRENT_TIMESTAMP
        ");

        return $stmt->execute([
            $data['student_id'],
            $data['attendance_date'],
            $data['status'] ?? 'present',
            $data['notes'] ?? null,
            $data['recorded_by']
        ]);
    }

    /**
     * Get attendance statistics
     */
    public function getAttendanceStats($student_id, $year = null, $month = null) {
        $year = $year ?? date('Y');
        
        $query = "
            SELECT 
                COUNT(*) as total_days,
                COUNT(CASE WHEN status = 'present' THEN 1 END) as present_days,
                COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent_days,
                COUNT(CASE WHEN status = 'late' THEN 1 END) as late_days,
                COUNT(CASE WHEN status = 'sick' THEN 1 END) as sick_days,
                COUNT(CASE WHEN status = 'excused' THEN 1 END) as excused_days
            FROM attendance
            WHERE student_id = ? AND YEAR(attendance_date) = ?
        ";

        $params = [$student_id, $year];

        if ($month) {
            $query .= " AND MONTH(attendance_date) = ?";
            $params[] = $month;
        }

        $stmt = $this->pdo->prepare($query);
        $stmt->execute($params);
        return $stmt->fetch();
    }
}

/**
 * Complaint Model
 * Handle complaint-related database operations
 */

class Complaint {
    private $pdo;
    
    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    /**
     * Get complaint by ID
     */
    public function getComplaintById($id) {
        $stmt = $this->pdo->prepare("
            SELECT c.*, s.full_name as student_name, p.full_name as parent_name, u.full_name as assigned_to_name
            FROM complaints c
            LEFT JOIN students s ON c.student_id = s.id
            LEFT JOIN users p ON c.parent_id = p.id
            LEFT JOIN users u ON c.assigned_to = u.id
            WHERE c.id = ?
        ");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    /**
     * Get complaints by parent
     */
    public function getComplaintsByParent($parent_id) {
        $stmt = $this->pdo->prepare("
            SELECT c.*, s.full_name as student_name
            FROM complaints c
            LEFT JOIN students s ON c.student_id = s.id
            WHERE c.parent_id = ?
            ORDER BY c.created_at DESC
        ");
        $stmt->execute([$parent_id]);
        return $stmt->fetchAll();
    }

    /**
     * Get complaints by school
     */
    public function getComplaintsBySchool($school_id, $status = null) {
        $query = "
            SELECT c.*, s.full_name as student_name, p.full_name as parent_name, u.full_name as assigned_to_name
            FROM complaints c
            LEFT JOIN students s ON c.student_id = s.id
            LEFT JOIN users p ON c.parent_id = p.id
            LEFT JOIN users u ON c.assigned_to = u.id
            WHERE s.school_id = ?
        ";
        $params = [$school_id];

        if ($status) {
            $query .= " AND c.status = ?";
            $params[] = $status;
        }

        $query .= " ORDER BY c.priority DESC, c.created_at DESC";

        $stmt = $this->pdo->prepare($query);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    /**
     * Create complaint
     */
    public function createComplaint($data) {
        $stmt = $this->pdo->prepare("
            INSERT INTO complaints (student_id, parent_id, complaint_type, title, message, priority, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");

        return $stmt->execute([
            $data['student_id'],
            $data['parent_id'],
            $data['complaint_type'] ?? 'complaint',
            $data['title'],
            $data['message'],
            $data['priority'] ?? 'normal',
            'pending'
        ]);
    }

    /**
     * Update complaint
     */
    public function updateComplaint($id, $data) {
        $allowed_fields = ['status', 'assigned_to', 'reply_message', 'priority'];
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

        if (isset($data['status']) && $data['status'] === 'resolved') {
            $updates[] = 'resolved_at = CURRENT_TIMESTAMP';
        }

        $updates[] = 'updated_at = CURRENT_TIMESTAMP';
        $params[] = $id;

        $query = "UPDATE complaints SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $this->pdo->prepare($query);
        return $stmt->execute($params);
    }
}

?>
