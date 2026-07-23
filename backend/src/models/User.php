<?php
/**
 * User Model
 * Handle user-related database operations
 */

require_once(__DIR__ . '/../config/Database.php');

class User {
    private $pdo;
    
    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function getPdo() {
        return $this->pdo;
    }

    /**
     * Get user by ID
     */
    public function getUserById($id) {
        $stmt = $this->pdo->prepare("
            SELECT id, username, email, full_name, phone, address, role, status, school_id, avatar
            FROM users
            WHERE id = ?
        ");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    /**
     * Get user by username or email
     */
    public function getUserByCredential($credential) {
        $stmt = $this->pdo->prepare("
            SELECT id, username, email, full_name, phone, address, role, status, school_id, password, avatar
            FROM users
            WHERE username = ? OR email = ?
        ");
        $stmt->execute([$credential, $credential]);
        return $stmt->fetch();
    }

    /**
     * Authenticate user
     */
    public function authenticate($credential, $password) {
        $user = $this->getUserByCredential($credential);
        
        if (!$user) {
            return false;
        }

        if (password_verify($password, $user['password'])) {
            // Remove password from response
            unset($user['password']);
            return $user;
        }

        return false;
    }

    /**
     * Get all users by role
     */
    public function getUsersByRole($role, $school_id = null) {
        $query = "SELECT * FROM users WHERE role = ?";
        $params = [$role];

        if ($school_id && $role !== 'admin_system') {
            $query .= " AND school_id = ?";
            $params[] = $school_id;
        }

        $stmt = $this->pdo->prepare($query);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    /**
     * Get users by school
     */
    public function getUsersBySchool($school_id) {
        $stmt = $this->pdo->prepare("
            SELECT * FROM users
            WHERE school_id = ?
            ORDER BY role, full_name
        ");
        $stmt->execute([$school_id]);
        return $stmt->fetchAll();
    }

    /**
     * Create new user
     */
    public function createUser($data) {
        $stmt = $this->pdo->prepare("
            INSERT INTO users (school_id, username, password, email, full_name, phone, address, role, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");

        $password_hash = password_hash($data['password'] ?? 'password123', PASSWORD_BCRYPT);

        return $stmt->execute([
            $data['school_id'] ?? null,
            $data['username'],
            $password_hash,
            $data['email'],
            $data['full_name'],
            $data['phone'] ?? null,
            $data['address'] ?? null,
            $data['role'],
            $data['status'] ?? 'active'
        ]);
    }

    /**
     * Update user
     */
    public function updateUser($id, $data) {
        $allowed_fields = ['full_name', 'phone', 'address', 'avatar', 'status'];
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

        $query = "UPDATE users SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $this->pdo->prepare($query);
        return $stmt->execute($params);
    }

    /**
     * Update last login
     */
    public function updateLastLogin($user_id) {
        $stmt = $this->pdo->prepare("
            UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?
        ");
        return $stmt->execute([$user_id]);
    }
}

?>
