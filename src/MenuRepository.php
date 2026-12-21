<?php
namespace Kantin;

use PDO;

class MenuRepository {
    public function __construct(private PDO $db) {}

    public function all(): array {
        $sql = "SELECT
                    m.id_menu,
                    m.nama_menu,
                    k.nama_kategori AS kategori,
                    m.harga,
                    m.stok,
                    p.nama_penjual AS penjual,
                    m.gambar,
                    m.deskripsi
                FROM menu m
                INNER JOIN kategori_menu k ON k.id_kategori = m.id_kategori
                INNER JOIN penjual p ON p.id_penjual = m.id_penjual
                WHERE m.aktif = 1
                ORDER BY m.id_menu";
        return $this->db->query($sql)->fetchAll();
    }

    public function find(int $id): ?array {
        $sql = "SELECT
                    m.*,
                    k.nama_kategori AS kategori,
                    p.nama_penjual AS penjual
                FROM menu m
                INNER JOIN kategori_menu k ON k.id_kategori = m.id_kategori
                INNER JOIN penjual p ON p.id_penjual = m.id_penjual
                WHERE m.id_menu = ?";
        $q = $this->db->prepare($sql);
        $q->execute([$id]);
        return $q->fetch() ?: null;
    }
}
