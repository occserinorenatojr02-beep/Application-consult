<?php
require __DIR__ . '/auth.php';

$user = requireAuth($conn);

$stmt = $conn->prepare(
    "SELECT id, full_name, email, role, account_status, student_id, department, created_at
     FROM users WHERE id = ?"
);
if (!$stmt) {
    queryFailed($conn, 'me.php');
}
$stmt->bind_param('i', $user['id']);
$stmt->execute();
$profile = $stmt->get_result()->fetch_assoc();

$statsStmt = $conn->prepare(
    "SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
        SUM(CASE WHEN status = 'rescheduled' THEN 1 ELSE 0 END) AS rescheduled,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
     FROM bookings
     WHERE student_id = ?"
);
if (!$statsStmt) {
    queryFailed($conn, 'me.php');
}
$statsStmt->bind_param('i', $user['id']);
$statsStmt->execute();
$stats = $statsStmt->get_result()->fetch_assoc();
//read and return the user's profile and booking stats in JSON format
respond(200, [
    'success' => true,
    'profile' => $profile,
    'stats' => [
        'total' => (int)($stats['total'] ?? 0),
        'pending' => (int)($stats['pending'] ?? 0),
        'approved' => (int)($stats['approved'] ?? 0),
        'rescheduled' => (int)($stats['rescheduled'] ?? 0),
        'completed' => (int)($stats['completed'] ?? 0),
    ]
]);