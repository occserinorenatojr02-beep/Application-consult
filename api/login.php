<?php
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['success' => false, 'message' => 'Method not allowed']);
}

$input = getJsonInput();
$identifier = trim($input['email'] ?? $input['username'] ?? '');
$password = (string)($input['password'] ?? '');

if ($identifier === '' || $password === '') {
    respond(400, ['success' => false, 'message' => 'Email/Student ID and password are required.']);
}

$stmt = $conn->prepare(
    "SELECT id, full_name, email, password_hash, role, account_status, student_id, department
     FROM users
     WHERE email = ? OR student_id = ?
     LIMIT 1"
);
if (!$stmt) {
    queryFailed($conn, 'login.php');
}

$stmt->bind_param('ss', $identifier, $identifier);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();

if (!$user || !password_verify($password, $user['password_hash'])) {
    respond(401, ['success' => false, 'message' => 'Invalid email/student ID or password.']);
}

if ($user['account_status'] !== 'active') {
    respond(403, ['success' => false, 'message' => 'Account is inactive.']);
}

$strong = false;
$bytes = openssl_random_pseudo_bytes(32, $strong);
if (!$strong || $bytes === false) {
    respond(500, ['success' => false, 'message' => 'Unable to generate a secure login token.']);
}
$token = bin2hex($bytes);
$hash = hash('sha256', $token);

$insert = $conn->prepare(
    "INSERT INTO user_tokens (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))"
);
if (!$insert) {
    queryFailed($conn, 'login.php');
}

$insert->bind_param('is', $user['id'], $hash);
if (!$insert->execute()) {
    queryFailed($conn, 'login.php');
}

unset($user['password_hash']);

respond(200, [
    'success' => true,
    'token' => $token,
    'user' => $user
]);