<?php
/**
 * MONE - Fungsi bantu PHP
 * Path ditulis relatif dari folder utama (tempat index.php & manifest.php), jadi tidak perlu __DIR__ / dirname.
 */

declare(strict_types=1);

/** Ambil file pengaturan di folder config/ (hasilnya disimpan supaya tidak dibaca ulang). */
function config(string $name): array
{
    static $cache = [];
    return $cache[$name] ??= require 'config/' . $name . '.php';
}

/** Escape teks untuk HTML. */
function e(string $text): string
{
    return htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
}

/** URL file + ?v=waktu-ubah-file, supaya browser memuat ulang saat file berubah. */
function asset(string $file): string
{
    $time = @filemtime($file);
    return e($file) . '?v=' . ($time ?: 0);
}

/** Tampilkan potongan halaman dari includes/partials/<nama>.php */
function partial(string $name, array $vars = []): void
{
    extract($vars, EXTR_SKIP);
    require 'includes/partials/' . $name . '.php';
}
