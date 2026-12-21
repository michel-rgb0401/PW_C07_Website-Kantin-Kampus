<?php
namespace Kantin;
class Session {
    public static function start(): void {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_set_cookie_params([
                'httponly' => true, 'secure' => !empty($_SERVER['HTTPS']),
                'samesite' => 'Lax'
            ]);
            session_start();
        }
    }
    public static function user(): ?array {
        self::start();
        return isset($_SESSION['user']) ? $_SESSION['user'] : null;
    }
    public static function requireRole(array $roles): array {
        $user = self::user();
        if (!$user || !in_array($user['role'], $roles, true)) {
            http_response_code(403);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(['success'=>false,'message'=>'Akses ditolak. Silakan login dengan akun yang sesuai.']);
            exit;
        }
        return $user;
    }
}
