<?php
/**
 * MONE - Manifest PWA (nama & ikon aplikasi saat di-install)
 */

declare(strict_types=1);

require 'includes/helpers.php';

$app = config('app');

header('Content-Type: application/manifest+json; charset=utf-8');

echo json_encode([
    'name'             => $app['name'],
    'short_name'       => $app['name'],
    'description'      => $app['description'],
    'lang'             => $app['lang'],
    'start_url'        => './',
    'scope'            => './',
    'display'          => 'standalone',
    'background_color' => $app['background'],
    'theme_color'      => $app['theme_color'],
    'icons'            => [
        ['src' => 'assets/icons/icon-192.png',     'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any'],
        ['src' => 'assets/icons/icon-512.png',     'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any'],
        ['src' => 'assets/icons/maskable-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable'],
    ],
], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
