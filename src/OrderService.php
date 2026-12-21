<?php
namespace Kantin;

use PDO;
use RuntimeException;

class OrderService {
    public function __construct(private PDO $db) {}

    public function create(array $items, string $tipe, string $nama, int $userId): int {
        if (!$items) {
            throw new RuntimeException('Keranjang masih kosong.');
        }
        if (!in_array($tipe, ['Makan di tempat', 'Bawa pulang'], true)) {
            throw new RuntimeException('Tipe pesanan tidak valid.');
        }
        if (trim($nama) === '') {
            throw new RuntimeException('Nama pemesan wajib diisi.');
        }

        // Gabungkan item dengan id_menu yang sama agar validasi stok tidak terlewat
        $grouped = [];
        foreach ($items as $item) {
            $id = (int)($item['id_menu'] ?? 0);
            $qty = (int)($item['jumlah'] ?? 0);
            if ($id < 1 || $qty < 1) {
                throw new RuntimeException('Data item pesanan tidak valid.');
            }
            $note = trim((string)($item['catatan'] ?? ''));
            if (!isset($grouped[$id])) {
                $grouped[$id] = ['jumlah' => 0, 'catatan' => []];
            }
            $grouped[$id]['jumlah'] += $qty;
            if ($note !== '') {
                $grouped[$id]['catatan'][] = $note;
            }
        }

        $this->db->beginTransaction();
        try {
            $total = 0;
            $valid = [];
            $get = $this->db->prepare(
                'SELECT id_menu, nama_menu, harga, stok FROM menu WHERE id_menu = ? AND aktif = 1 FOR UPDATE'
            );

            foreach ($grouped as $id => $entry) {
                $qty = $entry['jumlah'];
                $get->execute([$id]);
                $m = $get->fetch();
                if (!$m) {
                    throw new RuntimeException('Menu tidak ditemukan atau sudah dinonaktifkan.');
                }
                if ((int)$m['stok'] < $qty) {
                    throw new RuntimeException('Stok ' . $m['nama_menu'] . ' tidak mencukupi.');
                }
                $sub = (int)$m['harga'] * $qty;
                $total += $sub;
                $joinedNote = implode('; ', $entry['catatan']);
                $catatan = function_exists('mb_substr')
                    ? mb_substr($joinedNote, 0, 100)
                    : substr($joinedNote, 0, 100);
                $valid[] = [
                    'menu' => $m,
                    'jumlah' => $qty,
                    'subtotal' => $sub,
                    'catatan' => $catatan,
                ];
            }

            $ins = $this->db->prepare(
                'INSERT INTO pesanan (id_user, nama_pemesan, tipe_pesanan, total_harga, status) VALUES (?, ?, ?, ?, ?)'
            );
            $ins->execute([$userId, trim($nama), $tipe, $total, 'Menunggu']);
            $orderId = (int)$this->db->lastInsertId();

            $detail = $this->db->prepare(
                'INSERT INTO detail_pesanan (id_pesanan, id_menu, jumlah, harga_satuan, subtotal, catatan) VALUES (?, ?, ?, ?, ?, ?)'
            );
            $stock = $this->db->prepare(
                'UPDATE menu SET stok = stok - ? WHERE id_menu = ?'
            );

            foreach ($valid as $v) {
                $detail->execute([
                    $orderId,
                    $v['menu']['id_menu'],
                    $v['jumlah'],
                    $v['menu']['harga'],
                    $v['subtotal'],
                    $v['catatan'],
                ]);
                $stock->execute([$v['jumlah'], $v['menu']['id_menu']]);
            }

            $this->db->commit();
            return $orderId;
        } catch (\Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }
}
