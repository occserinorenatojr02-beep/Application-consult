<?php
require __DIR__ . '/db.php';

$requiredTables = ['users', 'slots', 'bookings', 'consultation_notes', 'user_tokens'];
$missing = [];

foreach ($requiredTables as $table) {
    $res = $conn->query("SHOW TABLES LIKE '{$table}'");
    if (!$res || $res->num_rows === 0) {
        $missing[] = $table;
    }
}

if (!empty($missing)) {
    respond(500, [
        'success' => false,
        'message' => 'Missing database tables: ' . implode(', ', $missing)
    ]);
}

respond(200, [
    'success' => true,
    'database' => 'connected',
    'tables' => $requiredTables
]);