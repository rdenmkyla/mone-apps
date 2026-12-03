<?php /** @var array $app  @var array $user */ ?>
    <!-- Desktop: sidebar kiri | HP/tablet: bar atas (logo + tema) dan menu bawah (Beranda, +, Riwayat) -->
    <aside class="sidebar">
      <div class="brand"><span id="mm"></span><span class="bw"><?= e($app['name']) ?></span></div>

      <nav class="side-nav" aria-label="Menu utama">
        <button class="t on" data-v="home">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>
          </svg>
          <span class="nl">Beranda</span>
        </button>

        <button class="t" data-v="hist">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
          </svg>
          <span class="nl">Riwayat</span>
        </button>

        <button class="add" id="addb" aria-label="Catat transaksi">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          <span class="add-label">Catat transaksi</span>
        </button>
      </nav>

      <div class="side-foot">
        <div class="side-row">
          <button class="pill" id="th" aria-label="Ganti tema"></button>
          <small>Ganti tema</small>
        </div>
          <div class="side-row">
          <button class="pill" id="tut" aria-label="Lihat tutorial" title="Lihat tutorial">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>
            </svg>
          </button>
          <small>Tutorial</small>
          </div>
<?php if (($user['role'] ?? 'user') === 'admin'): ?>
        <div class="side-row">
          <a class="pill" href="admin.php" aria-label="Kelola pengguna" title="Kelola pengguna">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </a>
          <small>Pengguna</small>
        </div>
<?php endif; ?>
        <div class="side-row">
          <a class="pill" href="logout.php" aria-label="Keluar" title="Keluar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>
            </svg>
          </a>
          <small class="side-user"><b><?= e($user['nama']) ?></b>Keluar</small>
        </div>
      </div>
    </aside>
