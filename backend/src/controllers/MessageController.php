<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class MessageController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    /**
     * GET /messages/contacts
     * Lấy danh sách người đã nhắn tin + staff/admin của trường (để bắt đầu chat mới)
     */
    public function contacts() {
        $auth = Auth::require();
        $school_id = $auth['school_id'];

        // Lấy danh sách staff/admin_school trong trường (cho phụ huynh)
        // Hoặc danh sách phụ huynh (cho staff/admin_school)
        if ($auth['role'] === 'parent') {
            $stmt = $this->pdo->prepare("
                SELECT u.id, u.full_name, u.role,
                    (SELECT m.content FROM messages m
                     WHERE (m.sender_id = u.id AND m.receiver_id = ?)
                        OR (m.sender_id = ? AND m.receiver_id = u.id)
                     ORDER BY m.created_at DESC LIMIT 1) as last_message,
                    (SELECT m.created_at FROM messages m
                     WHERE (m.sender_id = u.id AND m.receiver_id = ?)
                        OR (m.sender_id = ? AND m.receiver_id = u.id)
                     ORDER BY m.created_at DESC LIMIT 1) as last_time,
                    (SELECT COUNT(*) FROM messages m
                     WHERE m.sender_id = u.id AND m.receiver_id = ? AND m.is_read = 0) as unread
                FROM users u
                WHERE u.school_id = ? AND u.role IN ('admin_school', 'staff') AND u.status = 'active'
                ORDER BY last_time DESC, u.full_name
            ");
            $stmt->execute([
                $auth['id'], $auth['id'],
                $auth['id'], $auth['id'],
                $auth['id'], $school_id
            ]);
        } else {
            // staff/admin_school: xem danh sách phụ huynh trong trường
            $stmt = $this->pdo->prepare("
                SELECT u.id, u.full_name, u.role,
                    (SELECT m.content FROM messages m
                     WHERE (m.sender_id = u.id AND m.receiver_id = ?)
                        OR (m.sender_id = ? AND m.receiver_id = u.id)
                     ORDER BY m.created_at DESC LIMIT 1) as last_message,
                    (SELECT m.created_at FROM messages m
                     WHERE (m.sender_id = u.id AND m.receiver_id = ?)
                        OR (m.sender_id = ? AND m.receiver_id = u.id)
                     ORDER BY m.created_at DESC LIMIT 1) as last_time,
                    (SELECT COUNT(*) FROM messages m
                     WHERE m.sender_id = u.id AND m.receiver_id = ? AND m.is_read = 0) as unread
                FROM users u
                WHERE u.school_id = ? AND u.role = 'parent' AND u.status = 'active'
                ORDER BY last_time DESC, u.full_name
            ");
            $stmt->execute([
                $auth['id'], $auth['id'],
                $auth['id'], $auth['id'],
                $auth['id'], $school_id
            ]);
        }

        Response::success($stmt->fetchAll());
    }

    /**
     * GET /messages?with=userId&page=1
     * Lấy lịch sử chat với 1 người (50 tin/trang, mới nhất trước)
     */
    public function index() {
        $auth = Auth::require();
        $with = $_GET['with'] ?? null;
        $page = max(1, intval($_GET['page'] ?? 1));
        $limit = 50;
        $offset = ($page - 1) * $limit;

        if (!$with) Response::error('Thiếu tham số with');

        // Đánh dấu đã đọc
        $stmt = $this->pdo->prepare("
            UPDATE messages SET is_read = 1
            WHERE sender_id = ? AND receiver_id = ? AND is_read = 0
        ");
        $stmt->execute([$with, $auth['id']]);

        // Lấy tin nhắn
        $stmt = $this->pdo->prepare("
            SELECT m.*, u.full_name as sender_name
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE (m.sender_id = ? AND m.receiver_id = ?)
               OR (m.sender_id = ? AND m.receiver_id = ?)
            ORDER BY m.created_at DESC
            LIMIT ? OFFSET ?
        ");
        $stmt->execute([$auth['id'], $with, $with, $auth['id'], $limit, $offset]);
        $rows = array_reverse($stmt->fetchAll()); // đảo lại để hiện từ cũ → mới

        // Tổng số tin
        $countStmt = $this->pdo->prepare("
            SELECT COUNT(*) as total FROM messages
            WHERE (sender_id = ? AND receiver_id = ?)
               OR (sender_id = ? AND receiver_id = ?)
        ");
        $countStmt->execute([$auth['id'], $with, $with, $auth['id']]);
        $total = $countStmt->fetch()['total'];

        Response::success([
            'messages' => $rows,
            'total'    => (int)$total,
            'page'     => $page,
            'hasMore'  => $offset + $limit < $total,
        ]);
    }

    /**
     * POST /messages
     * Gửi tin nhắn
     */
    public function store() {
        $auth = Auth::require();
        $body = json_decode(file_get_contents('php://input'), true);

        $receiver_id = $body['receiver_id'] ?? null;
        $content     = trim($body['content'] ?? '');

        if (!$receiver_id || !$content) Response::error('Thiếu thông tin');

        // Kiểm tra receiver có trong cùng trường không
        $stmt = $this->pdo->prepare("SELECT id, role, school_id FROM users WHERE id = ? AND status = 'active'");
        $stmt->execute([$receiver_id]);
        $receiver = $stmt->fetch();

        if (!$receiver) Response::error('Người nhận không tồn tại', 404);

        // Validate: phụ huynh chỉ nhắn được cho staff/admin_school cùng trường
        if ($auth['role'] === 'parent') {
            if (!in_array($receiver['role'], ['admin_school', 'staff'])) {
                Response::error('Không thể nhắn tin cho người này', 403);
            }
            if ($receiver['school_id'] != $auth['school_id']) {
                Response::error('Không thể nhắn tin cho người ngoài trường', 403);
            }
        }
        // staff/admin_school chỉ nhắn được cho phụ huynh cùng trường
        if (in_array($auth['role'], ['admin_school', 'staff'])) {
            if ($receiver['role'] !== 'parent') {
                Response::error('Chỉ có thể nhắn tin cho phụ huynh', 403);
            }
            if ($receiver['school_id'] != $auth['school_id']) {
                Response::error('Không thể nhắn tin cho người ngoài trường', 403);
            }
        }

        $stmt = $this->pdo->prepare("
            INSERT INTO messages (sender_id, receiver_id, content)
            VALUES (?, ?, ?)
        ");
        $stmt->execute([$auth['id'], $receiver_id, $content]);

        $id = $this->pdo->lastInsertId();
        Response::success(['id' => $id, 'created_at' => date('Y-m-d H:i:s')], 'Đã gửi');
    }

    /**
     * GET /messages/unread-count
     * Đếm tổng tin chưa đọc
     */
    public function unreadCount() {
        $auth = Auth::require();
        $stmt = $this->pdo->prepare("
            SELECT COUNT(*) as count FROM messages
            WHERE receiver_id = ? AND is_read = 0
        ");
        $stmt->execute([$auth['id']]);
        Response::success($stmt->fetch()['count']);
    }
}
