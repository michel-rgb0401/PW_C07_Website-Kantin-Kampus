-- Database Website Kantin Kampus Kelompok 7
-- Nama database: kantin_unesa
-- Import file ini melalui phpMyAdmin (tab Import).
-- Engine: InnoDB | Charset: utf8mb4

CREATE DATABASE IF NOT EXISTS kantin_unesa
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kantin_unesa;

-- Tabel dibuat jika belum ada. Import ulang tidak menghapus data yang sudah tersimpan.

-- 1. Master kategori menu
CREATE TABLE IF NOT EXISTS kategori_menu (
  id_kategori INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama_kategori VARCHAR(50) NOT NULL UNIQUE,
  dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Data penjual/tenant kantin
CREATE TABLE IF NOT EXISTS penjual (
  id_penjual INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama_penjual VARCHAR(100) NOT NULL,
  dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Menu mengacu ke satu kategori dan satu penjual
CREATE TABLE IF NOT EXISTS menu (
  id_menu INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_kategori INT UNSIGNED NOT NULL,
  id_penjual INT UNSIGNED NOT NULL,
  nama_menu VARCHAR(100) NOT NULL,
  harga INT UNSIGNED NOT NULL,
  stok INT UNSIGNED NOT NULL DEFAULT 0,
  gambar VARCHAR(255) DEFAULT NULL,
  deskripsi TEXT,
  aktif TINYINT(1) NOT NULL DEFAULT 1,
  dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_menu_kategori (id_kategori),
  INDEX idx_menu_penjual (id_penjual),
  CONSTRAINT fk_menu_kategori FOREIGN KEY (id_kategori)
    REFERENCES kategori_menu(id_kategori)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_menu_penjual FOREIGN KEY (id_penjual)
    REFERENCES penjual(id_penjual)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4. Header transaksi pesanan
CREATE TABLE IF NOT EXISTS pesanan (
  id_pesanan INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama_pemesan VARCHAR(100) NOT NULL,
  tipe_pesanan ENUM('Makan di tempat','Bawa pulang') NOT NULL,
  total_harga INT UNSIGNED NOT NULL,
  status ENUM('Menunggu','Diproses','Selesai','Dibatalkan') NOT NULL DEFAULT 'Menunggu',
  tanggal_pesanan TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pesanan_tanggal (tanggal_pesanan),
  INDEX idx_pesanan_status (status)
) ENGINE=InnoDB;

-- 5. Rincian item setiap pesanan
CREATE TABLE IF NOT EXISTS detail_pesanan (
  id_detail INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_pesanan INT UNSIGNED NOT NULL,
  id_menu INT UNSIGNED NOT NULL,
  jumlah INT UNSIGNED NOT NULL,
  harga_satuan INT UNSIGNED NOT NULL,
  subtotal INT UNSIGNED NOT NULL,
  catatan VARCHAR(100) DEFAULT NULL,
  INDEX idx_detail_pesanan (id_pesanan),
  INDEX idx_detail_menu (id_menu),
  CONSTRAINT fk_detail_pesanan FOREIGN KEY (id_pesanan)
    REFERENCES pesanan(id_pesanan)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_detail_menu FOREIGN KEY (id_menu)
    REFERENCES menu(id_menu)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Data awal kategori
INSERT IGNORE INTO kategori_menu (id_kategori, nama_kategori) VALUES
(1, 'Makanan'), (2, 'Minuman'), (3, 'Snack');

-- Data awal penjual
INSERT IGNORE INTO penjual (id_penjual, nama_penjual) VALUES
(1, 'Warung Bu Sari'),
(2, 'Dapur Pak Budi'),
(3, 'Kedai Segar');

-- Data awal menu
INSERT IGNORE INTO menu
(id_menu, id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi)
VALUES
(1, 1, 1, 'Ayam Geprek', 15000, 10, 'assets/images/ayam-geprek.jpg',
 'Ayam goreng tepung dengan sambal geprek pedas, disajikan bersama nasi.'),
(2, 1, 2, 'Nasi Goreng', 12000, 8, 'assets/images/nasi-goreng.jpg',
 'Nasi goreng telur dengan acar dan kerupuk.'),
(3, 2, 1, 'Es Teh Manis', 5000, 20, 'assets/images/es-teh-manis.jpg',
 'Teh dingin dengan gula asli.'),
(4, 2, 3, 'Jus Alpukat', 10000, 5, 'assets/images/jus-alpukat.jpg',
 'Alpukat segar dengan susu cokelat.');


-- 6. Akun pengguna: admin, pembeli, dan penjual.
CREATE TABLE IF NOT EXISTS users (
  id_user INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_penjual INT UNSIGNED DEFAULT NULL,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','pembeli','penjual') NOT NULL DEFAULT 'pembeli',
  aktif TINYINT(1) NOT NULL DEFAULT 1,
  dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_penjual FOREIGN KEY (id_penjual)
    REFERENCES penjual(id_penjual)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- Hubungkan transaksi dengan akun pembeli (kompatibel MySQL 8.0+ dan MariaDB).
SET @col_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'pesanan'
    AND COLUMN_NAME = 'id_user'
);
SET @sql_col = IF(@col_exists = 0,
  'ALTER TABLE pesanan ADD COLUMN id_user INT UNSIGNED NULL AFTER id_pesanan',
  'SELECT 1');
PREPARE stmt_col FROM @sql_col;
EXECUTE stmt_col;
DEALLOCATE PREPARE stmt_col;

-- Tambahkan foreign key transaksi ke akun pengguna.
SET @fk_exists = (
  SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
  WHERE CONSTRAINT_SCHEMA = DATABASE()
    AND TABLE_NAME = 'pesanan'
    AND CONSTRAINT_NAME = 'fk_pesanan_user'
);
SET @sql_fk = IF(@fk_exists = 0,
  'ALTER TABLE pesanan ADD CONSTRAINT fk_pesanan_user FOREIGN KEY (id_user) REFERENCES users(id_user) ON UPDATE CASCADE ON DELETE SET NULL',
  'SELECT 1');
PREPARE stmt_fk FROM @sql_fk;
EXECUTE stmt_fk;
DEALLOCATE PREPARE stmt_fk;
