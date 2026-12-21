<?php
require __DIR__.'/init.php';
use Kantin\MenuRepository;
if ($_SERVER['REQUEST_METHOD']!=='GET') output(['success'=>false,'message'=>'Metode tidak diizinkan.'],405);
output(['success'=>true,'data'=>(new MenuRepository($db))->all()]);
