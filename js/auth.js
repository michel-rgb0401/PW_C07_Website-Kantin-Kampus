// ==========================================
// 1. ELEMEN HALAMAN & KONFIGURASI ROLE LOGIN
// ==========================================

const authPanel = document.getElementById('auth-panel');
const appShell = document.getElementById('app-shell');
const buyerApp = document.getElementById('buyer-app');
const roleDashboard = document.getElementById('role-dashboard');
const authMessage = document.getElementById('auth-message');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegisterBtn = document.getElementById('show-register');
const showLoginBtn = document.getElementById('show-login');
const roleTabs = document.querySelectorAll('[data-login-role]');
const loginRoleDesc = document.getElementById('login-role-desc');
const loginSubmitBtn = document.getElementById('login-submit');
const roleRegisterNote = document.getElementById('role-register-note');

const logoutModal = document.getElementById('logout-modal');
const logoutUserName = document.getElementById('logout-user-name');
const logoutUserEmail = document.getElementById('logout-user-email');
const logoutUserRole = document.getElementById('logout-user-role');
const logoutExtraNote = document.getElementById('logout-extra-note');
const logoutError = document.getElementById('logout-error');
const cancelLogoutBtn = document.getElementById('cancel-logout');
const confirmLogoutBtn = document.getElementById('confirm-logout');

const ROLE_CONFIG = {
    pembeli: {
        label: 'Pembeli',
        desc: 'Masuk sebagai <b>Pembeli</b> untuk memesan menu kantin dan melihat riwayat pesanan.',
        canRegister: true,
        note: ''
    },
    penjual: {
        label: 'Penjual',
        desc: 'Masuk sebagai <b>Penjual</b> untuk mengelola menu toko dan memproses pesanan masuk.',
        canRegister: false,
        note: 'Akun penjual dibuat oleh admin/pengelola kantin.'
    },
    admin: {
        label: 'Admin',
        desc: 'Masuk sebagai <b>Admin</b> untuk mengelola pengguna, seluruh menu, dan transaksi kantin.',
        canRegister: false,
        note: 'Akses khusus administrator sistem kantin.'
    }
};

let currentUser = null;
let selectedLoginRole = 'pembeli';
let buyerScriptLoaded = false;


// ==========================================
// 2. FUNGSI KOMUNIKASI DENGAN PHP
// ==========================================

async function apiRequest(url, method = 'GET', body = null) {
    const options = {
        method: method,
        credentials: 'same-origin',
        headers: {
            'Accept': 'application/json'
        }
    };

    if (body !== null) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const text = await response.text();

    let data;
    try {
        data = JSON.parse(text);
    } catch (error) {
        throw new Error(
            'Respons server bukan JSON. Periksa file PHP atau alamat API.'
        );
    }

    if (!response.ok || !data.success) {
        throw new Error(data.message || 'Permintaan gagal diproses.');
    }

    return data;
}

async function authRequest(action, method = 'GET', body = null) {
    return await apiRequest(
        `api/auth.php?action=${encodeURIComponent(action)}`,
        method,
        body
    );
}


// ==========================================
// 3. PESAN & PENGATURAN MENU LOGIN 3 ROLE
// ==========================================

function setAuthMessage(message = '', type = 'info') {
    authMessage.textContent = message;
    authMessage.className = 'auth-msg';
    if (message) {
        authMessage.classList.add(`auth-msg-${type}`);
    }
}

function updateLoginRoleUI(role) {
    if (!ROLE_CONFIG[role]) return;
    selectedLoginRole = role;
    const cfg = ROLE_CONFIG[role];

    roleTabs.forEach(tab => {
        const active = tab.dataset.loginRole === role;
        tab.classList.toggle('aktif', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    loginRoleDesc.innerHTML = cfg.desc;
    loginSubmitBtn.textContent = `Masuk sebagai ${cfg.label}`;

    if (loginForm.hidden === false) {
        showRegisterBtn.hidden = !cfg.canRegister;
        roleRegisterNote.hidden = cfg.canRegister;
        roleRegisterNote.textContent = cfg.note;
    }
}

function showLoginView() {
    loginForm.hidden = false;
    registerForm.hidden = true;
    showLoginBtn.hidden = true;
    updateLoginRoleUI(selectedLoginRole);
    setAuthMessage('');
}

function showRegisterView() {
    loginForm.hidden = true;
    registerForm.hidden = false;
    showRegisterBtn.hidden = true;
    showLoginBtn.hidden = false;
    roleRegisterNote.hidden = true;
    setAuthMessage('');
}

roleTabs.forEach(tab => {
    tab.addEventListener('click', function () {
        updateLoginRoleUI(this.dataset.loginRole);
        if (loginForm.hidden) {
            showLoginView();
        } else {
            setAuthMessage('');
        }
    });
});


// ==========================================
// 4. TAMPILAN LOGIN DAN KONFIRMASI LOGOUT
// ==========================================

function showAuth(message = '', type = 'info') {
    currentUser = null;

    closeLogoutModal();
    authPanel.hidden = false;
    appShell.hidden = true;
    buyerApp.hidden = true;
    roleDashboard.hidden = true;
    roleDashboard.innerHTML = '';

    const konten = document.getElementById('konten');
    if (konten) {
        konten.innerHTML = '<p class="loading">Memuat...</p>';
    }

    if (location.hash) {
        history.replaceState(null, '', location.pathname + location.search);
    }

    loginForm.reset();
    registerForm.reset();
    showLoginView();
    setAuthMessage(message, type);
}

function buildProfileCardHtml(user) {
    const roleLabel = ROLE_CONFIG[user.role]?.label || user.role;
    const initials = String(user.nama || 'U')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0]?.toUpperCase() || '')
        .join('') || 'U';
    const joinedAt = user.dibuat_pada
        ? escapeHtml(user.dibuat_pada)
        : 'Tersimpan di sistem';

    return `
        <section class="profile-card">
            <div class="profile-header">
                <div class="profile-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
                <div>
                    <h3>${escapeHtml(user.nama)}</h3>
                    <span class="role-badge">${escapeHtml(roleLabel)}</span>
                </div>
            </div>
            <div class="profile-grid">
                <div class="profile-item">
                    <span>ID Pengguna</span>
                    <strong>#${Number(user.id_user || 0)}</strong>
                </div>
                <div class="profile-item">
                    <span>Email Akun</span>
                    <strong>${escapeHtml(user.email)}</strong>
                </div>
                <div class="profile-item">
                    <span>Peran</span>
                    <strong>${escapeHtml(roleLabel)}</strong>
                </div>
                ${user.role === 'penjual' ? `
                    <div class="profile-item">
                        <span>Toko / Tenant</span>
                        <strong>${escapeHtml(user.nama_penjual || ('Penjual #' + Number(user.id_penjual || 0)))}</strong>
                    </div>
                ` : ''}
                <div class="profile-item">
                    <span>Status Akun</span>
                    <strong class="ok">Aktif</strong>
                </div>
                <div class="profile-item">
                    <span>Terdaftar Sejak</span>
                    <strong>${joinedAt}</strong>
                </div>
            </div>
            <div class="profile-actions">
                <button type="button" class="btn btn-danger" data-open-logout>
                    🚪 Logout dari Akun
                </button>
            </div>
        </section>
    `;
}

window.renderUserProfileHtml = buildProfileCardHtml;
window.openLogoutModal = openLogoutModal;

function openLogoutModal() {
    if (!currentUser) return;

    logoutUserName.textContent = currentUser.nama || '-';
    logoutUserEmail.textContent = currentUser.email || '-';
    logoutUserRole.textContent = ROLE_CONFIG[currentUser.role]?.label || currentUser.role || '-';

    if (currentUser.role === 'pembeli') {
        logoutExtraNote.textContent =
            'Sesi kamu akan diakhiri dan kamu akan kembali ke halaman login. Isi keranjang di browser tetap tersimpan.';
    } else {
        logoutExtraNote.textContent =
            'Sesi dashboard akan diakhiri dan kamu perlu login ulang untuk mengelola data kantin.';
    }

    logoutError.hidden = true;
    logoutError.textContent = '';
    cancelLogoutBtn.disabled = false;
    confirmLogoutBtn.disabled = false;
    confirmLogoutBtn.textContent = 'Ya, Keluar';

    logoutModal.hidden = false;
    cancelLogoutBtn.focus();
}

function closeLogoutModal() {
    if (!logoutModal) return;
    logoutModal.hidden = true;
    logoutError.hidden = true;
    logoutError.textContent = '';
}


// ==========================================
// 5. MEMUAT APLIKASI PEMBELI
// ==========================================

function loadBuyerScript() {
    return new Promise((resolve, reject) => {
        if (buyerScriptLoaded && typeof window.initBuyerApp === 'function') {
            resolve();
            return;
        }

        const oldScript = document.querySelector('script[data-buyer-script]');
        if (oldScript) {
            oldScript.addEventListener('load', resolve, { once: true });
            oldScript.addEventListener('error', reject, { once: true });
            return;
        }

        window.__managedBuyerInit = true;
        const script = document.createElement('script');
        script.src = 'js/app.js?v=20261216';
        script.dataset.buyerScript = 'true';

        script.onload = () => {
            buyerScriptLoaded = true;
            resolve();
        };

        script.onerror = () => {
            reject(new Error('File js/app.js gagal dimuat.'));
        };

        document.body.appendChild(script);
    });
}


// ==========================================
// 6. DASHBOARD ADMIN DAN PENJUAL
// ==========================================

function renderManagementDashboard(user) {
    const admin = user.role === 'admin';

    roleDashboard.innerHTML = `
        <div class="dashboard-header">
            <div>
                <h2>Dashboard ${admin ? 'Admin' : 'Penjual'}</h2>
                <p>
                    ${admin
                        ? 'Kelola pengguna, menu, dan transaksi kantin.'
                        : 'Kelola menu dan pesanan dari toko kamu.'}
                </p>
            </div>
            <button id="dashboard-logout-btn" class="btn-logout-trigger" type="button">
                🚪 Logout dari Dashboard
            </button>
        </div>

        <div class="dashboard-tabs" role="tablist" aria-label="Menu dashboard">
            <button type="button" class="dashboard-tab aktif" data-dash-tab="panel">
                📊 Panel Kelola
            </button>
            <button type="button" class="dashboard-tab" data-dash-tab="profil">
                👤 Profil Pengguna
            </button>
        </div>

        <div id="dash-tab-panel">
        ${admin ? `
            <section class="role-card">
                <h3>Daftar Pengguna</h3>
                <div id="user-list">Memuat...</div>
            </section>
        ` : ''}

        <section class="role-card">
            <h3>${admin ? 'Semua Menu' : 'Menu Toko Saya'}</h3>

            <form id="menu-create-form">
                <div class="role-form-grid">
                    ${admin ? `
                        <label>Penjual
                            <select name="id_penjual" id="select-penjual" required>
                                <option value="">Memuat penjual...</option>
                            </select>
                        </label>
                    ` : ''}

                    <label>Nama Menu
                        <input name="nama_menu" maxlength="100" required placeholder="Contoh: Soto Ayam">
                    </label>

                    <label>Kategori
                        <select name="id_kategori" id="select-kategori" required>
                            <option value="1">Makanan</option>
                            <option value="2">Minuman</option>
                            <option value="3">Snack</option>
                        </select>
                    </label>

                    <label>Harga (Rp)
                        <input name="harga" type="number" min="1" required placeholder="15000">
                    </label>

                    <label>Stok
                        <input name="stok" type="number" min="0" required placeholder="10">
                    </label>

                    <label>Deskripsi
                        <input name="deskripsi" maxlength="500" placeholder="Keterangan singkat menu">
                    </label>

                    <label>Path Gambar (opsional)
                        <input name="gambar" maxlength="255" placeholder="assets/images/soto-ayam.jpg">
                    </label>
                </div>

                <div class="role-form-actions">
                    <button class="btn" type="submit">Tambah Menu</button>
                    <span id="menu-message" class="muted"></span>
                </div>
            </form>

            <div id="menu-list">Memuat...</div>
        </section>

        <section class="role-card">
            <h3>${admin ? 'Semua Transaksi' : 'Pesanan Toko Saya'}</h3>
            <p id="order-message" class="muted" hidden></p>
            <div id="order-list">Memuat...</div>
        </section>
        </div>

        <div id="dash-tab-profil" hidden>
            ${buildProfileCardHtml(user)}
        </div>
    `;

    function switchManagementTab(tabName) {
        const isProfil = tabName === 'profil';
        document.getElementById('dash-tab-panel').hidden = isProfil;
        document.getElementById('dash-tab-profil').hidden = !isProfil;
        roleDashboard.querySelectorAll('[data-dash-tab]').forEach(btn => {
            btn.classList.toggle('aktif', btn.dataset.dashTab === tabName);
        });
    }

    roleDashboard.querySelectorAll('[data-dash-tab]').forEach(btn => {
        btn.addEventListener('click', () => switchManagementTab(btn.dataset.dashTab));
    });

    const profileLogoutBtn = roleDashboard.querySelector('[data-open-logout]');
    if (profileLogoutBtn) {
        profileLogoutBtn.addEventListener('click', openLogoutModal);
    }

    roleDashboard.__switchTab = switchManagementTab;

    document.getElementById('dashboard-logout-btn')
        .addEventListener('click', openLogoutModal);

    loadMenuFormOptions(admin);
    loadManagedMenus();
    loadManagedOrders();

    if (admin) {
        loadUsers();
    }

    document.getElementById('menu-create-form')
        .addEventListener('submit', async function (e) {
            e.preventDefault();

            const formEl = e.currentTarget;
            const form = new FormData(formEl);
            const payload = Object.fromEntries(form.entries());

            ['id_penjual', 'id_kategori', 'harga', 'stok'].forEach(key => {
                if (payload[key] !== undefined && payload[key] !== '') {
                    payload[key] = Number(payload[key]);
                }
            });

            const message = document.getElementById('menu-message');
            const submitBtn = formEl.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            message.className = 'muted';
            message.textContent = 'Menyimpan menu...';

            try {
                const data = await apiRequest('api/manage-menu.php', 'POST', payload);
                message.className = 'ok';
                message.textContent = data.message || 'Menu berhasil ditambahkan.';
                formEl.reset();
                loadManagedMenus();
            } catch (error) {
                message.className = 'err';
                message.textContent = error.message;
            } finally {
                submitBtn.disabled = false;
            }
        });
}

async function loadMenuFormOptions(isAdmin) {
    const categorySelect = document.getElementById('select-kategori');
    const sellerSelect = document.getElementById('select-penjual');

    try {
        const data = await apiRequest('api/manage-menu.php?action=options');

        if (categorySelect && Array.isArray(data.categories) && data.categories.length) {
            categorySelect.innerHTML = data.categories.map(cat =>
                `<option value="${Number(cat.id_kategori)}">${escapeHtml(cat.nama_kategori)}</option>`
            ).join('');
        }

        if (isAdmin && sellerSelect) {
            const sellers = Array.isArray(data.sellers) ? data.sellers : [];
            if (sellers.length) {
                sellerSelect.innerHTML = '<option value="">-- Pilih penjual --</option>' +
                    sellers.map(s =>
                        `<option value="${Number(s.id_penjual)}">${escapeHtml(s.nama_penjual)}</option>`
                    ).join('');
            } else {
                sellerSelect.innerHTML = '<option value="">Belum ada penjual</option>';
            }
        }
    } catch (error) {
        if (isAdmin && sellerSelect) {
            sellerSelect.innerHTML = '<option value="">Gagal memuat penjual</option>';
        }
    }
}


// ==========================================
// 7. MENAMPILKAN MENU
// ==========================================

async function loadManagedMenus() {
    const box = document.getElementById('menu-list');
    if (!box) return;

    try {
        const data = await apiRequest('api/manage-menu.php');
        const menus = Array.isArray(data.data) ? data.data : [];

        if (!menus.length) {
            box.innerHTML = '<p class="muted">Belum ada menu terdaftar.</p>';
            return;
        }

        box.innerHTML = `
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Menu</th>
                            <th>Kategori</th>
                            <th>Penjual</th>
                            <th>Harga</th>
                            <th>Stok</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${menus.map(menu => `
                            <tr>
                                <td>${escapeHtml(menu.nama_menu)}</td>
                                <td>${escapeHtml(menu.nama_kategori)}</td>
                                <td>${escapeHtml(menu.nama_penjual)}</td>
                                <td>Rp${Number(menu.harga).toLocaleString('id-ID')}</td>
                                <td>${Number(menu.stok)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        box.innerHTML = `<p class="err">${escapeHtml(error.message)}</p>`;
    }
}


// ==========================================
// 8. MENAMPILKAN PESANAN
// ==========================================

async function loadManagedOrders() {
    const box = document.getElementById('order-list');
    const orderMessage = document.getElementById('order-message');
    if (!box) return;

    try {
        const data = await apiRequest('api/manage-orders.php');
        const orders = Array.isArray(data.data) ? data.data : [];

        if (!orders.length) {
            box.innerHTML = '<p class="muted">Belum ada pesanan.</p>';
            return;
        }

        box.innerHTML = `
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>Pemesan</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders.map(order => `
                            <tr>
                                <td>#${Number(order.id_pesanan)}</td>
                                <td>${escapeHtml(order.nama_pemesan || order.pembeli || 'Pembeli')}</td>
                                <td>Rp${Number(order.total_harga).toLocaleString('id-ID')}</td>
                                <td>${escapeHtml(order.status)}</td>
                                <td>
                                    <div class="order-action-cell">
                                        <select data-order="${Number(order.id_pesanan)}">
                                            ${['Menunggu', 'Diproses', 'Selesai', 'Dibatalkan']
                                                .map(status => `
                                                    <option value="${status}" ${order.status === status ? 'selected' : ''}>
                                                        ${status}
                                                    </option>
                                                `).join('')}
                                        </select>
                                        <button
                                            type="button"
                                            class="btn btn-sm"
                                            data-save-order="${Number(order.id_pesanan)}">
                                            Simpan
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        box.querySelectorAll('[data-save-order]').forEach(button => {
            button.addEventListener('click', async function () {
                const id = this.dataset.saveOrder;
                const select = box.querySelector(`[data-order="${id}"]`);

                this.disabled = true;
                if (orderMessage) {
                    orderMessage.hidden = false;
                    orderMessage.className = 'muted';
                    orderMessage.textContent = `Menyimpan status pesanan #${id}...`;
                }

                try {
                    const result = await apiRequest('api/manage-orders.php', 'POST', {
                        id_pesanan: Number(id),
                        status: select.value
                    });

                    if (orderMessage) {
                        orderMessage.hidden = false;
                        orderMessage.className = 'ok';
                        orderMessage.textContent = result.message || 'Status pesanan berhasil diperbarui.';
                    }

                    loadManagedOrders();
                } catch (error) {
                    if (orderMessage) {
                        orderMessage.hidden = false;
                        orderMessage.className = 'err';
                        orderMessage.textContent = error.message;
                    }
                    this.disabled = false;
                }
            });
        });
    } catch (error) {
        box.innerHTML = `<p class="err">${escapeHtml(error.message)}</p>`;
    }
}


// ==========================================
// 9. MENAMPILKAN PENGGUNA (ADMIN)
// ==========================================

async function loadUsers() {
    const box = document.getElementById('user-list');
    if (!box) return;

    try {
        const data = await apiRequest('api/manage-users.php');
        const users = Array.isArray(data.data) ? data.data : [];

        if (!users.length) {
            box.innerHTML = '<p class="muted">Belum ada pengguna.</p>';
            return;
        }

        box.innerHTML = `
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Nama</th>
                            <th>Email</th>
                            <th>Role</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(user => `
                            <tr>
                                <td>${escapeHtml(user.nama)}</td>
                                <td>${escapeHtml(user.email)}</td>
                                <td><span class="role-badge">${escapeHtml(user.role)}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        box.innerHTML = `<p class="err">${escapeHtml(error.message)}</p>`;
    }
}


// ==========================================
// 10. FUNGSI MENCEGAH HTML BERBAHAYA
// ==========================================

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[character]));
}


// ==========================================
// 11. MENGATUR DASHBOARD BERDASARKAN ROLE
// ==========================================

async function renderRole(user) {
    if (!user || !['admin', 'pembeli', 'penjual'].includes(user.role)) {
        showAuth('Data pengguna tidak valid atau role tidak dikenali.', 'error');
        return;
    }

    currentUser = user;
    closeLogoutModal();

    authPanel.hidden = true;
    appShell.hidden = false;

    document.getElementById('welcome-user').textContent = `Halo, ${user.nama}`;
    document.getElementById('role-user').textContent = ROLE_CONFIG[user.role]?.label || user.role;

    if (user.role === 'pembeli') {
        buyerApp.hidden = false;
        roleDashboard.hidden = true;
        roleDashboard.innerHTML = '';

        try {
            await loadBuyerScript();
            if (typeof window.initBuyerApp === 'function') {
                await window.initBuyerApp(user);
            } else if (typeof window.buka === 'function') {
                window.buka('dashboard');
            }
        } catch (error) {
            document.getElementById('konten').innerHTML =
                `<p class="err">${escapeHtml(error.message)}</p>`;
        }
    } else {
        buyerApp.hidden = true;
        roleDashboard.hidden = false;
        renderManagementDashboard(user);
    }
}


// ==========================================
// 12. TOMBOL PINDAH LOGIN DAN REGISTER
// ==========================================

showRegisterBtn.addEventListener('click', showRegisterView);
showLoginBtn.addEventListener('click', showLoginView);


// ==========================================
// 13. PROSES LOGIN
// ==========================================

loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const button = this.querySelector('button[type="submit"]');
    button.disabled = true;
    setAuthMessage(`Memeriksa akun ${ROLE_CONFIG[selectedLoginRole].label}...`, 'info');

    try {
        const data = await authRequest('login', 'POST', {
            email: document.getElementById('login-email').value.trim(),
            password: document.getElementById('login-password').value,
            role: selectedLoginRole
        });

        if (!data.user) {
            throw new Error('Data pengguna tidak ditemukan.');
        }

        await renderRole(data.user);
    } catch (error) {
        setAuthMessage(error.message, 'error');
    } finally {
        button.disabled = false;
    }
});


// ==========================================
// 14. PROSES PENDAFTARAN PEMBELI
// ==========================================

registerForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const button = this.querySelector('button[type="submit"]');
    button.disabled = true;
    setAuthMessage('Mendaftarkan akun...', 'info');

    try {
        const data = await authRequest('register', 'POST', {
            nama: document.getElementById('reg-name').value.trim(),
            email: document.getElementById('reg-email').value.trim(),
            password: document.getElementById('reg-password').value
        });

        this.reset();
        updateLoginRoleUI('pembeli');
        showLoginView();
        setAuthMessage(data.message || 'Akun berhasil dibuat. Silakan login.', 'success');
    } catch (error) {
        setAuthMessage(error.message, 'error');
    } finally {
        button.disabled = false;
    }
});


// ==========================================
// 15. PROSES KONFIRMASI LOGOUT DI DASHBOARD
// ==========================================

document.getElementById('profile-button').addEventListener('click', function () {
    if (!currentUser) return;
    if (currentUser.role === 'pembeli') {
        if (typeof window.buka === 'function') {
            window.buka('profil');
        }
    } else if (typeof roleDashboard.__switchTab === 'function') {
        roleDashboard.__switchTab('profil');
    }
});

document.getElementById('logout-button').addEventListener('click', openLogoutModal);
cancelLogoutBtn.addEventListener('click', closeLogoutModal);

logoutModal.addEventListener('click', function (e) {
    if (e.target === logoutModal && !confirmLogoutBtn.disabled) {
        closeLogoutModal();
    }
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !logoutModal.hidden && !confirmLogoutBtn.disabled) {
        closeLogoutModal();
    }
});

confirmLogoutBtn.addEventListener('click', async function () {
    cancelLogoutBtn.disabled = true;
    confirmLogoutBtn.disabled = true;
    confirmLogoutBtn.textContent = 'Keluar...';
    logoutError.hidden = true;
    logoutError.textContent = '';

    try {
        await authRequest('logout', 'POST', {});
        showAuth('Kamu sudah logout.', 'success');
    } catch (error) {
        logoutError.hidden = false;
        logoutError.textContent = 'Logout gagal: ' + error.message;
        cancelLogoutBtn.disabled = false;
        confirmLogoutBtn.disabled = false;
        confirmLogoutBtn.textContent = 'Ya, Keluar';
    }
});


// ==========================================
// 16. MEMERIKSA SESSION SAAT HALAMAN DIBUKA
// ==========================================

updateLoginRoleUI('pembeli');

(async function checkLogin() {
    try {
        const data = await authRequest('me');
        if (data.user) {
            await renderRole(data.user);
        } else {
            showAuth();
        }
    } catch (error) {
        showAuth(
            'Tidak dapat memeriksa sesi. Periksa koneksi database dan API.',
            'error'
        );
        console.error('Pemeriksaan login:', error);
    }
})();
