<?php
require __DIR__.'/init.php';
use Kantin\OrderService;
use Kantin\Session;
if ($_SERVER['REQUEST_METHOD'] !== 'POST') output(['success'=>false,'message'=>'Metode tidak diizinkan.'],405);
$user = Session::requireRole(['pembeli']);
$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) output(['success'=>false,'message'=>'Format data tidak valid.'],400);
try {
    $buyerName = trim((string)($data['nama_pemesan'] ?? ''));
    if ($buyerName === '') {
        $buyerName = (string)($user['nama'] ?? '');
    }
    $buyerName = substr($buyerName, 0, 100);
    $id = (new OrderService($db))->create(
        $data['items'] ?? [],
        (string)($data['tipe_pesanan'] ?? ''),
        $buyerName,
        (int)$user['id_user']
    );
    output(['success'=>true,'message'=>'Pesanan berhasil disimpan.','id_pesanan'=>$id]);
} catch (RuntimeException $e) {
    output(['success'=>false,'message'=>$e->getMessage()],422);
} catch (Throwable $e) {
    output(['success'=>false,'message'=>'Terjadi kesalahan saat menyimpan pesanan.'],500);
}
