# Tambahan Fitur: Hapus Menu, Menu Baru, dan Gambar

Semua tambahan berupa **file baru**. Satu-satunya file lama yang berubah adalah `index.html`
(ditambah 1 baris `<script src="js/menu-extra.js">` setelah `auth.js`).

## Cara memasang
1. Import `database/tambah_menu.sql` lewat phpMyAdmin (tab Import) **setelah** `kantin_unesa.sql`.
   Aman diimpor berulang kali (tidak membuat menu dobel).
2. Tekan Ctrl+F5 di browser agar `js/menu-extra.js` ikut termuat.

## Fitur hapus menu
- Login sebagai **Penjual** (atau Admin) -> tabel menu di dashboard kini punya kolom **Gambar** dan **Aksi** (tombol Hapus).
- Penjual hanya bisa menghapus menu **tokonya sendiri**; Admin bisa menghapus menu penjual mana pun.
- Menu yang **belum pernah dipesan** dihapus permanen.
- Menu yang **sudah pernah dipesan** tidak dihapus permanen supaya riwayat pesanan tetap utuh.
  Menu itu dinonaktifkan (`aktif=0`, `stok=0`): hilang dari daftar pembeli dan tidak bisa dipesan lagi.

## Menu baru (9 menu, masing-masing dengan gambar di `assets/images/`)
| Warung | Menu |
|---|---|
| Warung Bu Sari | Soto Ayam, Pisang Goreng, Es Jeruk |
| Dapur Pak Budi | Mie Goreng, Bakso Sapi, Tahu Crispy |
| Kedai Segar | Jus Mangga, Es Campur, Kentang Goreng |

Gambar berupa ilustrasi vektor (`.svg`). Untuk memakai foto asli, simpan foto dengan nama yang sama
(mis. `soto-ayam.jpg`) lalu ubah kolom `gambar` menu tersebut, atau isi "Path Gambar" saat menambah menu.

## File baru
- `api/delete-menu.php`
- `js/menu-extra.js`
- `database/tambah_menu.sql`
- `assets/images/*.svg` (9 file)
- `PANDUAN-TAMBAHAN.md`
