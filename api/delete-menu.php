<?php
// Endpoint tambahan: menghapus menu.
// - Penjual hanya boleh menghapus menu milik tokonya sendiri.
// - Admin boleh menghapus menu milik penjual mana pun.
// - Menu yang belum pernah dipesan dihapus permanen.
// - Menu yang sudah pernah dipesan tidak bisa dihapus permanen (riwayat transaksi harus tetap utuh,
//   relasi detail_pesanan -> menu bersifat ON DELETE RESTRICT), sehingga dinonaktifkan:
//   aktif=0 dan stok=0. Menu tersebut hilang dari daftar pembeli dan tidak bisa dipesan lagi.
require __DIR__.'/init.php';
use Kantin\Session;

$user = Session::requireRole(['admin', 'penjual']);

if (!in_array($_SERVER['REQUEST_METHOD'], ['POST', 'DELETE'], true)) {
    output(['success'=>false,'message'=>'Metode tidak diizinkan.'], 405);
}

$data = json_decode(file_get_contents('php://input'), true) ?: [];
$idMenu = (int)($data['id_menu'] ?? ($_GET['id_menu'] ?? 0));
if ($idMenu < 1) {
    output(['success'=>false,'message'=>'ID menu tidak valid.'], 422);
}

try {
    $db->beginTransaction();

    // Kunci baris menu agar tidak bertabrakan dengan checkout yang sedang berjalan.
    $q = $db->prepare('SELECT id_menu, id_penjual, nama_menu, aktif FROM menu WHERE id_menu = ? FOR UPDATE');
    $q->execute([$idMenu]);
    $menu = $q->fetch();

    if (!$menu || (int)$menu['aktif'] !== 1) {
        $db->rollBack();
        output(['success'=>false,'message'=>'Menu tidak ditemukan.'], 404);
    }

    if ($user['role'] === 'penjual' && (int)$menu['id_penjual'] !== (int)$user['id_penjual']) {
        $db->rollBack();
        output(['success'=>false,'message'=>'Anda hanya dapat menghapus menu milik toko Anda sendiri.'], 403);
    }

    $c = $db->prepare('SELECT COUNT(*) FROM detail_pesanan WHERE id_menu = ?');
    $c->execute([$idMenu]);
    $pernahDipesan = (int)$c->fetchColumn() > 0;

    if ($pernahDipesan) {
        $u = $db->prepare('UPDATE menu SET aktif = 0, stok = 0 WHERE id_menu = ?');
        $u->execute([$idMenu]);
        $db->commit();
        output([
            'success' => true,
            'mode'    => 'dinonaktifkan',
            'message' => 'Menu "'.$menu['nama_menu'].'" sudah pernah dipesan, sehingga dinonaktifkan dan tidak lagi tampil untuk pembeli. Riwayat pesanan tetap tersimpan.'
        ]);
    }

    $d = $db->prepare('DELETE FROM menu WHERE id_menu = ?');
    $d->execute([$idMenu]);
    $db->commit();
    output([
        'success' => true,
        'mode'    => 'dihapus',
        'message' => 'Menu "'.$menu['nama_menu'].'" berhasil dihapus.'
    ]);
} catch (PDOException $e) {
    if ($db->inTransaction()) $db->rollBack();
    output(['success'=>false,'message'=>'Gagal menghapus menu. Silakan coba lagi.'], 500);
}
