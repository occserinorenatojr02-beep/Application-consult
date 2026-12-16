<?php
require __DIR__ . '/auth.php';

$user = currentUser($conn);
if ($user) {
    $stmt = $conn->prepare("DELETE FROM user_tokens WHERE id = ?");
    if ($stmt) {
        $stmt->bind_param('i', $user['token_id']);
        $stmt->execute();
    }
}

respond(200, ['success' => true, 'message' => 'Logged out successfully.']);