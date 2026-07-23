<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';
require_once __DIR__ . '/../models/Student.php';

class StudentController {
    private $model;

    public function __construct($pdo) {
        $this->model = new Student($pdo);
    }

    public function index() {
        $auth = Auth::require();
        $role = $auth['role'];

        if ($role === 'parent') {
            $data = $this->model->getStudentsByParent($auth['id']);
        } elseif (in_array($role, ['admin_school', 'staff'])) {
            $data = $this->model->getStudentsBySchool($auth['school_id']);
        } else {
            Response::error('Không có quyền truy cập', 403);
        }

        Response::success($data);
    }

    public function show($id) {
        $auth = Auth::require();
        $student = $this->model->getStudentById($id);
        if (!$student) Response::error('Không tìm thấy học sinh', 404);
        Response::success($student);
    }

    public function store() {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        $body['school_id'] = $auth['school_id'];

        if (!($body['full_name'] ?? '') || !($body['class_id'] ?? '')) {
            Response::error('Thiếu thông tin bắt buộc: họ tên và lớp');
        }

        // parent_id không bắt buộc
        if (empty($body['parent_id'])) {
            $body['parent_id'] = null;
        }

        // Auto generate code
        $body['code'] = 'HS-' . time() . '-' . rand(100, 999);

        $ok = $this->model->createStudent($body);
        if (!$ok) Response::error('Tạo học sinh thất bại', 500);
        Response::success(null, 'Tạo học sinh thành công');
    }

    public function update($id) {
        $auth = Auth::require();
        if (!in_array($auth['role'], ['admin_school', 'admin_system', 'staff'])) {
            Response::error('Không có quyền', 403);
        }

        $body = json_decode(file_get_contents('php://input'), true);
        $ok = $this->model->updateStudent($id, $body);
        if (!$ok) Response::error('Cập nhật thất bại', 500);
        Response::success(null, 'Cập nhật thành công');
    }
}
