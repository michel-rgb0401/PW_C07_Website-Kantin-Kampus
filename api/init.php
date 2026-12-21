<?php
// Inisialisasi API: memuat Composer autoload dan koneksi database.
// File ini bukan Bootstrap Framework.
require __DIR__ . '/../vendor/autoload.php';

use Kantin\Database;
use Kantin\Session;

Session::start();

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function output(array $data, int $status = 200): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $db = Database::connect();
} catch (Throwable $e) {
    output([
        'success' => false,
        'message' => 'Koneksi database gagal. Periksa config/config.php dan pastikan database kantin_unesa sudah diimpor.'
    ], 500);
}
