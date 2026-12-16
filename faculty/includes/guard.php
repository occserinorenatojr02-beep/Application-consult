<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header('Content-Type: text/html; charset=utf-8');

$configFile = file_exists(__DIR__ . '/../../api/config.local.php')
    ? __DIR__ . '/../../api/config.local.php'
    : __DIR__ . '/../../api/config.local.example.php';

$config = require $configFile;

mysqli_report(MYSQLI_REPORT_OFF);
$conn = new mysqli(
    $config['db_host'],
    $config['db_user'],
    $config['db_pass'],
    $config['db_name'],
    (int)($config['db_port'] ?? 3306)
);

if ($conn->connect_error) {
    die('Database connection failed: ' . htmlspecialchars($conn->connect_error));
}
$conn->set_charset('utf8mb4');

if (empty($_SESSION['faculty_user']) || ($_SESSION['faculty_user']['role'] ?? '') !== 'faculty') {
    header('Location: login.php');
    exit;
}

$facultyUser = $_SESSION['faculty_user'];
$facultyId = (int)$facultyUser['id'];