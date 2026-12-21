-- Tambahan menu untuk setiap warung (Warung Bu Sari, Dapur Pak Budi, Kedai Segar).
-- File ini TIDAK mengubah kantin_unesa.sql. Import setelah kantin_unesa.sql melalui phpMyAdmin (tab Import).
--
-- Aman dijalankan berulang kali: menu yang sudah ada (nama sama pada penjual yang sama)
-- tidak akan dibuat dobel, dan ID menu dibuat otomatis sehingga tidak bentrok
-- dengan menu yang sudah ditambahkan lewat dashboard.
--
-- Gambar menu ada di folder assets/images/ (format .svg).

USE kantin_unesa;


-- Warung Bu Sari
INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif)
SELECT k.id_kategori, p.id_penjual, 'Soto Ayam', 13000, 12, 'assets/images/soto-ayam.svg',
       'Soto ayam kuah kuning hangat dengan suwiran ayam, telur rebus, soun, dan taburan bawang goreng.', 1
FROM penjual p
JOIN kategori_menu k ON k.nama_kategori = 'Makanan'
WHERE p.nama_penjual = 'Warung Bu Sari'
  AND NOT EXISTS (
    SELECT 1 FROM menu m WHERE m.id_penjual = p.id_penjual AND m.nama_menu = 'Soto Ayam'
  );

INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif)
SELECT k.id_kategori, p.id_penjual, 'Pisang Goreng', 8000, 15, 'assets/images/pisang-goreng.svg',
       'Pisang goreng tepung renyah di luar, manis dan lembut di dalam. Isi 4 potong.', 1
FROM penjual p
JOIN kategori_menu k ON k.nama_kategori = 'Snack'
WHERE p.nama_penjual = 'Warung Bu Sari'
  AND NOT EXISTS (
    SELECT 1 FROM menu m WHERE m.id_penjual = p.id_penjual AND m.nama_menu = 'Pisang Goreng'
  );

INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif)
SELECT k.id_kategori, p.id_penjual, 'Es Jeruk', 6000, 25, 'assets/images/es-jeruk.svg',
       'Perasan jeruk segar dengan es batu, pas diminum saat siang hari.', 1
FROM penjual p
JOIN kategori_menu k ON k.nama_kategori = 'Minuman'
WHERE p.nama_penjual = 'Warung Bu Sari'
  AND NOT EXISTS (
    SELECT 1 FROM menu m WHERE m.id_penjual = p.id_penjual AND m.nama_menu = 'Es Jeruk'
  );


-- Dapur Pak Budi
INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif)
SELECT k.id_kategori, p.id_penjual, 'Mie Goreng', 12000, 10, 'assets/images/mie-goreng.svg',
       'Mie goreng bumbu kecap dengan telur ceplok, sayuran, dan irisan timun.', 1
FROM penjual p
JOIN kategori_menu k ON k.nama_kategori = 'Makanan'
WHERE p.nama_penjual = 'Dapur Pak Budi'
  AND NOT EXISTS (
    SELECT 1 FROM menu m WHERE m.id_penjual = p.id_penjual AND m.nama_menu = 'Mie Goreng'
  );

INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif)
SELECT k.id_kategori, p.id_penjual, 'Bakso Sapi', 14000, 10, 'assets/images/bakso.svg',
       'Bakso sapi kenyal dalam kuah kaldu gurih, lengkap dengan mie, sawi, dan sambal.', 1
FROM penjual p
JOIN kategori_menu k ON k.nama_kategori = 'Makanan'
WHERE p.nama_penjual = 'Dapur Pak Budi'
  AND NOT EXISTS (
    SELECT 1 FROM menu m WHERE m.id_penjual = p.id_penjual AND m.nama_menu = 'Bakso Sapi'
  );

INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif)
SELECT k.id_kategori, p.id_penjual, 'Tahu Crispy', 7000, 20, 'assets/images/tahu-crispy.svg',
       'Tahu goreng tepung renyah disajikan dengan sambal dan cabai rawit.', 1
FROM penjual p
JOIN kategori_menu k ON k.nama_kategori = 'Snack'
WHERE p.nama_penjual = 'Dapur Pak Budi'
  AND NOT EXISTS (
    SELECT 1 FROM menu m WHERE m.id_penjual = p.id_penjual AND m.nama_menu = 'Tahu Crispy'
  );


-- Kedai Segar
INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif)
SELECT k.id_kategori, p.id_penjual, 'Jus Mangga', 10000, 12, 'assets/images/jus-mangga.svg',
       'Jus mangga segar dari buah matang, manis alami tanpa pemanis buatan.', 1
FROM penjual p
JOIN kategori_menu k ON k.nama_kategori = 'Minuman'
WHERE p.nama_penjual = 'Kedai Segar'
  AND NOT EXISTS (
    SELECT 1 FROM menu m WHERE m.id_penjual = p.id_penjual AND m.nama_menu = 'Jus Mangga'
  );

INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif)
SELECT k.id_kategori, p.id_penjual, 'Es Campur', 9000, 10, 'assets/images/es-campur.svg',
       'Es serut dengan sirup, susu kental manis, dan aneka topping jelly serta buah.', 1
FROM penjual p
JOIN kategori_menu k ON k.nama_kategori = 'Minuman'
WHERE p.nama_penjual = 'Kedai Segar'
  AND NOT EXISTS (
    SELECT 1 FROM menu m WHERE m.id_penjual = p.id_penjual AND m.nama_menu = 'Es Campur'
  );

INSERT INTO menu (id_kategori, id_penjual, nama_menu, harga, stok, gambar, deskripsi, aktif)
SELECT k.id_kategori, p.id_penjual, 'Kentang Goreng', 9000, 15, 'assets/images/kentang-goreng.svg',
       'Kentang goreng renyah ditaburi garam, disajikan dengan saus sambal.', 1
FROM penjual p
JOIN kategori_menu k ON k.nama_kategori = 'Snack'
WHERE p.nama_penjual = 'Kedai Segar'
  AND NOT EXISTS (
    SELECT 1 FROM menu m WHERE m.id_penjual = p.id_penjual AND m.nama_menu = 'Kentang Goreng'
  );
