<?php
/**
 * MONE - Halaman masuk (login)
 */

declare(strict_types=1);

require 'includes/helpers.php';
require 'includes/auth.php';
require 'includes/db.php';

if (current_user() !== null) {
    redirect('index.php');
}

$error = '';
$email = '';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $email    = strtolower(trim((string) ($_POST['email'] ?? '')));
    $password = (string) ($_POST['password'] ?? '');

    if (!csrf_check()) {
        $error = 'Halaman sudah kedaluwarsa. Coba kirim sekali lagi ya.';
    } elseif ($email === '' || $password === '') {
        $error = 'Isi email dan kata sandinya dulu ya.';
    } else {
        try {
            $st = db()->prepare('SELECT id_user, nama, password, role FROM users WHERE email = ?');
            $st->execute([$email]);
            $row = $st->fetch();
            if ($row && password_verify($password, (string) $row['password'])) {
                login_user($row);
                redirect('index.php');
            }
            $error = 'Email atau kata sandi salah.';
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
<?php partial('auth', ['app' => $app, 'mode' => 'login', 'error' => $error, 'old' => ['email' => $email]]); ?>
</body>
</html>
