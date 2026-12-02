<?php
/**
 * MONE - Verifikasi email dengan kode OTP (langkah kedua daftar akun)
 * Kode benar -> akun dibuat di tabel users -> pengguna langsung login.
 */

declare(strict_types=1);

require 'includes/helpers.php';
require 'includes/auth.php';
require 'includes/db.php';
require 'includes/mail.php';
require 'includes/otp.php';

if (current_user() !== null) {
    redirect('index.php');
}

$pending = otp_pending();
if ($pending === null) {
    redirect('register.php'); // belum ada pendaftaran yang menunggu kode
}

$error = '';
$info  = '';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!csrf_check()) {
        $error = 'Halaman sudah kedaluwarsa. Coba kirim sekali lagi ya.';
    } elseif (($_POST['aksi'] ?? '') === 'kirim_ulang') {
        $error = (string) otp_resend();
        if ($error === '') {
            $info = 'Kode baru sudah dikirim ke emailmu.';
        }
        $pending = otp_pending() ?? $pending;
    } else {
        $code   = preg_replace('/\D/', '', (string) ($_POST['kode'] ?? ''));
        $result = otp_verify((string) $code);

        if ($result === 'ok') {
            try {
                $pdo = db();
                $st  = $pdo->prepare('SELECT 1 FROM users WHERE email = ?');
                $st->execute([$pending['email']]);
                if ($st->fetch()) {
                    otp_cancel();
                    $error = 'Email ini sudah terdaftar. Silakan masuk.';
                } else {
                    $pdo->prepare('INSERT INTO users (nama, email, password) VALUES (?, ?, ?)')
                        ->execute([$pending['nama'], $pending['email'], $pending['password_hash']]);
                    $newId = (int) $pdo->lastInsertId();
                    otp_cancel();
                    login_user(['id_user' => $newId, 'nama' => $pending['nama']]);
                    redirect('index.php');
                }
            } catch (PDOException $e) {
                $error = $e->getCode() === '23000'
                    ? 'Email ini sudah terdaftar. Silakan masuk.'
                    : db_error_message($e);
            }
        } elseif ($result === 'wrong') {
            $left  = OTP_MAX_ATTEMPTS - (int) (otp_pending()['attempts'] ?? 0);
            $error = 'Kode salah. Sisa percobaan: ' . $left . '.';
        } elseif ($result === 'format') {
            $error = 'Kodenya 6 angka ya.';
        } elseif ($result === 'expired') {
            $error = 'Kode sudah kedaluwarsa. Minta kode baru di bawah.';
        } elseif ($result === 'locked') {
            $error = 'Terlalu banyak salah. Minta kode baru di bawah.';
        } else {
            redirect('register.php');
        }
    }
}

// Mode development: tampilkan kode OTP di layar supaya bisa daftar tanpa email.
if (otp_dev_mode() && !empty($_SESSION['dev_otp'])) {
    $info = 'Mode development: kode OTP kamu ' . (string) $_SESSION['dev_otp'];
}

$app         = config('app');
$extraStyles = ['assets/css/pages/auth.css'];
$verify      = [
    'email' => otp_mask_email((string) $pending['email']),
    'wait'  => otp_wait_left($pending),
    'menit' => (int) (OTP_TTL / 60),
];
?>
<!DOCTYPE html>
<html lang="<?= e($app['lang']) ?>">
<?php require 'includes/head.php'; ?>
<body class="auth-body">
<?php partial('auth', ['app' => $app, 'mode' => 'verify', 'error' => $error, 'info' => $info, 'old' => [], 'verify' => $verify]); ?>
</body>
</html>
