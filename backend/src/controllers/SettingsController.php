<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';

class SettingsController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // GET /settings — lấy tất cả settings của hệ thống (school_id = NULL)
    public function index() {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $stmt = $this->pdo->query("
            SELECT setting_key, setting_value, description
            FROM system_settings
            WHERE school_id IS NULL
        ");
        $rows = $stmt->fetchAll();

        // Chuyển thành key-value map
        $settings = [];
        foreach ($rows as $r) {
            $settings[$r['setting_key']] = $r['setting_value'];
        }

        // Thêm default nếu chưa có
        $defaults = [
            'system_name'        => 'KINDER – Hệ thống quản lý thu phí mầm non',
            'contact_email'      => 'support@kinder.com',
            'contact_phone'      => '0123 456 789',
            'contact_address'    => '123 Nguyễn Văn Cừ, Quận 1, TP.HCM',
            'allow_register'     => '1',
            'two_factor'         => '1',
            'email_notify'       => '1',
            'sms_notify'         => '0',
            'dashboard_notify'   => '1',
            'bank_name'          => 'Vietcombank – 1234567890',
            'bank_account_name'  => 'KINDER CARE SYSTEM',
            'late_fee_percent'   => '5',
            'payment_deadline'   => 'Ngày 15 hàng tháng',
        ];

        foreach ($defaults as $k => $v) {
            if (!isset($settings[$k])) $settings[$k] = $v;
        }

        Response::success($settings);
    }

    // PUT /settings — lưu nhiều settings cùng lúc
    public function update() {
        $auth = Auth::require();
        if ($auth['role'] !== 'admin_system') Response::error('Không có quyền', 403);

        $body = json_decode(file_get_contents('php://input'), true);
        if (!$body || !is_array($body)) Response::error('Dữ liệu không hợp lệ');

        $stmt = $this->pdo->prepare("
            INSERT INTO system_settings (school_id, setting_key, setting_value)
            VALUES (NULL, ?, ?)
            ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)
        ");

        foreach ($body as $key => $value) {
            $stmt->execute([$key, $value]);
        }

        Response::success(null, 'Lưu cài đặt thành công');
    }
}
