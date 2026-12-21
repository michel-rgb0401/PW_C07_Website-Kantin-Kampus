<?php
require __DIR__.'/init.php';
use Kantin\Session;
Session::requireRole(['admin']);
if ($_SERVER['REQUEST_METHOD'] !== 'GET') output(['success'=>false,'message'=>'Metode tidak diizinkan.'],405);
$q=$db->query("SELECT id_user,nama,email,role,aktif,dibuat_pada FROM users ORDER BY dibuat_pada DESC");
output(['success'=>true,'data'=>$q->fetchAll()]);
