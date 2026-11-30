-- ============================================================
-- MONE - Tambah kolom role (untuk database yang SUDAH ada, data tidak terhapus)
-- Jalankan sekali di HeidiSQL (File > Load SQL file > F9).
-- Kalau database dibuat baru dari mone.sql terbaru, file ini TIDAK perlu dijalankan.
-- ============================================================

USE mone;

ALTER TABLE users
  ADD COLUMN role ENUM('user','admin') NOT NULL DEFAULT 'user' AFTER password;

-- Menjadikan sebuah akun sebagai admin (jalankan manual setelah akunnya terdaftar):
-- UPDATE users SET role = 'admin' WHERE email = 'emailmu@contoh.com';
