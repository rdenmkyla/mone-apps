<?php
/**
 * MONE - Contoh pengaturan email (SMTP)
 *
 * Salin file ini menjadi config/mail.php, lalu isi username & password.
 * Untuk Gmail: aktifkan verifikasi 2 langkah, lalu buat "Sandi aplikasi"
 * di https://myaccount.google.com/apppasswords (16 karakter).
 *
 * config/mail.php TIDAK ikut Git karena berisi rahasia.
 */

return [
    'host'            => 'smtp.gmail.com',
    'port'            => 587,
    'username'        => 'emailkamu@gmail.com',
    'password'        => 'sandi-aplikasi-16-digit',
    'from_email'      => 'emailkamu@gmail.com',
    'from_name'       => 'MONE',
    'tampilkan_error' => false,
];
