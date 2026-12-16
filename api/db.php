<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/helpers.php';

$configFile = file_exists(__DIR__ . '/config.local.php')
    ? __DIR__ . '/config.local.php'
    : __DIR__ . '/config.local.example.php';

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
    respond(500, [
        'success' => false,
        'message' => 'Database connection failed: ' . $conn->connect_error
    ]);
}

$conn->set_charset('utf8mb4');