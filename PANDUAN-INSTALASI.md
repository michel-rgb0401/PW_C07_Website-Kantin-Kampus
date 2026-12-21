# Panduan Instalasi Kantin Kampus

## Kebutuhan
- XAMPP dengan Apache, MySQL, dan PHP 8.0 atau lebih baru.
- Composer 2.
- Browser modern.

## Instalasi
1. Ekstrak folder `PWUT_C07_25091397107` ke `C:/xampp/htdocs/`.
2. Jalankan Apache dan MySQL dari XAMPP Control Panel.
3. Buka `http://localhost/phpmyadmin`.
4. Pilih tab **Import**, pilih file `database/kantin_unesa.sql`, lalu klik **Import/Go**. File SQL membuat database `kantin_unesa`, enam tabel, relasi foreign key, dan data menu awal.
5. Buka `config/config.php`. Pengaturan bawaan: host `127.0.0.1`, database `kantin_unesa`, username `root`, password kosong. Sesuaikan password jika MySQL lokal menggunakan password.
6. Buka terminal pada folder proyek dan jalankan `composer install`. Perintah ini membuat folder `vendor/` untuk autoload class PHP, bukan memasang framework.
7. Buka `http://localhost/PWUT_C07_25091397107/setup-akun-demo.php` satu kali untuk membuat akun demo admin dan penjual.
8. Setelah muncul pesan akun demo berhasil dibuat, hapus file `setup-akun-demo.php` dari folder proyek.
9. Buka `http://localhost/PWUT_C07_25091397107/` untuk login. Pembeli dapat mendaftar dari halaman login.

## Uji fungsi
1. Buka daftar menu dan pastikan menu tampil dari database.
2. Tambahkan menu ke keranjang.
3. Isi nama pemesan dan pilih tipe pesanan.
4. Tekan Checkout.
5. Periksa phpMyAdmin: data transaksi tersimpan pada `pesanan`, rinciannya pada `detail_pesanan`, dan stok berkurang pada `menu`.

## Struktur database
- `kategori_menu`: kategori menu.
- `penjual`: tenant/penjual.
- `menu`: menu dengan foreign key ke kategori dan penjual.
- `pesanan`: header transaksi.
- `users`: akun pengguna (admin, penjual, pembeli).
- `detail_pesanan`: detail menu per transaksi.

## Catatan
Import ulang SQL tidak menghapus tabel atau transaksi yang sudah ada. Jika ingin mengosongkan database untuk pengujian dari awal, lakukan backup terlebih dahulu lalu kosongkan tabel melalui phpMyAdmin.


## Akun demo
- Admin: `admin@kantin.local` / `Admin123!`
- Penjual 1: `penjual1@kantin.local` / `Penjual123!`
- Penjual 2: `penjual2@kantin.local` / `Penjual123!`
- Penjual 3: `penjual3@kantin.local` / `Penjual123!`

Form registrasi hanya menerima akun pembeli. Admin dan penjual dibuat melalui setup awal, bukan registrasi umum. Hapus `setup-akun-demo.php` setelah digunakan dan ganti password demo.
