<?php
/**
 * Isi halaman masuk / daftar / verifikasi kode (dipakai login.php, register.php, verify.php)
 * @var array  $app
 * @var string $mode    'login' | 'register' | 'verify'
 * @var string $error   pesan kesalahan (kosong kalau tidak ada)
 * @var string $info    pesan berhasil (opsional)
 * @var array  $old     isian sebelumnya: email (+ nama)
 * @var array  $verify  khusus mode verify: email (disamarkan), wait (detik), menit
 */
$isRegister = $mode === 'register';
$isVerify   = $mode === 'verify';
$info       = $info ?? '';
$verify     = $verify ?? [];
?>
  <main class="auth">
    <div class="auth-card">
      <div class="auth-brand"><span id="mm"></span><span class="bw"><?= e($app['name']) ?></span></div>

<?php if ($isVerify): ?>
      <h1>Cek emailmu</h1>
      <p class="auth-sub">Kami mengirim kode 6 angka ke <b><?= e($verify['email']) ?></b>. Kode berlaku <?= (int) $verify['menit'] ?> menit.</p>
<?php elseif ($isRegister): ?>
      <h1>Buat akun</h1>
      <p class="auth-sub">Daftar dulu supaya catatanmu tersimpan rapi.</p>
<?php else: ?>
      <h1>Selamat datang</h1>
      <p class="auth-sub">Masuk untuk lanjut mencatat uang masuk dan keluar.</p>
<?php endif; ?>

<?php if ($error !== ''): ?>
      <div class="auth-err" role="alert"><?= e($error) ?></div>
<?php endif; ?>
<?php if ($info !== ''): ?>
      <div class="auth-ok" role="status"><?= e($info) ?></div>
<?php endif; ?>

<?php if ($isVerify): ?>
      <form method="post" action="verify.php">
        <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
        <label class="fl" for="kode">Kode verifikasi</label>
        <input class="tf otp-input" id="kode" name="kode" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autofocus autocomplete="one-time-code" placeholder="000000">
        <button class="save auth-submit" type="submit">Verifikasi</button>
      </form>

      <form method="post" action="verify.php" class="auth-resend">
        <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
        <input type="hidden" name="aksi" value="kirim_ulang">
        <button class="auth-link" id="resend" type="submit" data-wait="<?= (int) $verify['wait'] ?>"<?= (int) $verify['wait'] > 0 ? ' disabled' : '' ?>>Kirim ulang kode</button>
      </form>

      <p class="auth-alt">Salah email? <a href="register.php?batal=1">Ganti email</a></p>
<?php else: ?>
      <form method="post" action="<?= $isRegister ? 'register.php' : 'login.php' ?>">
        <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">

<?php if ($isRegister): ?>
        <label class="fl" for="nama">Nama</label>
        <input class="tf" id="nama" name="nama" maxlength="100" required autocomplete="name" value="<?= e($old['nama'] ?? '') ?>">
<?php endif; ?>

        <label class="fl" for="email">Email</label>
        <input class="tf" id="email" name="email" type="email" maxlength="100" required autocomplete="email" value="<?= e($old['email'] ?? '') ?>">

        <label class="fl" for="password">Kata sandi</label>
        <input class="tf" id="password" name="password" type="password" required minlength="6" maxlength="72" autocomplete="<?= $isRegister ? 'new-password' : 'current-password' ?>">

<?php if ($isRegister): ?>
        <label class="fl" for="confirm">Ulangi kata sandi</label>
        <input class="tf" id="confirm" name="confirm" type="password" required minlength="6" maxlength="72" autocomplete="new-password">
<?php endif; ?>

        <button class="save auth-submit" type="submit"><?= $isRegister ? 'Kirim kode ke email' : 'Masuk' ?></button>
      </form>

      <p class="auth-alt">
<?php if ($isRegister): ?>
        Sudah punya akun? <a href="login.php">Masuk</a>
<?php else: ?>
        Belum punya akun? <a href="register.php">Daftar</a>
<?php endif; ?>
      </p>
<?php endif; ?>
    </div>
  </main>

  <script src="<?= asset('assets/js/core/mascot.js') ?>"></script>
  <script>
    document.getElementById('mm').innerHTML = mascot(false, 'mini', '0 4 100 100');
    // pakai tema pilihan pengguna (disimpan di browser oleh aplikasi)
    try {
      var p = JSON.parse(localStorage.getItem('mone.prefs') || '{}');
      if (p.theme === 'dark' || p.theme === 'light') document.documentElement.setAttribute('data-theme', p.theme);
    } catch (e) {}
<?php if ($isVerify): ?>
    // hitung mundur tombol "Kirim ulang kode"
    (function () {
      var b = document.getElementById('resend');
      if (!b) return;
      var s = parseInt(b.getAttribute('data-wait'), 10) || 0;
      if (s <= 0) return;
      b.textContent = 'Kirim ulang kode (' + s + ' dtk)';
      var t = setInterval(function () {
        s--;
        if (s <= 0) { clearInterval(t); b.disabled = false; b.textContent = 'Kirim ulang kode'; }
        else b.textContent = 'Kirim ulang kode (' + s + ' dtk)';
      }, 1000);
    })();
<?php endif; ?>
  </script>
