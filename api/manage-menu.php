<?php
require __DIR__ . '/init.php';
use Kantin\Session;

$user = Session::requireRole(['admin', 'penjual']);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $d = json_decode(file_get_contents('php://input'), true) ?: [];
    $name = trim((string)($d['nama_menu'] ?? ''));
    $price = (int)($d['harga'] ?? 0);
    $stock = (int)($d['stok'] ?? 0);
    $category = (int)($d['id_kategori'] ?? 0);

    if ($name === '' || $price < 1 || $stock < 0 || $category < 1) {
        output(['success' => false, 'message' => 'Nama, harga, stok, dan kategori wajib valid.'], 422);
    }

    $sellerId = $user['role'] === 'penjual' ? (int)$user['id_penjual'] : (int)($d['id_penjual'] ?? 0);
    if ($sellerId < 1) {
        output(['success' => false, 'message' => 'Pilih penjual yang valid.'], 422);
    }

    $image = trim((string)($d['gambar'] ?? ''));
    $imageValue = null;
    if ($image !== '') {
        // Hanya izinkan path relatif aman atau URL http/https
        $isHttp = preg_match('/^https?:\/\//i', $image) === 1;
        $isSafeRelative = preg_match('/^[a-zA-Z0-9._\/\-]+$/', $image) === 1 && !str_contains($image, '..');
        if (!$isHttp && !$isSafeRelative) {
            output(['success' => false, 'message' => 'Path atau URL gambar tidak valid.'], 422);
        }
        $imageValue = substr($image, 0, 255);
    }

    try {
        $q = $db->prepare("INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif) VALUES (?, ?, ?, ?, ?, ?, ?, 1)");
        $q->execute([$category, $sellerId, $name, $price, $stock, $imageValue, trim((string)($d['deskripsi'] ?? ''))]);
        output(['success' => true, 'message' => 'Menu berhasil ditambahkan.', 'id_menu' => (int)$db->lastInsertId()], 201);
    } catch (PDOException $e) {
        output(['success' => false, 'message' => 'Gagal menambah menu. Pastikan kategori dan penjual valid.'], 422);
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (($_GET['action'] ?? '') === 'options') {
        $categories = $db->query("SELECT id_kategori, nama_kategori FROM kategori_menu ORDER BY id_kategori")->fetchAll();
        $sellers = $user['role'] === 'admin'
            ? $db->query("SELECT id_penjual, nama_penjual FROM penjual ORDER BY id_penjual")->fetchAll()
            : [];
        output(['success' => true, 'categories' => $categories, 'sellers' => $sellers]);
    }
    if ($user['role'] === 'admin') {
        $q = $db->query("SELECT m.*, k.nama_kategori, p.nama_penjual FROM menu m JOIN kategori_menu k ON k.id_kategori = m.id_kategori JOIN penjual p ON p.id_penjual = m.id_penjual ORDER BY m.id_menu DESC");
    } else {
        $q = $db->prepare("SELECT m.*, k.nama_kategori, p.nama_penjual FROM menu m JOIN kategori_menu k ON k.id_kategori = m.id_kategori JOIN penjual p ON p.id_penjual = m.id_penjual WHERE m.id_penjual = ? ORDER BY m.id_menu DESC");
        $q->execute([(int)$user['id_penjual']]);
    }
    output(['success' => true, 'data' => $q->fetchAll()]);
}

output(['success' => false, 'message' => 'Metode tidak diizinkan.'], 405);
