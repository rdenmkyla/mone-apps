<?php
/**
 * MONE - Login, sesi, dan token CSRF
 * Data pengguna yang sedang login disimpan di $_SESSION['user'] = ['id' => ..., 'nama' => ...]
 */

declare(strict_types=1);

function session_start_safe(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('mone_session');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure'   => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    ]);
    session_start();
}

/** Pengguna yang sedang login, atau null. */
function current_user(): ?array
{
    session_start_safe();
    if (empty($_SESSION['user']['id'])) {
        return null;
    }
    return $_SESSION['user'];
}

/** Tandai pengguna sudah login. $row berisi kolom id_user, nama, dan role dari tabel users. */
function login_user(array $row): void
{
    session_start_safe();
    session_regenerate_id(true);
    $_SESSION['user'] = [
        'id'   => (int) $row['id_user'],
        'nama' => (string) $row['nama'],
        'role' => (string) ($row['role'] ?? 'user'),
    ];
}

function logout_user(): void
{
    session_start_safe();
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], (bool) $p['secure'], (bool) $p['httponly']);
    }
    session_destroy();
}

function redirect(string $to): void
{
    header('Location: ' . $to);
    exit;
}

/** Halaman yang wajib login: kalau belum login, dialihkan ke login.php. */
function require_login(): array
{
    $user = current_user();
    if ($user === null) {
        redirect('login.php');
    }
    return $user;
}

/** Halaman admin: wajib login dan harus punya role 'admin'. */
function require_admin(): array
{
    $user = require_login();
    if (($user['role'] ?? 'user') !== 'admin') {
        redirect('index.php');
    }
    return $user;
}

function csrf_token(): string
{
    session_start_safe();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return $_SESSION['csrf'];
}

function csrf_check(): bool
{
    session_start_safe();
    $sent = (string) ($_POST['csrf'] ?? '');
    return isset($_SESSION['csrf']) && hash_equals((string) $_SESSION['csrf'], $sent);
}
