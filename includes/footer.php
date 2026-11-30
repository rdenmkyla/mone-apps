<?php /** @var array $app  @var array $user */ ?>
  <!-- Data PHP untuk JavaScript: kategori, ikon, dan warna (config/categories.php) -->
  <script>
    window.MONE_CONFIG = <?= json_encode(
        ['categories' => config('categories'), 'user' => ['nama' => $user['nama']]],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP
    ) ?>;
  </script>

  <!-- JavaScript (daftar & urutan diatur di config/app.php) -->
<?php foreach ($app['scripts'] as $js): ?>
  <script src="<?= asset($js) ?>"></script>
<?php endforeach; ?>
