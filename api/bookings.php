<?php
require __DIR__ . '/auth.php';

$user = requireAuth($conn);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $conn->prepare(
        "SELECT
            b.id,
            b.slot_id,
            b.student_id,
            b.purpose,
            b.urgency,
            b.status,
            b.faculty_remarks,
            b.student_comment,
            b.created_at,
            b.updated_at,
            s.slot_date,
            s.start_time,
            s.end_time,
            TIME_FORMAT(s.start_time, '%h:%i %p') AS start_time_formatted,
            TIME_FORMAT(s.end_time, '%h:%i %p') AS end_time_formatted,
            s.mode,
            s.location,
            f.full_name AS faculty_name,
            f.department AS faculty_department,
            cn.id AS note_id,
            cn.note_text,
            cn.action_items,
            cn.follow_up_status,
            cn.comment AS note_comment
         FROM bookings b
         JOIN slots s ON s.id = b.slot_id
         JOIN users f ON f.id = s.faculty_id
         LEFT JOIN consultation_notes cn ON cn.booking_id = b.id
         WHERE b.student_id = ?
         ORDER BY s.slot_date DESC, s.start_time DESC"
    );
    if (!$stmt) {
        queryFailed($conn, 'bookings.php');
    }

    $stmt->bind_param('i', $user['id']);
    $stmt->execute();
    $bookings = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    respond(200, [
        'success' => true,
        'bookings' => $bookings
    ]);
}

if ($method === 'POST') {
    if ($user['role'] !== 'student') {
        respond(403, ['success' => false, 'message' => 'Only student accounts can book slots.']);
    }

    $input = getJsonInput();
    $slotId = (int)($input['slot_id'] ?? 0);
    $purpose = trim($input['purpose'] ?? '');
    $urgency = ($input['urgency'] ?? 'normal') === 'urgent' ? 'urgent' : 'normal';
    $studentComment = trim($input['student_comment'] ?? '');
    $commentVal = $studentComment !== '' ? $studentComment : null;

    if ($slotId <= 0 || $purpose === '') {
        respond(400, ['success' => false, 'message' => 'Slot and consultation purpose are required.']);
    }

    $conn->begin_transaction();
    try {
        $slotStmt = $conn->prepare("SELECT id, status FROM slots WHERE id = ? FOR UPDATE");
        $slotStmt->bind_param('i', $slotId);
        $slotStmt->execute();
        $slot = $slotStmt->get_result()->fetch_assoc();

        if (!$slot || $slot['status'] !== 'available') {
            $conn->rollback();
            respond(409, ['success' => false, 'message' => 'This slot is no longer available.']);
        }

        $insert = $conn->prepare(
            "INSERT INTO bookings (slot_id, student_id, purpose, urgency, status, student_comment)
             VALUES (?, ?, ?, ?, 'pending', ?)"
        );
        $insert->bind_param('iisss', $slotId, $user['id'], $purpose, $urgency, $commentVal);
        if (!$insert->execute()) {
            $conn->rollback();
            respond(409, ['success' => false, 'message' => 'Slot was just reserved by another student.']);
        }

        $bookingId = $insert->insert_id;

        $updateSlot = $conn->prepare("UPDATE slots SET status = 'booked' WHERE id = ?");
        $updateSlot->bind_param('i', $slotId);
        $updateSlot->execute();

        $conn->commit();
        respond(201, [
            'success' => true,
            'booking_id' => $bookingId,
            'message' => 'Consultation booked successfully! Waiting for faculty approval.'
        ]);
    } catch (Throwable $e) {
        $conn->rollback();
        respond(500, ['success' => false, 'message' => 'Server error while creating booking.']);
    }
}

respond(405, ['success' => false, 'message' => 'Method not allowed']);