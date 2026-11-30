<?php
/**
 * MONE - Pengaturan koneksi database (MySQL / MariaDB)
 * Bawaan Laragon: user "root" dengan password kosong.
 * Database "mone" dibuat dengan mengimpor database/mone.sql (lewat HeidiSQL).
 */

return [
    'host'    => 'db',
    'port'    => 3306,
    'name'    => 'mone',
    'user'    => 'root',
    'pass'    => 'password',
    'charset' => 'utf8mb4',
];
