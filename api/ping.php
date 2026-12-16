<?php
require __DIR__ . '/helpers.php';
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

respond(200, [
    'success' => true,
    'message' => 'IT304 Consultation API is reachable',
    'timestamp' => date('Y-m-d H:i:s')
]);