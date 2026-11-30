<?php
/**
 * MONE - API untuk JavaScript (mengembalikan JSON)
 *   GET  api.php?action=state  -> semua data pengguna yang sedang login
 *   POST api.php?action=sync   -> simpan semua data (body JSON: tx, limit, budgets)
 * Logika baca/simpan ada di includes/state.php
 */

declare(strict_types=1);

require 'includes/helpers.php';
require 'includes/auth.php';
require 'includes/db.php';
require 'includes/state.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $code, array $data): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$user = current_user();
session_write_close(); // lepas kunci sesi supaya permintaan lain tidak menunggu

if ($user === null) {
    respond(401, ['error' => 'Sesi login habis. Silakan masuk lagi.']);
}

$action = (string) ($_GET['action'] ?? '');
$method = (string) ($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    if ($action === 'state' && $method === 'GET') {
        respond(200, state_load(db(), $user['id']));
    }

    if ($action === 'sync' && $method === 'POST') {
        // Header khusus ini hanya bisa dikirim oleh JavaScript dari situs yang sama (perlindungan CSRF)
        if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'fetch') {
            respond(403, ['error' => 'Permintaan ditolak.']);
        }
        $body = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($body)) {
            respond(400, ['error' => 'Data yang dikirim tidak terbaca.']);
        }
        respond(200, state_save(db(), $user['id'], $body));
    }

    respond(404, ['error' => 'Aksi tidak dikenal.']);
} catch (InvalidArgumentException $e) {
    respond(422, ['error' => $e->getMessage()]);
} catch (Throwable $e) {
    error_log('[MONE api] ' . $e->getMessage());
    respond(500, ['error' => 'Server bermasalah atau database tidak terhubung.']);
}
