<?php
/**
 * MONE - Halaman admin (hanya untuk akun dengan role 'admin')
 * Isi: ringkasan, daftar pengguna (nama, email, role, statistik), pencarian, dan hapus pengguna.
 * Menghapus pengguna ikut menghapus catatan, anggaran, dan limit miliknya (ON DELETE CASCADE di database).
 */

declare(strict_types=1);

require 'includes/helpers.php';
require 'includes/auth.php';
require 'includes/db.php';

$user = require_admin(); // bukan admin -> dialihkan ke index.php

/** Format angka menjadi rupiah sederhana. */
function admin_rupiah(float|int|string $nominal): string
{
    return 'Rp ' . number_format((float) $nominal, 0, ',', '.');
}

/** Format tanggal ISO (YYYY-MM-DD) menjadi dd/mm/yyyy. */
function admin_tanggal(?string $tanggal): string
{
    if ($tanggal === null || $tanggal === '') {
        return '—';
    }
    $ts = strtotime($tanggal);
    return $ts === false ? '—' : date('d/m/Y', $ts);
}

// Hapus pengguna (POST). Setelah selesai dialihkan ke halaman ini lagi supaya refresh tidak mengulang aksi.
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $flash = ['err', 'Permintaan tidak dikenali.'];

    if (!csrf_check()) {
        $flash = ['err', 'Halaman sudah kedaluwarsa. Coba sekali lagi ya.'];
    } elseif (($_POST['aksi'] ?? '') === 'hapus') {
        $id = (int) ($_POST['id_user'] ?? 0);
        if ($id === $user['id']) {
            $flash = ['err', 'Akunmu sendiri tidak bisa dihapus dari sini.'];
        } else {
            try {
                // Hanya akun biasa yang bisa dihapus; akun admin tidak ikut terhapus.
                $st = db()->prepare("DELETE FROM users WHERE id_user = ? AND role = 'user'");
                $st->execute([$id]);
                $flash = $st->rowCount() > 0
                    ? ['ok', 'Pengguna sudah dihapus.']
                    : ['err', 'Pengguna tidak ditemukan atau berstatus admin.'];
            } catch (PDOException $e) {
                $flash = ['err', db_error_message($e)];
            }
        }
    }

    $_SESSION['admin_flash'] = $flash;
    redirect('admin.php');
}

$flash = $_SESSION['admin_flash'] ?? null;
unset($_SESSION['admin_flash']);

$q     = trim((string) ($_GET['q'] ?? ''));
$q     = mb_substr($q, 0, 50);
$users = [];
$stats = ['total_user' => 0, 'total_admin' => 0, 'total_transaksi' => 0];
$error = '';

try {
    $stats = db()->query(
        "SELECT
            (SELECT COUNT(*) FROM users) AS total_user,
            (SELECT COUNT(*) FROM users WHERE role = 'admin') AS total_admin,
            (SELECT COUNT(*) FROM transactions) AS total_transaksi"
    )->fetch() ?: $stats;

    $sql = "SELECT u.id_user, u.nama, u.email, u.role,
                   COUNT(t.id_transaction) AS total_transaksi,
                   COALESCE(SUM(CASE WHEN c.jenis = 'masuk'  THEN t.nominal END), 0) AS total_masuk,
                   COALESCE(SUM(CASE WHEN c.jenis = 'keluar' THEN t.nominal END), 0) AS total_keluar,
                   MAX(t.tanggal) AS terakhir
            FROM users u
            LEFT JOIN transactions t ON t.id_user = u.id_user
            LEFT JOIN categories c   ON c.id_category = t.id_category";

    $params = [];
    if ($q !== '') {
        $sql .= ' WHERE u.nama LIKE ? OR u.email LIKE ?';
        $like = '%' . $q . '%';
        $params = [$like, $like];
    }

    $sql .= ' GROUP BY u.id_user, u.nama, u.email, u.role
              ORDER BY u.id_user DESC';

    $st = db()->prepare($sql);
    $st->execute($params);
    $users = $st->fetchAll();
} catch (PDOException $e) {
    $error = db_error_message($e);
}

$app         = config('app');
$extraStyles = ['assets/css/pages/admin.css'];
?>
<!DOCTYPE html>
<html lang="<?= e($app['lang']) ?>">
<?php require 'includes/head.php'; ?>
<body class="admin-body">
  <main class="admin">
    <header class="admin-top">
      <div class="admin-brand">
        <img src="<?= asset('assets/icons/icon-192.png') ?>" width="32" height="32" alt="">
        <span><?= e($app['name']) ?></span>
        <em>Admin</em>
      </div>
      <nav class="admin-nav" aria-label="Menu admin">
        <a href="index.php">Beranda</a>
        <a href="logout.php">Keluar</a>
      </nav>
    </header>

    <h1>Daftar pengguna</h1>

<?php if ($flash): ?>
    <div class="<?= $flash[0] === 'ok' ? 'admin-ok' : 'admin-err' ?>" role="<?= $flash[0] === 'ok' ? 'status' : 'alert' ?>"><?= e($flash[1]) ?></div>
<?php endif; ?>
<?php if ($error !== ''): ?>
    <div class="admin-err" role="alert"><?= e($error) ?></div>
<?php endif; ?>

    <section class="admin-cards" aria-label="Ringkasan">
      <div class="admin-card">
        <b><?= (int) $stats['total_user'] ?></b>
        <span>Pengguna</span>
      </div>
      <div class="admin-card">
        <b><?= (int) $stats['total_admin'] ?></b>
        <span>Admin</span>
      </div>
      <div class="admin-card">
        <b><?= (int) $stats['total_transaksi'] ?></b>
        <span>Transaksi</span>
      </div>
    </section>

    <form class="admin-search" method="get" action="admin.php" role="search">
      <input type="search" name="q" value="<?= e($q) ?>" placeholder="Cari nama atau email..." aria-label="Cari pengguna" maxlength="50">
      <button type="submit">Cari</button>
<?php if ($q !== ''): ?>
      <a href="admin.php">Reset</a>
<?php endif; ?>
    </form>

<?php if ($q !== '' && $error === ''): ?>
    <p class="admin-hint"><?= count($users) ?> hasil untuk &ldquo;<?= e($q) ?>&rdquo;.</p>
<?php endif; ?>

    <ul class="admin-list">
<?php foreach ($users as $u): ?>
<?php $isSelf = (int) $u['id_user'] === $user['id']; $isAdm = $u['role'] === 'admin'; ?>
      <li class="admin-row">
        <span class="admin-av" aria-hidden="true"><?= e(mb_strtoupper(mb_substr((string) $u['nama'], 0, 1))) ?></span>
        <div class="admin-info">
          <b><?= e((string) $u['nama']) ?><?php if ($isAdm): ?> <i class="admin-badge">Admin</i><?php endif; ?><?php if ($isSelf): ?><i class="admin-badge admin-badge-self">Kamu</i><?php endif; ?></b>
          <small><?= e((string) $u['email']) ?></small>
          <div class="admin-meta">
            <span><b><?= (int) $u['total_transaksi'] ?></b> transaksi</span>
            <span class="admin-in">Masuk <?= e(admin_rupiah($u['total_masuk'])) ?></span>
            <span class="admin-out">Keluar <?= e(admin_rupiah($u['total_keluar'])) ?></span>
            <span>Terakhir <?= e(admin_tanggal($u['terakhir'] ?? null)) ?></span>
          </div>
        </div>
<?php if (!$isAdm && !$isSelf): ?>
        <form method="post" action="admin.php" class="admin-del-form" data-nama="<?= e((string) $u['nama']) ?>">
          <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
          <input type="hidden" name="aksi" value="hapus">
          <input type="hidden" name="id_user" value="<?= (int) $u['id_user'] ?>">
          <button class="admin-del" type="submit" aria-label="Hapus <?= e((string) $u['nama']) ?>">Hapus</button>
        </form>
<?php endif; ?>
      </li>
<?php endforeach; ?>
<?php if (!$users && $error === ''): ?>
      <li class="admin-empty"><?= $q === '' ? 'Belum ada pengguna.' : 'Tidak ada pengguna yang cocok dengan pencarian.' ?></li>
<?php endif; ?>
    </ul>
  </main>

  <script>
    // Konfirmasi sebelum menghapus (aksi ini tidak bisa dibatalkan)
    document.querySelectorAll('.admin-del-form').forEach(function (f) {
      f.addEventListener('submit', function (ev) {
        if (!confirm('Hapus akun "' + f.dataset.nama + '" beserta semua catatannya? Ini tidak bisa dibatalkan.')) ev.preventDefault();
      });
    });
  </script>
</body>
</html>
