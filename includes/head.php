<?php /** @var array $app  @var array|null $extraStyles CSS tambahan khusus halaman ini */ ?>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="<?= e($app['theme_color']) ?>">
  <meta name="color-scheme" content="light dark">
  <title><?= e($app['name']) ?> - <?= e($app['tagline']) ?></title>

  <!-- PWA -->
  <link rel="manifest" href="manifest.php">
  <link rel="icon" href="<?= asset('assets/icons/icon-192.png') ?>">
  <link rel="apple-touch-icon" href="<?= asset('assets/icons/apple-touch-icon.png') ?>">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="<?= e($app['name']) ?>">

  <!-- CSS (daftar & urutan diatur di config/app.php) -->
<?php foreach ($app['styles'] as $css): ?>
  <link rel="stylesheet" href="<?= asset($css) ?>">
<?php endforeach; ?>
<?php foreach (($extraStyles ?? []) as $css): ?>
  <link rel="stylesheet" href="<?= asset($css) ?>">
<?php endforeach; ?>
</head>
