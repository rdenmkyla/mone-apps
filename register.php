<?php
/**
 * MONE - Halaman daftar akun baru
 * Akun belum dibuat di sini: setelah data valid, kode OTP dikirim ke email, lalu verify.php yang membuat akunnya.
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

// "Ganti email" di halaman verifikasi: batalkan pendaftaran yang sedang menunggu
if (($_GET['batal'] ?? '') === '1') {
    otp_cancel();
    redirect('register.php');
}

$error = '';
$old   = ['nama' => '', 'email' => ''];

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $old['nama']  = trim((string) ($_POST['nama'] ?? ''));
    $old['email'] = strtolower(trim((string) ($_POST['email'] ?? '')));
    $password     = (string) ($_POST['password'] ?? '');
    $confirm      = (string) ($_POST['confirm'] ?? '');

    if (!csrf_check()) {
        $error = 'Halaman sudah kedaluwarsa. Coba kirim sekali lagi ya.';
    } elseif ($old['nama'] === '' || mb_strlen($old['nama']) > 100) {
        $error = 'Nama wajib diisi (maksimal 100 huruf).';
    } elseif (!filter_var($old['email'], FILTER_VALIDATE_EMAIL) || strlen($old['email']) > 100) {
        $error = 'Format email belum benar.';
    } elseif (strlen($password) < 6 || strlen($password) > 72) {
        $error = 'Kata sandi 6 sampai 72 karakter.';
    } elseif ($password !== $confirm) {
        $error = 'Konfirmasi kata sandi tidak sama.';
    } else {
        try {
            $pdo = db();
            $st  = $pdo->prepare('SELECT 1 FROM users WHERE email = ?');
            $st->execute([$old['email']]);
            if ($st->fetch()) {
                $error = 'Email ini sudah terdaftar. Silakan masuk.';
            } else {
                // kirim kode OTP; akun dibuat nanti di verify.php setelah kodenya benar
                $error = otp_start($old['nama'], $old['email'], password_hash($password, PASSWORD_DEFAULT));
                if ($error === null) {
                    redirect('verify.php');
                }
            }
        } catch (PDOException $e) {
            $error = db_error_message($e);
        }
    }
}

$app         = config('app');
$extraStyles = ['assets/css/pages/auth.css'];
?>
<!DOCTYPE html>
<html lang="<?= e($app['lang']) ?>">
<?php require 'includes/head.php'; ?>
<body class="auth-body">
<?php partial('auth', ['app' => $app, 'mode' => 'register', 'error' => $error, 'old' => $old]); ?>
</body>
</html>
