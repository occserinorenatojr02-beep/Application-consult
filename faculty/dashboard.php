<?php
require __DIR__ . '/includes/guard.php';
$pageTitle = 'Faculty Dashboard';

$statsStmt = $conn->prepare("
    SELECT
        (SELECT COUNT(*) FROM slots WHERE faculty_id = ? AND status = 'available' AND slot_date >= CURDATE()) AS available_slots,
        (SELECT COUNT(*) FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE s.faculty_id = ? AND b.status = 'pending') AS pending_bookings,
        (SELECT COUNT(*) FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE s.faculty_id = ? AND b.status = 'approved') AS approved_bookings,
        (SELECT COUNT(*) FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE s.faculty_id = ? AND b.status = 'completed') AS completed_bookings
");
$statsStmt->bind_param('iiii', $facultyId, $facultyId, $facultyId, $facultyId);
$statsStmt->execute();
$stats = $statsStmt->get_result()->fetch_assoc();

$upcomingStmt = $conn->prepare("
    SELECT b.id, b.purpose, b.urgency, b.status, s.slot_date,
           TIME_FORMAT(s.start_time, '%h:%i %p') AS start_f,
           TIME_FORMAT(s.end_time, '%h:%i %p') AS end_f,
           s.mode, s.location, u.full_name AS student_name, u.student_id AS student_no, u.department
    FROM bookings b
    JOIN slots s ON s.id = b.slot_id
    JOIN users u ON u.id = b.student_id
    WHERE s.faculty_id = ? AND b.status IN ('pending', 'approved', 'rescheduled')
    ORDER BY s.slot_date ASC, s.start_time ASC
    LIMIT 10
");
$upcomingStmt->bind_param('i', $facultyId);
$upcomingStmt->execute();
$upcoming = $upcomingStmt->get_result()->fetch_all(MYSQLI_ASSOC);

require __DIR__ . '/includes/header.php';
?>

<div class="grid-4">
    <div class="stat-card" style="border-left-color:#16a34a;">
        <h3><?= (int)$stats['available_slots'] ?></h3>
        <p>Available Slots</p>
    </div>
    <div class="stat-card" style="border-left-color:#d97706;">
        <h3><?= (int)$stats['pending_bookings'] ?></h3>
        <p>Pending Requests</p>
    </div>
    <div class="stat-card" style="border-left-color:#1e3a8a;">
        <h3><?= (int)$stats['approved_bookings'] ?></h3>
        <p>Approved Sessions</p>
    </div>
    <div class="stat-card" style="border-left-color:#2563eb;">
        <h3><?= (int)$stats['completed_bookings'] ?></h3>
        <p>Completed Consultations</p>
    </div>
</div>

<div class="card">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h2 style="font-size:18px;">Active & Pending Student Consultations</h2>
        <a href="bookings.php" class="btn btn-sm">View All Bookings</a>
    </div>
    <table>
        <thead>
            <tr>
                <th>Student</th>
                <th>Schedule</th>
                <th>Mode / Location</th>
                <th>Purpose</th>
                <th>Priority</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            <?php if (empty($upcoming)): ?>
                <tr><td colspan="6" style="text-align:center; color:#64748b;">No active bookings right now.</td></tr>
            <?php else: ?>
                <?php foreach ($upcoming as $row): ?>
                    <tr>
                        <td>
                            <strong><?= htmlspecialchars($row['student_name']) ?></strong><br>
                            <small style="color:#64748b;"><?= htmlspecialchars($row['student_no'] . ' • ' . $row['department']) ?></small>
                        </td>
                        <td><?= htmlspecialchars($row['slot_date']) ?><br><small><?= htmlspecialchars($row['start_f'] . ' - ' . $row['end_f']) ?></small></td>
                        <td><?= $row['mode'] === 'online' ? 'Online' : 'Face-to-Face' ?><br><small><?= htmlspecialchars($row['location']) ?></small></td>
                        <td><?= htmlspecialchars($row['purpose']) ?></td>
                        <td><span class="badge badge-<?= htmlspecialchars($row['urgency']) ?>"><?= htmlspecialchars($row['urgency']) ?></span></td>
                        <td><span class="badge badge-<?= htmlspecialchars($row['status']) ?>"><?= htmlspecialchars($row['status']) ?></span></td>
                    </tr>
                <?php endforeach; ?>
            <?php endif; ?>
        </tbody>
    </table>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>