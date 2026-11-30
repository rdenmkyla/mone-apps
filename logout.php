<?php
/**
 * MONE - Keluar (hapus sesi login, lalu kembali ke halaman masuk)
 */

declare(strict_types=1);

require 'includes/helpers.php';
require 'includes/auth.php';

logout_user();
redirect('login.php');
