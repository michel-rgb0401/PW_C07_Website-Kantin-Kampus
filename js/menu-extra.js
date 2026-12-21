// ==========================================
// TAMBAHAN: HAPUS MENU + GAMBAR PADA TABEL MENU DASHBOARD
// ==========================================
// File ini hanya MENAMBAH fitur, tanpa mengubah auth.js.
// Setiap kali auth.js merender tabel menu di dashboard penjual/admin
// (#menu-list), tabel tersebut dilengkapi dengan kolom Gambar dan kolom Aksi (tombol Hapus).

(function () {
    'use strict';

    // ---------- Gaya tambahan ----------
    const style = document.createElement('style');
    style.textContent = `
        .menu-thumb {
            display: block;
            width: 64px;
            height: 48px;
            object-fit: cover;
            border-radius: 6px;
            background: var(--muda, #e8f3ec);
        }
        .menu-thumb-ph {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 64px;
            height: 48px;
            border-radius: 6px;
            background: var(--muda, #e8f3ec);
            font-size: 1.4rem;
        }
        .menu-delete-note { margin: 0 0 12px; }
    `;
    document.head.appendChild(style);

    // ---------- Fungsi bantu ----------
    async function requestJson(url, method, body) {
        const options = {
            method: method || 'GET',
            credentials: 'same-origin',
            headers: { 'Accept': 'application/json' }
        };
        if (body) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(body);
        }
        const response = await fetch(url, options);
        const text = await response.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            throw new Error('Respons server bukan JSON. Periksa file PHP atau alamat API.');
        }
        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Permintaan gagal diproses.');
        }
        return data;
    }

    function getNoteElement() {
        let note = document.getElementById('menu-delete-message');
        if (!note) {
            const list = document.getElementById('menu-list');
            if (!list) return null;
            note = document.createElement('p');
            note.id = 'menu-delete-message';
            note.className = 'muted menu-delete-note';
            note.hidden = true;
            list.parentNode.insertBefore(note, list);
        }
        return note;
    }

    function showNote(message, type) {
        const note = getNoteElement();
        if (!note) return;
        note.hidden = !message;
        note.className = (type || 'muted') + ' menu-delete-note';
        note.textContent = message || '';
    }

    function buildThumb(menu) {
        const gambar = String(menu.gambar || '').trim();

        function placeholder() {
            const ph = document.createElement('div');
            ph.className = 'menu-thumb-ph';
            ph.setAttribute('aria-hidden', 'true');
            ph.textContent = '🍽️';
            return ph;
        }

        if (!gambar) return placeholder();

        const img = document.createElement('img');
        img.className = 'menu-thumb';
        img.alt = menu.nama_menu || 'Menu';
        img.loading = 'lazy';
        img.src = gambar;
        img.addEventListener('error', function () {
            img.replaceWith(placeholder());
        }, { once: true });
        return img;
    }

    // ---------- Hapus menu ----------
    async function deleteMenu(menu, button) {
        const yakin = confirm(
            'Hapus menu "' + menu.nama_menu + '"?\n\n' +
            'Menu yang belum pernah dipesan akan dihapus permanen. ' +
            'Menu yang sudah pernah dipesan akan dinonaktifkan agar riwayat pesanan tetap aman.'
        );
        if (!yakin) return;

        button.disabled = true;
        showNote('Menghapus menu...', 'muted');

        try {
            const data = await requestJson('api/delete-menu.php', 'POST', {
                id_menu: Number(menu.id_menu)
            });
            showNote(data.message || 'Menu berhasil dihapus.', 'ok');

            // Muat ulang tabel menu memakai fungsi bawaan auth.js bila tersedia.
            if (typeof window.loadManagedMenus === 'function') {
                window.loadManagedMenus();
            } else {
                const row = button.closest('tr');
                if (row) row.remove();
            }
        } catch (error) {
            showNote(error.message, 'err');
            button.disabled = false;
        }
    }

    // ---------- Melengkapi tabel menu ----------
    async function decorateMenuTable(table) {
        // Tandai segera agar tabel yang sama tidak diproses dua kali.
        table.dataset.extra = 'pending';

        let menus;
        try {
            const data = await requestJson('api/manage-menu.php');
            menus = Array.isArray(data.data) ? data.data : [];
        } catch (error) {
            table.dataset.extra = 'error';
            console.error('Gagal memuat data menu tambahan:', error);
            return;
        }

        // Tabel mungkin sudah diganti (mis. dimuat ulang) selama menunggu respons.
        if (!table.isConnected) return;

        const body = table.querySelector('tbody');
        const headRow = table.querySelector('thead tr');
        if (!body || !headRow) {
            table.dataset.extra = 'error';
            return;
        }

        const rows = Array.from(body.querySelectorAll('tr'));
        const sinkron = rows.length === menus.length && rows.every((row, i) => {
            const cell = row.cells[0];
            return cell && cell.textContent.trim() === String(menus[i].nama_menu).trim();
        });

        if (!sinkron) {
            // Data berubah di tengah jalan; biarkan tabel apa adanya dan coba lagi saat dirender ulang.
            table.dataset.extra = 'error';
            return;
        }

        // Header: kolom Gambar di depan, kolom Aksi di belakang.
        const thGambar = document.createElement('th');
        thGambar.textContent = 'Gambar';
        headRow.insertBefore(thGambar, headRow.firstChild);
        const thAksi = document.createElement('th');
        thAksi.textContent = 'Aksi';
        headRow.appendChild(thAksi);

        rows.forEach((row, i) => {
            const menu = menus[i];

            // Menu yang sudah dinonaktifkan (hasil "hapus" menu yang pernah dipesan) tidak ditampilkan.
            if (Number(menu.aktif) === 0) {
                row.remove();
                return;
            }

            const tdGambar = document.createElement('td');
            tdGambar.appendChild(buildThumb(menu));
            row.insertBefore(tdGambar, row.firstChild);

            const tdAksi = document.createElement('td');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-danger btn-sm';
            btn.textContent = '🗑️ Hapus';
            btn.setAttribute('aria-label', 'Hapus menu ' + menu.nama_menu);
            btn.addEventListener('click', () => deleteMenu(menu, btn));
            tdAksi.appendChild(btn);
            row.appendChild(tdAksi);
        });

        if (!body.querySelector('tr')) {
            const box = document.getElementById('menu-list');
            if (box) box.innerHTML = '<p class="muted">Belum ada menu terdaftar.</p>';
            return;
        }

        table.dataset.extra = 'done';
    }

    function scan() {
        const table = document.querySelector('#menu-list table:not([data-extra])');
        if (table) decorateMenuTable(table);
    }

    // Pantau perubahan DOM: tabel menu dirender ulang oleh auth.js setiap kali data dimuat.
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    scan();
})();
