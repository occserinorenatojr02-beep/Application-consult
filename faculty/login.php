<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (!empty($_SESSION['faculty_user']) && ($_SESSION['faculty_user']['role'] ?? '') === 'faculty') {
    header('Location: dashboard.php');
    exit;
}

$configFile = file_exists(__DIR__ . '/../api/config.local.php')
    ? __DIR__ . '/../api/config.local.php'
    : __DIR__ . '/../api/config.local.example.php';
$config = require $configFile;

$conn = new mysqli(
    $config['db_host'],
    $config['db_user'],
    $config['db_pass'],
    $config['db_name'],
    (int)($config['db_port'] ?? 3306)
);
$conn->set_charset('utf8mb4');

$error = '';
$email = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email'] ?? '');
    $password = (string)($_POST['password'] ?? '');

    $stmt = $conn->prepare("SELECT id, full_name, email, password_hash, role, account_status, department FROM users WHERE email = ? LIMIT 1");
    $stmt->bind_param('s', $email);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        $error = 'Invalid institutional email or password.';
    } elseif ($user['role'] !== 'faculty') {
        $error = 'Access denied. Use the mobile app for student accounts.';
    } elseif ($user['account_status'] !== 'active') {
        $error = 'Your faculty account is inactive.';
    } else {
        unset($user['password_hash']);
        session_regenerate_id(true); // prevents session fixation
        $_SESSION['faculty_user'] = $user;
        header('Location: dashboard.php');
        exit;
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Faculty Login - IT304 Consultation</title>
    <link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:wght@600&display=swap" rel="stylesheet">
    <style>
        :root { --navy: #14245c; --blue: #2743a6; --gold: #f2b705; --ink: #172033; --muted: #5b6478; --line: #cfd5e3; }
        * { box-sizing: border-box; }
        body { margin: 0; min-height: 100vh; display: grid; grid-template-columns: 1fr 1fr; font-family: 'Source Sans 3', 'Segoe UI', sans-serif; color: var(--ink); background: #fff; }
        .brand { background: var(--navy); color: #fff; padding: 56px; display: flex; flex-direction: column; justify-content: space-between; border-right: 6px solid var(--gold); }
        .brand strong { font-size: 17px; }
        .brand h2 { font: 600 clamp(32px, 3.6vw, 50px)/1.15 'Source Serif 4', Georgia, serif; margin: 0 0 16px; max-width: 12em; }
        .brand p { margin: 0; color: #c9d1ee; font-size: 18px; line-height: 1.55; max-width: 26em; }
        .brand small { color: #aab5dc; font-size: 14px; }
        main { display: flex; align-items: center; justify-content: center; padding: 40px 24px; }
        .form-box { width: 100%; max-width: 380px; }
        h1 { font: 600 32px/1.2 'Source Serif 4', Georgia, serif; margin: 0 0 8px; }
        .sub { color: var(--muted); margin: 0 0 28px; }
        .error { background: #fdecec; color: #8f1d1d; border-left: 4px solid #c62828; padding: 12px 14px; margin-bottom: 20px; border-radius: 4px; }
        label { display: block; font-weight: 600; margin-bottom: 6px; }
        .field { position: relative; margin-bottom: 20px; }
        input { width: 100%; padding: 13px 14px; font: inherit; border: 1px solid var(--line); border-radius: 6px; }
        input:focus { outline: 3px solid rgba(39,67,166,.25); border-color: var(--blue); }
        #password { padding-right: 70px; }
        .toggle { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); background: none; border: 0; padding: 8px; font: 600 14px 'Source Sans 3', sans-serif; color: var(--blue); cursor: pointer; }
        .submit { width: 100%; padding: 14px; margin-top: 4px; border: 0; border-radius: 6px; background: var(--navy); color: #fff; font: 700 16px 'Source Sans 3', 'Segoe UI', sans-serif; cursor: pointer; }
        .submit:hover { background: var(--blue); }
        button:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }
        .help { margin: 24px 0 0; font-size: 14px; color: var(--muted); }
        @media (max-width: 800px) {
            body { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
            .brand { padding: 24px; border-right: 0; border-bottom: 5px solid var(--gold); }
            .brand h2, .brand p, .brand small { display: none; }
        }
    </style>
</head>
<body>
    <aside class="brand">
        <strong>IT304 Consultation System</strong>
        <div>
            <h2>Make time for every student.</h2>
            <p>Manage your consultation slots, review bookings, and keep advising logs in one place.</p>
        </div>
        <small>Faculty portal</small>
    </aside>

    <main>
        <div class="form-box">
            <h1>Faculty login</h1>
            <p class="sub">Sign in with your institutional account.</p>

            <?php if ($error): ?>
                <div class="error" role="alert"><?= htmlspecialchars($error) ?></div>
            <?php endif; ?>

            <form method="POST">
                <label for="email">Institutional email</label>
                <div class="field">
                    <input type="email" id="email" name="email" placeholder="name@ustp.edu.ph" value="<?= htmlspecialchars($email) ?>" autocomplete="username" required>
                </div>

                <label for="password">Password</label>
                <div class="field">
                    <input type="password" id="password" name="password" autocomplete="current-password" required>
                    <button type="button" class="toggle" id="toggle">Show</button>
                </div>

                <button type="submit" class="submit">Sign in</button>
            </form>

            <p class="help">Students, please sign in through the mobile app.</p>
        </div>
    </main>

    <script>
        const pw = document.getElementById('password');
        const toggle = document.getElementById('toggle');
        toggle.addEventListener('click', () => {
            const hidden = pw.type === 'password';
            pw.type = hidden ? 'text' : 'password';
            toggle.textContent = hidden ? 'Hide' : 'Show';
        });
    </script>
</body>
</html>