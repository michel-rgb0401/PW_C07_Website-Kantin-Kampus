<?php
namespace Kantin;
use PDO;

class AuthService {
    public function __construct(private PDO $db) {}

    public function login(string $email, string $password): ?array {
        $q = $this->db->prepare("SELECT u.id_user, u.id_penjual, p.nama_penjual, u.nama, u.email, u.password, u.role, u.dibuat_pada
                                 FROM users u
                                 LEFT JOIN penjual p ON p.id_penjual = u.id_penjual
                                 WHERE u.email = ? AND u.aktif = 1 LIMIT 1");
        $q->execute([strtolower(trim($email))]);
        $user = $q->fetch();
        if (!$user || !password_verify($password, $user['password'])) return null;
        unset($user['password']);
        return $user;
    }

    public function findById(int $idUser): ?array {
        $q = $this->db->prepare("SELECT u.id_user, u.id_penjual, p.nama_penjual, u.nama, u.email, u.role, u.dibuat_pada
                                 FROM users u
                                 LEFT JOIN penjual p ON p.id_penjual = u.id_penjual
                                 WHERE u.id_user = ? AND u.aktif = 1 LIMIT 1");
        $q->execute([$idUser]);
        return $q->fetch() ?: null;
    }

    public function registerBuyer(string $nama, string $email, string $password): int {
        $nama = trim($nama); $email = strtolower(trim($email));
        if ($nama === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
            throw new \InvalidArgumentException('Nama, email valid, dan password minimal 8 karakter wajib diisi.');
        }
        $q = $this->db->prepare("INSERT INTO users (nama,email,password,role) VALUES (?,?,?,'pembeli')");
        $q->execute([$nama, $email, password_hash($password, PASSWORD_DEFAULT)]);
        return (int)$this->db->lastInsertId();
    }
}
