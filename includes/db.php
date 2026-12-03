<?php
/**
 * MONE - Koneksi database (PDO)
 * Pakai: $pdo = db();   (koneksi dibuat sekali, lalu dipakai ulang)
 */

declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $c   = config('database');
    $dsn = 'mysql:host=' . $c['host'] . ';port=' . $c['port'] . ';dbname=' . $c['name'] . ';charset=' . $c['charset'];

    $pdo = new PDO($dsn, $c['user'], $c['pass'], [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    return $pdo;
}

/**
 * Pesan ramah kalau database bermasalah.
 * Bedakan "gagal konek" (MySQL mati / password salah / DB belum ada) dengan
 * "query gagal" (tabel atau kolom tidak ada), supaya tidak menyesatkan.
 * Detail teknis tetap masuk log server.
 */
function db_error_message(Throwable $e): string
{
    error_log('[MONE] ' . $e->getMessage());

    $state  = '';
    $driver = 0;
    if ($e instanceof PDOException) {
        $state  = (string) $e->getCode();
        $driver = (int) ($e->errorInfo[1] ?? 0);
    }

    // 08xxx = koneksi putus/tertolak. Kode driver: 2002/2003/2005/2006/2013 = tidak bisa konek,
    // 1044/1045 = akses ditolak, 1049 = database belum dibuat.
    $connectionProblem = str_starts_with($state, '08')
        || in_array($driver, [2002, 2003, 2005, 2006, 2013, 1044, 1045, 1049], true);

    if ($connectionProblem) {
        return 'Tidak bisa terhubung ke database. Pastikan MySQL sudah menyala, '
             . 'database "mone" sudah dibuat (import database/mone.sql), dan pengaturan koneksi '
             . '(config/database.php atau variabel DB_* di Docker) sudah benar.';
    }

    return 'Terjadi kesalahan saat mengolah data (koneksi database sendiri tidak bermasalah). '
         . 'Coba lagi sebentar; kalau tetap muncul, hubungi admin.';
}
