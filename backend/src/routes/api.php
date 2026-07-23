<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Auth.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/StudentController.php';
require_once __DIR__ . '/../controllers/PaymentController.php';
require_once __DIR__ . '/../controllers/DashboardController.php';
require_once __DIR__ . '/../controllers/FeeController.php';
require_once __DIR__ . '/../controllers/SchoolController.php';
require_once __DIR__ . '/../controllers/ClassController.php';
require_once __DIR__ . '/../controllers/StaffController.php';
require_once __DIR__ . '/../controllers/ParentController.php';
require_once __DIR__ . '/../controllers/StudentFeeController.php';
require_once __DIR__ . '/../controllers/DebtController.php';
require_once __DIR__ . '/../controllers/UserController.php';
require_once __DIR__ . '/../controllers/SettingsController.php';
require_once __DIR__ . '/../controllers/MessageController.php';
require_once __DIR__ . '/../controllers/FeeRegistrationController.php';
require_once __DIR__ . '/../controllers/LogController.php';

$method = $_SERVER['REQUEST_METHOD'];
$uri    = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Strip tất cả prefix, chỉ giữ phần sau /api
$uri = preg_replace('#^.*/api#', '', $uri);
$uri = rtrim($uri, '/') ?: '/';

// Extract ID from URI like /students/5
preg_match('#^(/[^/]+)/(\d+)(/[^/]+)?$#', $uri, $matches);
$id     = $matches[2] ?? null;
$action = $matches[3] ?? null;
$base   = $id ? $matches[1] : $uri;

$auth      = new AuthController($pdo);
$student   = new StudentController($pdo);
$payment   = new PaymentController($pdo);
$dashboard = new DashboardController($pdo);
$fee       = new FeeController($pdo);
$school    = new SchoolController($pdo);
$class     = new ClassController($pdo);
$staff     = new StaffController($pdo);
$parent    = new ParentController($pdo);
$studentFee = new StudentFeeController($pdo);
$debt       = new DebtController($pdo);
$userCtrl   = new UserController($pdo);
$settings   = new SettingsController($pdo);
$message    = new MessageController($pdo);
$feeReg     = new FeeRegistrationController($pdo);
$logCtrl    = new LogController($pdo);

match (true) {
    // Auth
    $method === 'POST' && $base === '/auth/login'  => $auth->login(),
    $method === 'GET'  && $base === '/auth/me'     => $auth->me(),
    $method === 'PUT'  && $base === '/auth/profile' => $auth->updateProfile(),
    $method === 'PUT'  && $base === '/auth/password' => $auth->changePassword(),

    // Dashboard
    $method === 'GET' && $base === '/dashboard/school'  => $dashboard->school(),
    $method === 'GET' && $base === '/dashboard/system'  => $dashboard->system(),

    // Students
    $method === 'GET'  && $uri === '/students'                    => $student->index(),
    $method === 'POST' && $uri === '/students'                    => $student->store(),
    $method === 'GET'  && $base === '/students' && $id            => $student->show($id),
    $method === 'PUT'  && $base === '/students' && $id            => $student->update($id),

    // Payments
    $method === 'GET'  && $uri === '/payments'                        => $payment->index(),
    $method === 'POST' && $uri === '/payments'                        => $payment->store(),
    $method === 'GET'  && $uri === '/payments/stats'                  => $payment->stats(),
    $method === 'POST' && $base === '/payments' && $action === '/confirm' => $payment->confirm($id),
    $method === 'POST' && $base === '/payments' && $action === '/reject'  => $payment->reject($id),

    // Fees
    $method === 'GET'    && $uri === '/fees'                      => $fee->index(),
    $method === 'POST'   && $uri === '/fees'                      => $fee->store(),
    $method === 'PUT'    && $base === '/fees' && $id              => $fee->update($id),
    $method === 'DELETE' && $base === '/fees' && $id              => $fee->destroy($id),

    // Schools
    $method === 'GET'  && $uri === '/schools'                           => $school->index(),
    $method === 'POST' && $uri === '/schools'                           => $school->store(),
    $method === 'PUT'  && $base === '/schools' && $id                   => $school->update($id),
    $method === 'POST' && $base === '/schools' && $action === '/toggle' => $school->toggle($id),
    $method === 'POST' && $base === '/schools' && $action === '/impersonate' => $school->impersonate($id),

    // Classes
    $method === 'GET'  && $uri === '/classes'                       => $class->index(),
    $method === 'POST' && $uri === '/classes'                       => $class->store(),
    $method === 'PUT'  && $base === '/classes' && $id               => $class->update($id),

    // Settings
    $method === 'GET' && $uri === '/settings' => $settings->index(),
    $method === 'PUT' && $uri === '/settings' => $settings->update(),

    // Users (admin_system)
    $method === 'GET'  && $uri === '/users'                             => $userCtrl->index(),
    $method === 'POST' && $uri === '/users'                             => $userCtrl->store(),
    $method === 'PUT'  && $base === '/users' && $id                     => $userCtrl->update($id),
    $method === 'POST' && $base === '/users' && $action === '/toggle'   => $userCtrl->toggle($id),

    // Staff
    $method === 'GET'  && $uri === '/staff'                             => $staff->index(),
    $method === 'POST' && $uri === '/staff'                             => $staff->store(),
    $method === 'PUT'  && $base === '/staff' && $id                     => $staff->update($id),
    $method === 'POST' && $base === '/staff' && $action === '/toggle'   => $staff->toggle($id),

    // Parent
    $method === 'GET' && $uri === '/parent/children'      => $parent->children(),
    $method === 'GET' && $uri === '/parent/fees'          => $parent->fees(),
    $method === 'GET' && $uri === '/parent/payments'      => $parent->payments(),
    $method === 'GET' && $uri === '/parent/attendance'    => $parent->attendance(),
    $method === 'GET' && $uri === '/parent/notifications' => $parent->notifications(),
    $method === 'PUT' && $uri === '/parent/profile'       => $parent->updateProfile(),

    // School notifications
    $method === 'GET'  && $uri === '/school/notifications'  => $school->notifications(),
    $method === 'POST' && $uri === '/school/notifications'  => $school->sendNotification(),

    // School parents (admin_school tạo phụ huynh)
    $method === 'GET'  && $uri === '/school/parents'        => $school->getParents(),
    $method === 'POST' && $uri === '/school/parents'        => $school->createParent(),

    // Student Fees
    $method === 'GET'  && $uri === '/student-fees'              => $studentFee->index(),
    $method === 'POST' && $uri === '/student-fees'              => $studentFee->store(),
    $method === 'POST' && $uri === '/student-fees/bulk'         => $studentFee->bulkAssign(),
    $method === 'PUT'  && $base === '/student-fees' && $id      => $studentFee->update($id),

    // Debt
    $method === 'GET'  && $uri === '/debt'                              => $debt->index(),
    $method === 'POST' && $uri === '/debt/remind-all'                   => $debt->remindAll(),
    $method === 'POST' && $base === '/debt' && $action === '/remind'    => $debt->remind($id),

    // Messages
    $method === 'GET'  && $uri === '/messages/contacts'      => $message->contacts(),
    $method === 'GET'  && $uri === '/messages/unread-count'  => $message->unreadCount(),
    $method === 'GET'  && $uri === '/messages'               => $message->index(),
    $method === 'POST' && $uri === '/messages'               => $message->store(),

    // Fee Registrations (phụ huynh đăng ký, nhân viên duyệt)
    $method === 'GET'  && $uri === '/fee-registrations/catalog'             => $feeReg->catalog(),
    $method === 'POST' && $uri === '/fee-registrations/register'            => $feeReg->register(),
    $method === 'POST' && $uri === '/fee-registrations/cancel'              => $feeReg->cancel(),
    $method === 'GET'  && $uri === '/fee-registrations/pending'             => $feeReg->pendingList(),
    $method === 'POST' && $base === '/fee-registrations' && $action === '/approve' => $feeReg->approve($id),
    $method === 'POST' && $base === '/fee-registrations' && $action === '/reject'  => $feeReg->reject($id),

    // Logs (admin_system)
    $method === 'GET' && $uri === '/logs'       => $logCtrl->index(),
    $method === 'GET' && $uri === '/logs/stats' => $logCtrl->stats(),

    default => Response::error('Route không tồn tại', 404),
};
