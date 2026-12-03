<?php
/**
 * Health check untuk Docker & CI.
 * 200 + "OK" hanya kalau aplikasi bisa terhubung ke database.
 */
declare(strict_types=1);

require __DIR__ . '/includes/helpers.php';
require __DIR__ . '/includes/db.php';

header('Content-Type: text/plain; charset=utf-8');

try {
    db()->query('SELECT 1');
    http_response_code(200);
    echo 'OK';
} catch (Throwable $e) {
    error_log('[MONE health] ' . $e->getMessage());
    http_response_code(503);
    echo 'DB ERROR';
}

