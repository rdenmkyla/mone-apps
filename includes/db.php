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

/** Pesan ramah kalau database bermasalah (detail teknis hanya masuk log server). */
function db_error_message(Throwable $e): string
{
    error_log('[MONE] ' . $e->getMessage());
    return 'Tidak bisa terhubung ke database. Pastikan MySQL sudah menyala, '
         . 'database "mone" sudah dibuat (import database/mone.sql), dan pengaturan koneksi '
         . '(config/database.php atau variabel DB_* di Docker) sudah benar.';
}
