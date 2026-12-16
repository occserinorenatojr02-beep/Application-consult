<?php
require __DIR__ . '/auth.php';

$user = requireAuth($conn);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(405, ['success' => false, 'message' => 'Method not allowed']);
}

$role = $_GET['role'] ?? 'faculty';
if (!in_array($role, ['faculty', 'student'], true)) {
    $role = 'faculty';
}

$stmt = $conn->prepare(
    "SELECT id, full_name, email, role, student_id, department
     FROM users
     WHERE role = ? AND account_status = 'active'
     ORDER BY full_name ASC"
);
if (!$stmt) {
    queryFailed($conn, 'users.php');
}

$stmt->bind_param('s', $role);
$stmt->execute();
$users = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

respond(200, [
    'success' => true,
    'users' => $users
]);