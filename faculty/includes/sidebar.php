<?php
$currentPage = basename($_SERVER['PHP_SELF']);

// Auto-detect logo file inside assets/ or assets/images/
$logoSrc = '';
$projectRoot = dirname(__DIR__, 2);
$candidates = [
    'assets/logo.png'         => 'image/png',
    'assets/logo.jpg'         => 'image/jpeg',
    'assets/logo.jpeg'        => 'image/jpeg',
    'assets/logo.webp'        => 'image/webp',
    'assets/images/logo.png'  => 'image/png',
    'assets/images/logo.jpg'  => 'image/jpeg',
    'assets/images/logo.jpeg' => 'image/jpeg',
    'assets/images/logo.webp' => 'image/webp',
];

foreach ($candidates as $relPath => $mime) {
    $fullPath = $projectRoot . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relPath);
    if (is_file($fullPath)) {
        $raw = @file_get_contents($fullPath);
        if ($raw !== false) {
            $logoSrc = 'data:' . $mime . ';base64,' . base64_encode($raw);
            break;
        }
    }
}
?>
<style>
    .sidebar { background: #ffffff; color: #334155; border-right: 1px solid #e2e8f0; }
    .sidebar .brand { border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 10px; }
    .sidebar .brand h2 { color: #14245c; font-size: 17px; margin: 0; }
    .sidebar .brand p { color: #64748b; margin: 2px 0 0; }
    .sidebar .brand .logo { width: 42px; height: 42px; object-fit: contain; flex-shrink: 0; border-radius: 6px; }
    .sidebar .nav-group-label { color: #64748b; text-transform: none; letter-spacing: 0; font-size: 12px; font-weight: 600; }
    .sidebar .nav-link { display: flex; align-items: center; gap: 10px; color: #334155; border-radius: 6px; border-left: 3px solid transparent; font-weight: 500; }
    .sidebar .nav-link:hover { background: #f1f5f9; color: #14245c; }
    .sidebar .nav-link.active { background: #eef2fb; color: #14245c; border-left-color: #14245c; font-weight: 700; }
    .sidebar .logout-link { display: flex; align-items: center; justify-content: center; gap: 8px; text-align: center; background: transparent; color: #475569; border: 1px solid #cbd5e1; border-radius: 6px; }
    .sidebar .logout-link:hover { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
    .sidebar a:focus-visible { outline: 3px solid #2743a6; outline-offset: 2px; }
    .sidebar .icon { width: 18px; height: 18px; flex-shrink: 0; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
</style>

<aside class="sidebar">
    <div>
        <div class="brand">
            <?php if ($logoSrc !== ''): ?>
                <img src="<?= $logoSrc ?>" alt="IT304 logo" class="logo">
            <?php else: ?>
                <svg class="logo" viewBox="0 0 64 64" aria-hidden="true">
                    <polygon points="32,10 6,23 32,36 58,23" fill="#14245c"/>
                    <path d="M16,29v12c0,5 7,9 16,9s16-4 16-9V29L32,37z" fill="#1e3a8a"/>
                    <path d="M52,25v16" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
                    <circle cx="52" cy="43" r="3" fill="#f59e0b"/>
                </svg>
            <?php endif; ?>
            <div>
                <h2>IT304 Advising</h2>
                <p>Faculty Portal</p>
            </div>
        </div>

        <a href="dashboard.php" class="nav-link <?= $currentPage === 'dashboard.php' ? 'active' : '' ?>"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>Dashboard</a>

        <div class="nav-group-label">Student Bookings</div>
        <a href="bookings.php" class="nav-link <?= $currentPage === 'bookings.php' ? 'active' : '' ?>"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>Manage Bookings</a>

        <div class="nav-group-label">Consultation</div>
        <a href="slots.php" class="nav-link <?= $currentPage === 'slots.php' ? 'active' : '' ?>"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Consultation Slots</a>
        <a href="notes.php" class="nav-link <?= $currentPage === 'notes.php' ? 'active' : '' ?>"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/></svg>Advising Notes</a>
    </div>

    <div>
        <a href="logout.php" class="logout-link"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H4v16h6M15 8l4 4-4 4M19 12H9"/></svg>Log Out</a>
    </div>
</aside>