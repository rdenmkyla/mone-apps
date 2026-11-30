<?phpp
/**
 * MONE - Manage Our Needs Easily
 * Halaman utama (wajib login). Dashboard dirender oleh JavaScript (assets/js); data disimpan di database MySQL lewat api.php.
 */

declare(strict_types=1);

require 'includes/helpers.php';
require 'includes/auth.php';

$user = require_login(); // belum login -> dialihkan ke login.php
$app  = config('app');
?>
<!DOCTYPE html>
<html lang="<?= e($app['lang']) ?>">
<?php require 'includes/head.php'; ?>
<body>

<?php partial('splash', ['app' => $app]); ?>

  <div class="app-shell">
<?php partial('sidebar', ['app' => $app, 'user' => $user]); ?>

    <!-- Isi halaman (dirender oleh assets/js/pages) -->
    <main class="content">
      <div id="app" class="swap"></div>
    </main>
  </div>

<?php partial('overlays'); ?>
<?php require 'includes/footer.php'; ?>
</body>
</html>
