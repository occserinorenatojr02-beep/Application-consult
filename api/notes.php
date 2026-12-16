<?php
require __DIR__ . '/auth.php';

$user = requireAuth($conn);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $bookingId = isset($_GET['booking_id']) ? (int)$_GET['booking_id'] : 0;

    $sql = "SELECT
                cn.id,
                cn.booking_id,
                cn.faculty_id,
                f.full_name AS faculty_name,
                cn.note_text,
                cn.action_items,
                cn.follow_up_status,
                cn.comment,
                cn.created_at,
                b.purpose,
                s.slot_date
            FROM consultation_notes cn
            JOIN bookings b ON b.id = cn.booking_id
            JOIN slots s ON s.id = b.slot_id
            JOIN users f ON f.id = cn.faculty_id
            WHERE b.student_id = ?";

    if ($bookingId > 0) {
        $sql .= " AND cn.booking_id = ?";
    }
    $sql .= " ORDER BY cn.created_at DESC";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        queryFailed($conn, 'notes.php');
    }

    if ($bookingId > 0) {
        $stmt->bind_param('ii', $user['id'], $bookingId);
    } else {
        $stmt->bind_param('i', $user['id']);
    }

    $stmt->execute();
    $notes = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    respond(200, ['success' => true, 'notes' => $notes]);
}

if ($method === 'POST') {
    $input = getJsonInput();
    $noteId = (int)($input['note_id'] ?? 0);
    $comment = trim($input['comment'] ?? '');

    if ($noteId <= 0 || $comment === '') {
        respond(400, ['success' => false, 'message' => 'Note ID and acknowledgment comment are required.']);
    }

    $stmt = $conn->prepare(
        "UPDATE consultation_notes cn
         JOIN bookings b ON b.id = cn.booking_id
         SET cn.comment = ?
         WHERE cn.id = ? AND b.student_id = ?"
    );
    if (!$stmt) {
        queryFailed($conn, 'notes.php');
    }

    $stmt->bind_param('sii', $comment, $noteId, $user['id']);
    $stmt->execute();

    respond(200, ['success' => true, 'message' => 'Acknowledgment saved.']);
}

respond(405, ['success' => false, 'message' => 'Method not allowed']);