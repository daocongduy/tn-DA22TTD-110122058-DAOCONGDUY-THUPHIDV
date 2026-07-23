<?php
/**
 * Payment Model
 * Handle payment-related database operations
 */

require_once(__DIR__ . '/../config/Database.php');

class Payment {
    private $pdo;
    
    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function getPdo() {
        return $this->pdo;
    }

    /**
     * Get payment by ID
     */
    public function getPaymentById($id) {
        $stmt = $this->pdo->prepare("
            SELECT p.*, s.full_name as student_name, ft.name as fee_type
            FROM payments p
            LEFT JOIN student_fees sf ON p.student_fee_id = sf.id
            LEFT JOIN students s ON sf.student_id = s.id
            LEFT JOIN fee_types ft ON sf.fee_type_id = ft.id
            WHERE p.id = ?
        ");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    /**
     * Get payments by parent
     */
    public function getPaymentsByParent($parent_id, $status = null) {
        $query = "
            SELECT p.*, s.full_name as student_name, sf.month, sf.year, ft.name as fee_type
            FROM payments p
            LEFT JOIN student_fees sf ON p.student_fee_id = sf.id
            LEFT JOIN students s ON sf.student_id = s.id
            LEFT JOIN fee_types ft ON sf.fee_type_id = ft.id
            WHERE p.parent_id = ?
        ";
        $params = [$parent_id];

        if ($status) {
            $query .= " AND p.status = ?";
            $params[] = $status;
        }

        $query .= " ORDER BY p.payment_date DESC";

        $stmt = $this->pdo->prepare($query);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    /**
     * Get payments by school (for admin/staff)
     */
    public function getPaymentsBySchool($school_id, $status = null) {
        $query = "
            SELECT p.*, s.full_name as student_name, u.full_name as parent_name,
                   ft.name as fee_type, c.name as class_name,
                   sf.month, sf.year
            FROM payments p
            LEFT JOIN student_fees sf ON p.student_fee_id = sf.id
            LEFT JOIN students s ON sf.student_id = s.id
            LEFT JOIN classes c ON s.class_id = c.id
            LEFT JOIN users u ON p.parent_id = u.id
            LEFT JOIN fee_types ft ON sf.fee_type_id = ft.id
            WHERE s.school_id = ?
        ";
        $params = [$school_id];

        if ($status) {
            $query .= " AND p.status = ?";
            $params[] = $status;
        }

        $query .= " ORDER BY p.payment_date DESC";

        $stmt = $this->pdo->prepare($query);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    /**
     * Create payment
     */
    public function createPayment($data) {
        $stmt = $this->pdo->prepare("
            INSERT INTO payments (transaction_id, student_fee_id, parent_id, amount, payment_method, reference_number, note, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");

        // Generate transaction ID if not provided
        $transaction_id = $data['transaction_id'] ?? 'TXN-' . time() . '-' . uniqid();

        return $stmt->execute([
            $transaction_id,
            $data['student_fee_id'],
            $data['parent_id'],
            $data['amount'],
            $data['payment_method'] ?? 'other',
            $data['reference_number'] ?? null,
            $data['note'] ?? null,
            $data['status'] ?? 'pending'
        ]);
    }

    /**
     * Confirm payment (by staff)
     */
    public function confirmPayment($payment_id, $confirmed_by) {
        $stmt = $this->pdo->prepare("
            UPDATE payments 
            SET status = 'confirmed', confirmed_by = ?, confirmed_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        
        if ($stmt->execute([$confirmed_by, $payment_id])) {
            // Update student fee status
            $payment = $this->getPaymentById($payment_id);
            if ($payment) {
                $this->updateStudentFeeStatus($payment['student_fee_id']);
            }
            return true;
        }
        return false;
    }

    /**
     * Reject payment
     */
    public function rejectPayment($payment_id, $reason = null) {
        $stmt = $this->pdo->prepare("
            UPDATE payments 
            SET status = 'rejected'
            WHERE id = ?
        ");
        return $stmt->execute([$payment_id]);
    }

    /**
     * Get payment statistics for school
     */
    public function getPaymentStats($school_id, $year = null, $month = null) {
        $year = $year ?? date('Y');
        $month = $month ?? date('m');

        $query = "
            SELECT 
                COUNT(CASE WHEN p.status = 'confirmed' THEN 1 END) as total_confirmed,
                SUM(CASE WHEN p.status = 'confirmed' THEN p.amount ELSE 0 END) as total_amount,
                COUNT(CASE WHEN p.status = 'pending' THEN 1 END) as pending_count,
                SUM(CASE WHEN p.status = 'pending' THEN p.amount ELSE 0 END) as pending_amount,
                COUNT(DISTINCT p.parent_id) as unique_payers
            FROM payments p
            LEFT JOIN students s ON p.parent_id = s.parent_id
            WHERE s.school_id = ?
            AND YEAR(p.payment_date) = ?
            AND MONTH(p.payment_date) = ?
        ";

        $stmt = $this->pdo->prepare($query);
        $stmt->execute([$school_id, $year, $month]);
        return $stmt->fetch();
    }

    /**
     * Update student fee status after payment
     */
    private function updateStudentFeeStatus($student_fee_id) {
        // Get total paid for this fee
        $stmt = $this->pdo->prepare("
            SELECT COALESCE(SUM(amount), 0) as total_paid
            FROM payments
            WHERE student_fee_id = ? AND status = 'confirmed'
        ");
        $stmt->execute([$student_fee_id]);
        $result = $stmt->fetch();
        $total_paid = $result['total_paid'];

        // Get fee amount
        $stmt = $this->pdo->prepare("SELECT amount FROM student_fees WHERE id = ?");
        $stmt->execute([$student_fee_id]);
        $fee = $stmt->fetch();
        $fee_amount = $fee['amount'];

        // Update status
        if ($total_paid >= $fee_amount) {
            $status = 'paid';
        } elseif ($total_paid > 0) {
            $status = 'partial';
        } else {
            $status = 'pending';
        }

        $stmt = $this->pdo->prepare("UPDATE student_fees SET status = ? WHERE id = ?");
        $stmt->execute([$status, $student_fee_id]);
    }
}

?>
