<?php
require __DIR__ . '/auth.php';

$user = requireAuth($conn);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['success' => false, 'message' => 'Method not allowed']);
}

$input = getJsonInput();
$bookingId = (int)($input['booking_id'] ?? 0);
$newStatus = trim($input['status'] ?? '');
$studentComment = isset($input['student_comment']) ? trim($input['student_comment']) : null;

if ($bookingId <= 0) {
    respond(400, ['success' => false, 'message' => 'Valid booking_id is required.']);
}

// Student cancellation of a pending booking
if ($newStatus === 'cancelled') {
    $conn->begin_transaction();
    try {
        $stmt = $conn->prepare(
            "SELECT id, slot_id, status FROM bookings WHERE id = ? AND student_id = ? FOR UPDATE"
        );
        $stmt->bind_param('ii', $bookingId, $user['id']);
        $stmt->execute();
        $booking = $stmt->get_result()->fetch_assoc();

        if (!$booking) {
            $conn->rollback();
            respond(404, ['success' => false, 'message' => 'Booking not found.']);
        }

        if ($booking['status'] !== 'pending') {
            $conn->rollback();
            respond(400, ['success' => false, 'message' => 'Only pending bookings can be cancelled.']);
        }

        // Delete pending record so UNIQUE(slot_id) allows rebooking
        $del = $conn->prepare("DELETE FROM bookings WHERE id = ?");
        $del->bind_param('i', $bookingId);
        $del->execute();

        $free = $conn->prepare("UPDATE slots SET status = 'available' WHERE id = ?");
        $free->bind_param('i', $booking['slot_id']);
        $free->execute();

        $conn->commit();
        respond(200, ['success' => true, 'message' => 'Booking cancelled and slot released.']);
    } catch (Throwable $e) {
        $conn->rollback();
        respond(500, ['success' => false, 'message' => 'Failed to cancel booking.']);
    }
}

// Optional: update student follow-up comment on an existing booking
if ($studentComment !== null) {
    $stmt = $conn->prepare(
        "UPDATE bookings SET student_comment = ? WHERE id = ? AND student_id = ?"
    );
    if (!$stmt) {
        queryFailed($conn, 'booking_status.php');
    }
    $stmt->bind_param('sii', $studentComment, $bookingId, $user['id']);
    $stmt->execute();

    respond(200, ['success' => true, 'message' => 'Student note updated.']);
}

respond(400, ['success' => false, 'message' => 'Unsupported status action.']);