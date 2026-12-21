<?php
require __DIR__.'/init.php';
use Kantin\Session;
$user = Session::requireRole(['admin','penjual','pembeli']);
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if ($user['role'] === 'admin') {
        $sql = "SELECT p.*, u.nama AS pembeli FROM pesanan p LEFT JOIN users u ON u.id_user=p.id_user ORDER BY p.tanggal_pesanan DESC";
        $q = $db->query($sql);
    } elseif ($user['role'] === 'pembeli') {
        $q = $db->prepare("SELECT * FROM pesanan WHERE id_user=? ORDER BY tanggal_pesanan DESC");
        $q->execute([(int)$user['id_user']]);
    } else {
        $q = $db->prepare("SELECT DISTINCT p.* FROM pesanan p
            JOIN detail_pesanan d ON d.id_pesanan=p.id_pesanan
            JOIN menu m ON m.id_menu=d.id_menu
            JOIN users u ON u.id_penjual=m.id_penjual
            WHERE u.id_user=? ORDER BY p.tanggal_pesanan DESC");
        $q->execute([(int)$user['id_user']]);
    }
    output(['success'=>true,'data'=>$q->fetchAll()]);
}
if ($_SERVER['REQUEST_METHOD'] === 'POST' && in_array($user['role'],['admin','penjual'],true)) {
    $data=json_decode(file_get_contents('php://input'),true) ?: [];
    $id=(int)($data['id_pesanan']??0);
    $status=(string)($data['status']??'');
    if ($id<1 || !in_array($status,['Menunggu','Diproses','Selesai','Dibatalkan'],true)) output(['success'=>false,'message'=>'Data tidak valid.'],422);
    if ($user['role']==='admin') {
        $check=$db->prepare("SELECT id_pesanan FROM pesanan WHERE id_pesanan=?");
        $check->execute([$id]);
        if (!$check->fetch()) output(['success'=>false,'message'=>'Pesanan tidak ditemukan.'],404);
        $q=$db->prepare("UPDATE pesanan SET status=? WHERE id_pesanan=?");
        $q->execute([$status,$id]);
    } else {
        $check=$db->prepare("SELECT 1 FROM pesanan p WHERE p.id_pesanan=? AND EXISTS (
          SELECT 1 FROM detail_pesanan d JOIN menu m ON m.id_menu=d.id_menu
          WHERE d.id_pesanan=p.id_pesanan AND m.id_penjual=?
        )");
        $check->execute([$id,(int)$user['id_penjual']]);
        if (!$check->fetch()) output(['success'=>false,'message'=>'Pesanan tidak ditemukan atau bukan milik toko Anda.'],404);
        $q=$db->prepare("UPDATE pesanan SET status=? WHERE id_pesanan=?");
        $q->execute([$status,$id]);
    }
    output(['success'=>true,'message'=>'Status pesanan diperbarui.']);
}
output(['success'=>false,'message'=>'Akses tidak diizinkan.'],403);
