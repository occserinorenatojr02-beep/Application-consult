<?php
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['success' => false, 'message' => 'Method not allowed']);
}

$input = getJsonInput();
$fullName = trim($input['full_name'] ?? '');
$email = trim($input['email'] ?? '');
$studentId = trim($input['student_id'] ?? '');
$department = trim($input['department'] ?? '');
$password = (string)($input['password'] ?? '');

if ($fullName === '' || $email === '' || $studentId === '' || $department === '' || $password === '') {
    respond(400, ['success' => false, 'message' => 'All fields are required.']);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(400, ['success' => false, 'message' => 'Invalid institutional email format.']);
}

if (strlen($password) < 6) {
    respond(400, ['success' => false, 'message' => 'Password must be at least 6 characters.']);
}

$check = $conn->prepare("SELECT id FROM users WHERE email = ? OR student_id = ? LIMIT 1");
if (!$check) {
    queryFailed($conn, 'register.php');
}
$check->bind_param('ss', $email, $studentId);
$check->execute();
if ($check->get_result()->fetch_assoc()) {
    respond(409, ['success' => false, 'message' => 'Email or Student ID is already registered.']);
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $conn->prepare(
    "INSERT INTO users (full_name, email, password_hash, role, account_status, student_id, department)
     VALUES (?, ?, ?, 'student', 'active', ?, ?)"
);
if (!$stmt) {
    queryFailed($conn, 'register.php');
}

$stmt->bind_param('sssss', $fullName, $email, $passwordHash, $studentId, $department);
if (!$stmt->execute()) {
    queryFailed($conn, 'register.php');
}

respond(201, [
    'success' => true,
    'message' => 'Registration successful. You can now log in.'
]);