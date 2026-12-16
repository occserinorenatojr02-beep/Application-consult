<?php
$pageTitle = $pageTitle ?? 'Faculty Portal - IT304 Consultation';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= htmlspecialchars($pageTitle) ?></title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, sans-serif; }
        body { background: #f1f5f9; color: #0f172a; display: flex; min-height: 100vh; }
        .sidebar { width: 250px; background: #1e3a8a; color: #fff; display: flex; flex-direction: column; justify-content: space-between; padding: 20px 14px; }
        .brand { padding: 8px 12px 20px; border-bottom: 1px solid rgba(255,255,255,0.15); margin-bottom: 16px; }
        .brand h2 { font-size: 18px; font-weight: 800; }
        .brand p { font-size: 12px; color: #bfdbfe; margin-top: 3px; }
        .nav-group-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #93c5fd; padding: 10px 12px 6px; font-weight: 700; }
        .nav-link { display: block; color: #e2e8f0; text-decoration: none; padding: 10px 12px; border-radius: 8px; font-size: 14px; font-weight: 600; margin-bottom: 4px; }
        .nav-link:hover, .nav-link.active { background: #2563eb; color: #fff; }
        .logout-link { display: block; background: rgba(220,38,38,0.2); color: #fecaca; text-decoration: none; padding: 10px 12px; border-radius: 8px; font-size: 14px; font-weight: 700; text-align: center; }
        .logout-link:hover { background: #dc2626; color: #fff; }
        .main { flex: 1; padding: 24px 28px; overflow-x: auto; }
        .topbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; }
        .topbar h1 { font-size: 24px; font-weight: 800; color: #0f172a; }
        .user-pill { background: #fff; padding: 8px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; border: 1px solid #cbd5e1; }
        .card { background: #fff; border-radius: 12px; padding: 20px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); margin-bottom: 20px; }
        .grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 20px; }
        .stat-card { background: #fff; border-radius: 12px; padding: 18px; border-left: 4px solid #1e3a8a; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
        .stat-card h3 { font-size: 28px; font-weight: 800; }
        .stat-card p { font-size: 13px; color: #64748b; font-weight: 600; margin-top: 4px; }
        table { width: 100%; border-collapse: collapse; font-size: 14px; }
        th, td { text-align: left; padding: 11px 12px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
        th { background: #f8fafc; font-weight: 700; color: #334155; font-size: 12px; text-transform: uppercase; }
        .badge { display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 800; text-transform: uppercase; }
        .badge-available, .badge-approved, .badge-resolved { background: #dcfce7; color: #166534; }
        .badge-pending { background: #fef3c7; color: #92400e; }
        .badge-booked, .badge-declined, .badge-urgent { background: #fee2e2; color: #991b1b; }
        .badge-rescheduled { background: #e0e7ff; color: #3730a3; }
        .badge-completed { background: #dbeafe; color: #1e40af; }
        .badge-closed, .badge-cancelled, .badge-normal, .badge-none { background: #f1f5f9; color: #475569; }
        .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
        label { display: block; font-size: 12px; font-weight: 700; color: #334155; margin-bottom: 4px; }
        input, select, textarea { width: 100%; padding: 9px 11px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; background: #fff; }
        .btn { background: #1e3a8a; color: #fff; border: none; padding: 9px 14px; border-radius: 8px; font-size: 13px; font-weight: 700; cursor: pointer; text-decoration: none; display: inline-block; }
        .btn:hover { background: #1d4ed8; }
        .btn-success { background: #15803d; }
        .btn-danger { background: #dc2626; }
        .btn-warning { background: #d97706; }
        .btn-sm { padding: 6px 10px; font-size: 12px; }
        .alert { padding: 12px 14px; border-radius: 8px; margin-bottom: 16px; font-size: 14px; font-weight: 600; }
        .alert-success { background: #dcfce7; color: #166534; }
        .alert-error { background: #fee2e2; color: #991b1b; }
    </style>
</head>
<body>
<?php require __DIR__ . '/sidebar.php'; ?>
<div class="main">
    <div class="topbar">
        <h1><?= htmlspecialchars($pageTitle) ?></h1>
        <div class="user-pill">
            <?= htmlspecialchars($facultyUser['full_name'] ?? 'Faculty') ?> (Faculty)
        </div>
    </div>