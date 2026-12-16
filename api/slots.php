<?php
require __DIR__ . '/auth.php';

$user = requireAuth($conn);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(405, ['success' => false, 'message' => 'Method not allowed']);
}

$facultyId = isset($_GET['faculty_id']) ? (int)$_GET['faculty_id'] : 0;
$mode = $_GET['mode'] ?? '';

$sql = "SELECT
            s.id,
            s.faculty_id,
            f.full_name AS faculty_name,
            f.department AS faculty_department,
            s.slot_date,
            s.start_time,
            s.end_time,
            TIME_FORMAT(s.start_time, '%h:%i %p') AS start_time_formatted,
            TIME_FORMAT(s.end_time, '%h:%i %p') AS end_time_formatted,
            s.mode,
            s.location,
            s.status
        FROM slots s
        JOIN users f ON f.id = s.faculty_id
        WHERE s.status = 'available' AND s.slot_date >= CURDATE()";

$types = '';
$params = [];

if ($facultyId > 0) {
    $sql .= " AND s.faculty_id = ?";
    $types .= 'i';
    $params[] = $facultyId;
}

if (in_array($mode, ['face_to_face', 'online'], true)) {
    $sql .= " AND s.mode = ?";
    $types .= 's';
    $params[] = $mode;
}

$sql .= " ORDER BY s.slot_date ASC, s.start_time ASC";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    queryFailed($conn, 'slots.php');
}

if ($types !== '') {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$slots = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

respond(200, [
    'success' => true,
    'slots' => $slots
]);