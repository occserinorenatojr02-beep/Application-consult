<?php
require __DIR__ . '/includes/guard.php';
$pageTitle = 'Consultation Advising Notes';
$msg = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $bookingId = (int)($_POST['booking_id'] ?? 0);
    $noteText = trim($_POST['note_text'] ?? '');
    $actionItems = trim($_POST['action_items'] ?? '');
    $followUp = in_array($_POST['follow_up_status'] ?? '', ['none', 'pending', 'resolved'], true)
        ? $_POST['follow_up_status']
        : 'pending';

    if ($bookingId > 0 && $noteText !== '') {
        $check = $conn->prepare("SELECT id FROM consultation_notes WHERE booking_id = ? LIMIT 1");
        $check->bind_param('i', $bookingId);
        $check->execute();
        $existing = $check->get_result()->fetch_assoc();

        if ($existing) {
            $upd = $conn->prepare("UPDATE consultation_notes SET note_text = ?, action_items = ?, follow_up_status = ? WHERE id = ? AND faculty_id = ?");
            $upd->bind_param('sssii', $noteText, $actionItems, $followUp, $existing['id'], $facultyId);
            $upd->execute();
            $msg = 'Advising note updated.';
        } else {
            $ins = $conn->prepare("INSERT INTO consultation_notes (booking_id, faculty_id, note_text, action_items, follow_up_status) VALUES (?, ?, ?, ?, ?)");
            $ins->bind_param('iisss', $bookingId, $facultyId, $noteText, $actionItems, $followUp);
            $ins->execute();
            $msg = 'Advising note saved and visible on the student mobile app.';
        }
    }
}

$bookingsStmt = $conn->prepare("
    SELECT b.id, b.purpose, s.slot_date, u.full_name AS student_name, u.student_id AS student_no
    FROM bookings b
    JOIN slots s ON s.id = b.slot_id
    JOIN users u ON u.id = b.student_id
    WHERE s.faculty_id = ? AND b.status IN ('approved', 'completed')
    ORDER BY s.slot_date DESC
");
$bookingsStmt->bind_param('i', $facultyId);
$bookingsStmt->execute();
$eligibleBookings = $bookingsStmt->get_result()->fetch_all(MYSQLI_ASSOC);

$notesStmt = $conn->prepare("
    SELECT cn.*, b.purpose, s.slot_date, u.full_name AS student_name, u.student_id AS student_no
    FROM consultation_notes cn
    JOIN bookings b ON b.id = cn.booking_id
    JOIN slots s ON s.id = b.slot_id
    JOIN users u ON u.id = b.student_id
    WHERE cn.faculty_id = ?
    ORDER BY cn.created_at DESC
");
$notesStmt->bind_param('i', $facultyId);
$notesStmt->execute();
$notes = $notesStmt->get_result()->fetch_all(MYSQLI_ASSOC);

require __DIR__ . '/includes/header.php';
?>

<style>
    .nt h2 { font-size: 18px; margin: 0 0 18px; color: #14245c; }
    .nt label { display: block; margin: 0 0 6px; font-size: 13px; font-weight: 600; color: #334155; text-transform: none; }
    .nt select, .nt textarea { display: block; width: 100%; box-sizing: border-box; margin: 0 0 16px; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font: inherit; font-size: 14px; background: #fff; }
    .nt textarea { resize: vertical; }
    .nt .split { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; align-items: start; }
    .nt .save { width: auto; border: 0; border-radius: 6px; padding: 10px 20px; background: #14245c; color: #fff; font-weight: 600; cursor: pointer; }
    .nt .save:hover { background: #2743a6; }
    .nt .scroll { overflow-x: auto; }
    .nt table { width: 100%; border-collapse: collapse; }
    .nt th { text-align: left; padding: 12px 14px; background: transparent; border-bottom: 2px solid #e2e8f0; color: #64748b; font-size: 13px; font-weight: 600; text-transform: none; }
    .nt td { padding: 16px 14px; border-bottom: 1px solid #eef1f6; vertical-align: top; line-height: 1.5; color: #1e293b; }
    .nt tr:last-child td { border-bottom: 0; }
    .nt .muted { color: #64748b; font-size: 13px; }
    .nt .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; text-transform: capitalize; }
    @media (max-width: 700px) { .nt .split { grid-template-columns: 1fr; gap: 0; } }
</style>

<?php if ($msg): ?><div class="alert alert-success"><?= htmlspecialchars($msg) ?></div><?php endif; ?>

<div class="card nt">
    <h2>Log or update an advising note</h2>
    <form method="POST">
        <label for="booking_id">Consultation session (approved or completed)</label>
        <select id="booking_id" name="booking_id" required>
            <option value="">Choose a student consultation</option>
            <?php foreach ($eligibleBookings as $eb): ?>
                <option value="<?= (int)$eb['id'] ?>">
                    <?= htmlspecialchars($eb['slot_date'] . ' - ' . $eb['student_name'] . ' (' . $eb['purpose'] . ')') ?>
                </option>
            <?php endforeach; ?>
        </select>

        <label for="note_text">Discussion summary and advising remarks (required)</label>
        <textarea id="note_text" name="note_text" rows="4" required placeholder="Summary of what was discussed"></textarea>

        <div class="split">
            <div>
                <label for="action_items">Action items</label>
                <textarea id="action_items" name="action_items" rows="2" placeholder="Next steps or deliverables for the student"></textarea>
            </div>
            <div>
                <label for="follow_up_status">Follow-up status</label>
                <select id="follow_up_status" name="follow_up_status">
                    <option value="pending">Pending</option>
                    <option value="resolved">Resolved</option>
                    <option value="none">None</option>
                </select>
            </div>
        </div>

        <button type="submit" class="save">Save note</button>
    </form>
</div>

<div class="card nt">
    <h2>Recorded advising logs</h2>
    <div class="scroll">
        <table>
            <thead>
                <tr>
                    <th>Student</th>
                    <th>Advising summary</th>
                    <th>Action items</th>
                    <th>Follow-up</th>
                    <th>Student acknowledgment</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($notes)): ?>
                    <tr><td colspan="5" style="text-align:center; color:#64748b;">No advising notes logged yet.</td></tr>
                <?php endif; ?>

                <?php foreach ($notes as $n): ?>
                    <tr>
                        <td style="white-space:nowrap;">
                            <strong><?= htmlspecialchars($n['student_name']) ?></strong><br>
                            <span class="muted"><?= htmlspecialchars(date('M j, Y', strtotime($n['slot_date']))) ?></span>
                        </td>
                        <td><?= nl2br(htmlspecialchars($n['note_text'])) ?></td>
                        <td><?= nl2br(htmlspecialchars($n['action_items'] ?: '—')) ?></td>
                        <td><span class="badge badge-<?= htmlspecialchars($n['follow_up_status']) ?>"><?= htmlspecialchars($n['follow_up_status']) ?></span></td>
                        <td class="muted"><?= htmlspecialchars($n['comment'] ?? 'Not yet acknowledged') ?></td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>