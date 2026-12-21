<?php
require __DIR__ . '/init.php';
use Kantin\AuthService;
use Kantin\Session;

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents('php://input'), true) ?: [];

try {
    if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $requestedRole = isset($input['role']) ? trim((string)$input['role']) : '';
        if ($requestedRole !== '' && !in_array($requestedRole, ['admin', 'pembeli', 'penjual'], true)) {
            output(['success'=>false,'message'=>'Pilihan role login tidak valid.'],422);
        }

        $user = (new AuthService($db))->login((string)($input['email'] ?? ''), (string)($input['password'] ?? ''));
        if (!$user) output(['success'=>false,'message'=>'Email atau password salah.'],401);

        if ($requestedRole !== '' && $user['role'] !== $requestedRole) {
            output([
                'success' => false,
                'message' => "Akun ini terdaftar sebagai {$user['role']}, bukan {$requestedRole}. Silakan pilih menu login {$user['role']}."
            ], 403);
        }

        session_regenerate_id(true);
        $_SESSION['user'] = $user;
        output(['success'=>true,'user'=>$user]);
    }
    if ($action === 'register' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $id = (new AuthService($db))->registerBuyer(
            (string)($input['nama'] ?? ''), (string)($input['email'] ?? ''), (string)($input['password'] ?? '')
        );
        output(['success'=>true,'message'=>'Akun pembeli berhasil dibuat. Silakan login.','id_user'=>$id],201);
    }
    if ($action === 'me' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $sessionUser = Session::user();
        if (!$sessionUser) {
            output(['success'=>true,'user'=>null]);
        }
        $freshUser = (new AuthService($db))->findById((int)($sessionUser['id_user'] ?? 0));
        if (!$freshUser) {
            $_SESSION = [];
            output(['success'=>true,'user'=>null]);
        }
        $_SESSION['user'] = $freshUser;
        output(['success'=>true,'user'=>$freshUser]);
    }
    if ($action === 'logout' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', time()-42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
        }
        session_destroy();
        output(['success'=>true,'message'=>'Berhasil logout.']);
    }
    output(['success'=>false,'message'=>'Permintaan tidak dikenali.'],400);
} catch (InvalidArgumentException $e) {
    output(['success'=>false,'message'=>$e->getMessage()],422);
} catch (PDOException $e) {
    $message = $e->getCode() === '23000' ? 'Email sudah digunakan.' : 'Terjadi kesalahan database.';
    output(['success'=>false,'message'=>$message],422);
}
