# Website Kantin Kampus — UAS Pemrograman Web

**Mata kuliah:** Pemrograman Web  
**Kelas:** D4 MI 2025C  
**Kelompok:** 7  
**Topik:** Website Kantin Kampus  
**Dosen:** Ari Kurniawan, S.Kom., M.T.

## Deskripsi
Website Kantin Kampus membantu mahasiswa melihat menu, harga, kategori, penjual, dan stok, memasukkan menu ke keranjang, lalu membuat pesanan secara daring. Aplikasi juga dilengkapi autentikasi serta dashboard khusus untuk **Admin**, **Penjual**, dan **Pembeli**.

## Fitur
- Login dan logout dengan session PHP (`session_regenerate_id`).
- Registrasi mandiri khusus role `pembeli` (password di-hash dengan `password_hash`).
- Tiga role pengguna: `admin`, `penjual`, dan `pembeli` dengan proteksi hak akses di sisi server.
- Dashboard **Admin**: melihat daftar pengguna, seluruh menu, menambah/menghapus menu, melihat dan memperbarui status semua transaksi.
- Dashboard **Penjual**: mengelola menu milik tokonya sendiri (tambah & hapus/nonaktifkan), melihat pesanan terkait tokonya, dan memperbarui status pesanan.
- Area **Pembeli**: dashboard ringkasan, daftar menu dengan pencarian, filter kategori, pengurutan harga, detail menu, validasi jumlah pesanan, keranjang belanja, checkout, riwayat pesanan, dan profil pengguna.
- Penyimpanan pesanan ke MySQL serta pengurangan stok atomik melalui transaksi database PDO (`FOR UPDATE`).
- Tampilan responsif dan navigasi halaman dinamis menggunakan Ajax/jQuery.

## Teknologi
HTML5, CSS3, JavaScript, jQuery 3.7.1, PHP Native 8+, MySQL, PDO, dan Composer untuk PSR-4 autoload class PHP. **Tidak menggunakan Bootstrap, Laravel, CodeIgniter, Symfony, atau framework PHP/CSS lainnya.**

## Struktur database
Database bernama `kantin_unesa` dengan **6 tabel**:
1. `kategori_menu` — master kategori makanan, minuman, dan snack.
2. `penjual` — data tenant/penjual kantin.
3. `menu` — data menu, harga, stok, gambar, status aktif, serta relasi kategori dan penjual.
4. `users` — akun pengguna (`admin`, `penjual`, `pembeli`) dengan password ter-hash.
5. `pesanan` — informasi utama transaksi (header), terhubung ke `users`.
6. `detail_pesanan` — rincian item menu dalam setiap transaksi.

Relasi:
- `kategori_menu` 1 : N `menu`
- `penjual` 1 : N `menu`
- `penjual` 1 : N `users` (nullable untuk admin & pembeli)
- `users` 1 : N `pesanan` (nullable untuk kompatibilitas data lama)
- `pesanan` 1 : N `detail_pesanan`
- `menu` 1 : N `detail_pesanan`

## Menjalankan aplikasi
1. Ekstrak folder `PWUT_C07_25091397107` ke `C:/xampp/htdocs/`.
2. Jalankan **Apache** dan **MySQL** dari XAMPP Control Panel.
3. Buka phpMyAdmin (`http://localhost/phpmyadmin`), pilih tab **Import**, lalu impor `database/kantin_unesa.sql`.
4. (Opsional, disarankan) Impor `database/tambah_menu.sql` untuk menambahkan 9 menu ekstra beserta ilustrasi SVG.
5. Periksa `config/config.php`. Default XAMPP: host `127.0.0.1`, database `kantin_unesa`, username `root`, password kosong.
6. Buka terminal di folder proyek dan jalankan `composer install` (jika folder `vendor/` belum tersedia).
7. Buka `http://localhost/PWUT_C07_25091397107/setup-akun-demo.php` satu kali untuk membuat akun demo Admin dan Penjual. Setelah berhasil, **segera hapus** file `setup-akun-demo.php` dari folder proyek.
8. Buka `http://localhost/PWUT_C07_25091397107/` untuk login sebagai Admin/Penjual, atau mendaftar sebagai Pembeli.

## Composer dan ketentuan tanpa framework
`composer.json` hanya digunakan untuk memetakan namespace `Kantin\` ke folder `src/` (PSR-4 autoload). Composer bukan framework. File `api/init.php` hanya menjalankan inisialisasi API dan koneksi database, bukan Bootstrap Framework.

## Daftar endpoint API
- `POST api/auth.php?action=login` — login pengguna (verifikasi password & role).
- `POST api/auth.php?action=register` — registrasi mandiri khusus pembeli.
- `GET api/auth.php?action=me` — mengambil data user dari session aktif.
- `POST api/auth.php?action=logout` — mengakhiri session pengguna.
- `GET api/menu.php` — mengambil seluruh daftar menu aktif dari MySQL.
- `POST api/orders.php` — menyimpan pesanan baru (role `pembeli`) dengan transaksi database.
- `GET/POST api/manage-menu.php` — melihat opsi kategori/penjual, daftar menu, dan menambah menu (role `admin`, `penjual`).
- `POST/DELETE api/delete-menu.php` — menghapus menu permanen atau menonaktifkan menu yang sudah pernah dipesan (role `admin`, `penjual`).
- `GET/POST api/manage-orders.php` — melihat daftar transaksi sesuai role dan memperbarui status pesanan (role `admin`, `penjual`).
- `GET api/manage-users.php` — melihat daftar seluruh akun pengguna (khusus role `admin`).

## Akun demo awal
Dibuat melalui `setup-akun-demo.php` (hanya berjalan jika tabel `users` masih kosong):
- Admin: `admin@kantin.local` / `Admin123!`
- Penjual 1 (Warung Bu Sari): `penjual1@kantin.local` / `Penjual123!`
- Penjual 2 (Dapur Pak Budi): `penjual2@kantin.local` / `Penjual123!`
- Penjual 3 (Kedai Segar): `penjual3@kantin.local` / `Penjual123!`

Registrasi publik hanya membuat role `pembeli`. Ganti password demo sebelum aplikasi dipakai secara publik.

## Catatan pengumpulan UAS
- Lengkapi nama/NIM dan pembagian tugas aktual anggota 2 & 3 pada laporan PDF (`PW_C07_Website-Kantin-Kampus.pdf`).
- Tempelkan tautan video YouTube dan repositori GitHub/Google Drive di lembar cover laporan sebelum dikirim ke `arikurniawan@unesa.ac.id`.
