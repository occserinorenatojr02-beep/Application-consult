<?php
require __DIR__ . '/includes/guard.php';
$pageTitle = 'Consultation Slots';
$msg = '';
$err = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'create') {
        $slotDate = $_POST['slot_date'] ?? '';
        $startTime = $_POST['start_time'] ?? '';
        $endTime = $_POST['end_time'] ?? '';
        $mode = ($_POST['mode'] ?? '') === 'online' ? 'online' : 'face_to_face';
        $location = trim($_POST['location'] ?? 'IT Faculty Room 204');

        if ($slotDate && $startTime && $endTime && $startTime < $endTime) {
            $stmt = $conn->prepare("INSERT INTO slots (faculty_id, slot_date, start_time, end_time, mode, location, status) VALUES (?, ?, ?, ?, ?, ?, 'available')");
            $stmt->bind_param('isssss', $facultyId, $slotDate, $startTime, $endTime, $mode, $location);
            if ($stmt->execute()) {
                $msg = 'New consultation slot published! Students can now see it on the mobile app.';
            } else {
                $err = 'Failed to create slot.';
            }
        } else {
            $err = 'Please provide a valid date and ensure end time is after start time.';
        }
    }

    if ($action === 'toggle_status') {
        $slotId = (int)($_POST['slot_id'] ?? 0);
        $newStatus = ($_POST['new_status'] ?? '') === 'closed' ? 'closed' : 'available';
        $stmt = $conn->prepare("UPDATE slots SET status = ? WHERE id = ? AND faculty_id = ? AND status != 'booked'");
        $stmt->bind_param('sii', $newStatus, $slotId, $facultyId);
        $stmt->execute();
        $msg = 'Slot status updated.';
    }
}

$slotsStmt = $conn->prepare("
    SELECT s.*, TIME_FORMAT(s.start_time, '%h:%i %p') AS start_f, TIME_FORMAT(s.end_time, '%h:%i %p') AS end_f,
           u.full_name AS booked_by
    FROM slots s
    LEFT JOIN bookings b ON b.slot_id = s.id
    LEFT JOIN users u ON u.id = b.student_id
    WHERE s.faculty_id = ?
    ORDER BY s.slot_date DESC, s.start_time ASC
");
$slotsStmt->bind_param('i', $facultyId);
$slotsStmt->execute();
$slots = $slotsStmt->get_result()->fetch_all(MYSQLI_ASSOC);

require __DIR__ . '/includes/header.php';
?>

<?php if ($msg): ?><div class="alert alert-success"><?= htmlspecialchars($msg) ?></div><?php endif; ?>
<?php if ($err): ?><div class="alert alert-error"><?= htmlspecialchars($err) ?></div><?php endif; ?>

<div class="card">
    <h2 style="font-size:18px; margin-bottom:14px;">Publish New 1-on-1 Slot</h2>
    <form method="POST">
        <input type="hidden" name="action" value="create">
        <div class="form-grid">
            <div>
                <label>Date</label>
                <input type="date" name="slot_date" min="<?= date('Y-m-d') ?>" required>
            </div>
            <div>
                <label>Start Time</label>
                <input type="time" name="start_time" required>
            </div>
            <div>
                <label>End Time</label>
                <input type="time" name="end_time" required>
            </div>
            <div>
                <label>Mode</label>
                <select name="mode">
                    <option value="face_to_face">Face-to-Face</option>
                    <option value="online">Online</option>
                </select>
            </div>
            <div>
                <label>Room / Meeting Link</label>
                <input type="text" name="location" value="IT Faculty Room 204" required>
            </div>
        </div>
        <button type="submit" class="btn" style="margin-top:14px;">Publish Slot</button>
    </form>
</div>

<div class="card">
    <h2 style="font-size:18px; margin-bottom:14px;">My Consultation Schedules</h2>
    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Mode</th>
                <th>Location</th>
                <th>Status</th>
                <th>Reserved By</th>
                <th>Action</th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($slots as $s): ?>
                <tr>
                    <td><?= htmlspecialchars($s['slot_date']) ?></td>
                    <td><?= htmlspecialchars($s['start_f'] . ' - ' . $s['end_f']) ?></td>
                    <td><?= $s['mode'] === 'online' ? 'Online' : 'Face-to-Face' ?></td>
                    <td><?= htmlspecialchars($s['location']) ?></td>
                    <td><span class="badge badge-<?= htmlspecialchars($s['status']) ?>"><?= htmlspecialchars($s['status']) ?></span></td>
                    <td><?= htmlspecialchars($s['booked_by'] ?? '—') ?></td>
                    <td>
                        <?php if ($s['status'] === 'available'): ?>
                            <form method="POST" style="display:inline;">
                                <input type="hidden" name="action" value="toggle_status">
                                <input type="hidden" name="slot_id" value="<?= (int)$s['id'] ?>">
                                <input type="hidden" name="new_status" value="closed">
                                <button type="submit" class="btn btn-danger btn-sm">Close</button>
                            </form>
                        <?php elseif ($s['status'] === 'closed'): ?>
                            <form method="POST" style="display:inline;">
                                <input type="hidden" name="action" value="toggle_status">
                                <input type="hidden" name="slot_id" value="<?= (int)$s['id'] ?>">
                                <input type="hidden" name="new_status" value="available">
                                <button type="submit" class="btn btn-success btn-sm">Reopen</button>
                            </form>
                        <?php else: ?>
                            <small style="color:#64748b;">Locked (Booked)</small>
                        <?php endif; ?>
                    </td>
                </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>