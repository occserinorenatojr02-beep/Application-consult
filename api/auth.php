<?php
require_once __DIR__ . '/db.php';

function currentUser(mysqli $conn): ?array {
    $token = bearerToken();
    if (!$token) {
        return null;
    }

    $hash = hash('sha256', $token);
    $stmt = $conn->prepare(
        "SELECT u.id, u.full_name, u.email, u.role, u.account_status, u.student_id, u.department, t.id AS token_id
         FROM user_tokens t
         JOIN users u ON u.id = t.user_id
         WHERE t.token_hash = ? AND t.expires_at > NOW() AND u.account_status = 'active'
         LIMIT 1"
    );

    if (!$stmt) {
        return null;
    }

    $stmt->bind_param('s', $hash);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    return $user ?: null;
}

function requireAuth(mysqli $conn): array {
    $user = currentUser($conn);
    if (!$user) {
        respond(401, ['success' => false, 'message' => 'Not logged in or token expired.']);
    }
    return $user;
}