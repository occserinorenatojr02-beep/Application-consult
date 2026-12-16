<?php
require __DIR__ . '/includes/guard.php';
$pageTitle = 'Manage Student Bookings';
$msg = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $bookingId = (int)($_POST['booking_id'] ?? 0);
    $status = $_POST['status'] ?? '';
    $remarks = trim($_POST['faculty_remarks'] ?? '');
    $allowed = ['approved', 'declined', 'rescheduled', 'completed'];

    if ($bookingId > 0 && in_array($status, $allowed, true)) {
        $check = $conn->prepare("
            SELECT b.id, b.slot_id
            FROM bookings b
            JOIN slots s ON s.id = b.slot_id
            WHERE b.id = ? AND s.faculty_id = ?
        ");
        $check->bind_param('ii', $bookingId, $facultyId);
        $check->execute();
        $found = $check->get_result()->fetch_assoc();

        if ($found) {
            if ($status === 'declined') {
                // Delete declined booking row so UNIQUE(slot_id) frees the slot for other students
                $del = $conn->prepare("DELETE FROM bookings WHERE id = ?");
                $del->bind_param('i', $bookingId);
                $del->execute();

                $free = $conn->prepare("UPDATE slots SET status = 'available' WHERE id = ?");
                $free->bind_param('i', $found['slot_id']);
                $free->execute();
                $msg = 'Booking declined and slot released back to available.';
            } else {
                $upd = $conn->prepare("UPDATE bookings SET status = ?, faculty_remarks = ? WHERE id = ?");
                $upd->bind_param('ssi', $status, $remarks, $bookingId);
                $upd->execute();
                $msg = 'Booking updated to ' . strtoupper($status) . '.';
            }
        }
    }
}

$stmt = $conn->prepare("
    SELECT b.*, s.slot_date, TIME_FORMAT(s.start_time, '%h:%i %p') AS start_f,
           TIME_FORMAT(s.end_time, '%h:%i %p') AS end_f, s.mode, s.location,
           u.full_name AS student_name, u.student_id AS student_no, u.department
    FROM bookings b
    JOIN slots s ON s.id = b.slot_id
    JOIN users u ON u.id = b.student_id
    WHERE s.faculty_id = ?
    ORDER BY FIELD(b.status, 'pending', 'rescheduled', 'approved', 'completed', 'cancelled'), s.slot_date DESC
");
$stmt->bind_param('i', $facultyId);
$stmt->execute();
$bookings = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

// Buttons shown per status: [value, label, style]
$actions = [
    'pending'     => [['approved', 'Approve', 'primary'], ['rescheduled', 'Reschedule', ''], ['declined', 'Decline', 'danger']],
    'rescheduled' => [['approved', 'Approve', 'primary'], ['completed', 'Complete', ''], ['declined', 'Decline', 'danger']],
    'approved'    => [['completed', 'Mark complete', 'primary'], ['rescheduled', 'Reschedule', ''], ['declined', 'Decline', 'danger']],
    'completed'   => [['completed', 'Save remarks', '']],
];

require __DIR__ . '/includes/header.php';
?>

<style>
    .bk { overflow-x: auto; }
    .bk table { width: 100%; border-collapse: collapse; }
    .bk th { text-align: left; padding: 12px 14px; background: transparent; border-bottom: 2px solid #e2e8f0; color: #64748b; font-size: 13px; font-weight: 600; text-transform: none; }
    .bk td { padding: 18px 14px; border-bottom: 1px solid #eef1f6; vertical-align: top; color: #1e293b; line-height: 1.5; }
    .bk tr:last-child td { border-bottom: 0; }
    .bk .muted { color: #64748b; font-size: 13px; }
    .bk .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; text-transform: capitalize; }
    .bk .purpose { margin: 6px 0 4px; max-width: 34ch; }
    .bk form { min-width: 270px; margin: 0; }
    .bk input[type="text"] { width: 100%; box-sizing: border-box; margin: 0 0 8px; padding: 9px 11px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; }
    .bk .row-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .bk .act { width: auto; margin: 0; padding: 7px 14px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; color: #334155; font-size: 13px; font-weight: 600; cursor: pointer; }
    .bk .act:hover { background: #f1f5f9; }
    .bk .act.primary { background: #14245c; border-color: #14245c; color: #fff; }
    .bk .act.primary:hover { background: #2743a6; }
    .bk .act.danger { margin-left: auto; border-color: transparent; color: #b91c1c; }
    .bk .act.danger:hover { background: #fef2f2; }
</style>

<?php if ($msg): ?><div class="alert alert-success"><?= htmlspecialchars($msg) ?></div><?php endif; ?>

<div class="card bk">
    <table>
        <thead>
            <tr>
                <th>Student</th>
                <th>Schedule</th>
                <th>Purpose</th>
                <th>Status</th>
                <th>Remarks and actions</th>
            </tr>
        </thead>
        <tbody>
            <?php if (empty($bookings)): ?>
                <tr><td colspan="5" style="text-align:center; color:#64748b;">No student bookings yet.</td></tr>
            <?php endif; ?>

            <?php foreach ($bookings as $b): ?>
                <tr>
                    <td>
                        <strong><?= htmlspecialchars($b['student_name']) ?></strong><br>
                        <span class="muted"><?= htmlspecialchars($b['student_no']) ?><br><?= htmlspecialchars($b['department']) ?></span>
                    </td>
                    <td style="white-space:nowrap;">
                        <strong><?= htmlspecialchars(date('M j, Y', strtotime($b['slot_date']))) ?></strong><br>
                        <span class="muted"><?= htmlspecialchars($b['start_f'] . ' - ' . $b['end_f']) ?><br>
                        <?= $b['mode'] === 'online' ? 'Online' : 'Face-to-Face' ?></span>
                    </td>
                    <td>
                        <span class="badge badge-<?= htmlspecialchars($b['urgency']) ?>"><?= htmlspecialchars($b['urgency']) ?></span>
                        <p class="purpose"><?= htmlspecialchars($b['purpose']) ?></p>
                        <?php if (!empty($b['student_comment'])): ?>
                            <span class="muted">Note: <?= htmlspecialchars($b['student_comment']) ?></span>
                        <?php endif; ?>
                    </td>
                    <td><span class="badge badge-<?= htmlspecialchars($b['status']) ?>"><?= htmlspecialchars($b['status']) ?></span></td>
                    <td>
                        <?php if (isset($actions[$b['status']])): ?>
                            <form method="POST">
                                <input type="hidden" name="booking_id" value="<?= (int)$b['id'] ?>">
                                <input type="text" name="faculty_remarks" value="<?= htmlspecialchars($b['faculty_remarks'] ?? '') ?>" placeholder="Remarks, meeting link, or instructions">
                                <div class="row-actions">
                                    <?php foreach ($actions[$b['status']] as [$value, $label, $style]): ?>
                                        <button type="submit" name="status" value="<?= $value ?>" class="act <?= $style ?>"
                                            <?= $value === 'declined' ? 'onclick="return confirm(\'Decline and release slot?\')"' : '' ?>><?= $label ?></button>
                                    <?php endforeach; ?>
                                </div>
                            </form>
                        <?php else: ?>
                            <span class="muted">No actions available</span>
                        <?php endif; ?>
                    </td>
                </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>