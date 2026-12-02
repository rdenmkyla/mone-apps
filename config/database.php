<?php
/**
 * MONE - Pengaturan koneksi database (MySQL / MariaDB)
 *
 * Docker  : dibaca dari environment DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
 *           (diatur di docker-compose.yml).
 * Laragon : tanpa environment, otomatis memakai localhost / root / tanpa password.
 */

$env = static function (string $key, string $default): string {
    $value = getenv($key);
    if ($value === false || $value === '') {
        $value = $_ENV[$key] ?? $_SERVER[$key] ?? '';
    }
    return $value === '' ? $default : (string) $value;
};

return [
    'host'    => $env('DB_HOST', 'localhost'),
    'port'    => (int) $env('DB_PORT', '3306'),
    'name'    => $env('DB_NAME', 'mone'),
    'user'    => $env('DB_USER', 'root'),
    'pass'    => $env('DB_PASSWORD', ''),
    'charset' => 'utf8mb4',
];
