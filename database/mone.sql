-- ============================================================
-- MONE - Skrip database (MySQL 8 / MariaDB 10.2+)
-- 5 tabel: users, categories, transactions, budgets, spending_limits
-- Cara pakai: import file ini lewat phpMyAdmin, atau jalankan:
--   mysql -u root -p < mone.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS mone
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mone;

-- Hapus tabel lama (urutan: anak dulu, baru induk)
DROP TABLE IF EXISTS spending_limits;
DROP TABLE IF EXISTS budgets;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

-- ------------------------------------------------------------
-- 1. users : pengguna aplikasi
-- ------------------------------------------------------------
CREATE TABLE users (
  id_user  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama     VARCHAR(100) NOT NULL,
  email    VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL COMMENT 'simpan hasil password_hash(), bukan teks asli',
  role     ENUM('user','admin') NOT NULL DEFAULT 'user',
  PRIMARY KEY (id_user),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2. categories : kategori uang masuk / uang keluar (dipakai semua pengguna)
-- ------------------------------------------------------------
CREATE TABLE categories (
  id_category   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_kategori VARCHAR(50)  NOT NULL,
  jenis         ENUM('masuk','keluar') NOT NULL,
  PRIMARY KEY (id_category),
  UNIQUE KEY uq_categories_nama_jenis (nama_kategori, jenis)  -- "Lainnya" boleh ada di masuk & keluar
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. transactions : catatan uang masuk / keluar
--    (jenis masuk/keluar diambil dari categories.jenis)
-- ------------------------------------------------------------
CREATE TABLE transactions (
  id_transaction INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  id_user        INT UNSIGNED    NOT NULL,
  id_category    INT UNSIGNED    NOT NULL,
  nominal        BIGINT UNSIGNED NOT NULL,
  nama_transaksi VARCHAR(60)     NULL COMMENT 'boleh kosong',
  tanggal        DATE            NOT NULL,
  PRIMARY KEY (id_transaction),
  KEY idx_transactions_user_tanggal (id_user, tanggal),
  CONSTRAINT fk_transactions_user
    FOREIGN KEY (id_user) REFERENCES users (id_user)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_transactions_category
    FOREIGN KEY (id_category) REFERENCES categories (id_category)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_transactions_nominal CHECK (nominal > 0)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4. budgets : anggaran per kategori (kategori keluar), satu per pengguna per kategori
-- ------------------------------------------------------------
CREATE TABLE budgets (
  id_user       INT UNSIGNED    NOT NULL,
  id_category   INT UNSIGNED    NOT NULL,
  batas_nominal BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (id_user, id_category),
  CONSTRAINT fk_budgets_user
    FOREIGN KEY (id_user) REFERENCES users (id_user)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_budgets_category
    FOREIGN KEY (id_category) REFERENCES categories (id_category)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_budgets_batas CHECK (batas_nominal > 0)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 5. spending_limits : limit pengeluaran periode (satu limit aktif per pengguna)
-- ------------------------------------------------------------
CREATE TABLE spending_limits (
  id_user         INT UNSIGNED    NOT NULL,
  nominal_limit   BIGINT UNSIGNED NOT NULL,
  tanggal_mulai   DATE            NOT NULL,
  tanggal_selesai DATE            NOT NULL,
  PRIMARY KEY (id_user),
  CONSTRAINT fk_limits_user
    FOREIGN KEY (id_user) REFERENCES users (id_user)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_limits_nominal CHECK (nominal_limit > 0),
  CONSTRAINT chk_limits_tanggal CHECK (tanggal_selesai >= tanggal_mulai)
) ENGINE=InnoDB;

-- ============================================================
-- DATA AWAL: kategori bawaan (sama dengan config/categories.php)
-- ============================================================
INSERT INTO categories (nama_kategori, jenis) VALUES
  -- uang keluar
  ('Makan',      'keluar'),
  ('Jajan',      'keluar'),
  ('Transport',  'keluar'),
  ('Belanja',    'keluar'),
  ('Tagihan',    'keluar'),
  ('Hiburan',    'keluar'),
  ('Kesehatan',  'keluar'),
  ('Pendidikan', 'keluar'),
  ('Rumah',      'keluar'),
  ('Lainnya',    'keluar'),
  -- uang masuk
  ('Gaji',       'masuk'),
  ('Freelance',  'masuk'),
  ('Usaha',      'masuk'),
  ('Bonus',      'masuk'),
  ('Investasi',  'masuk'),
  ('Penjualan',  'masuk'),
  ('Hadiah',     'masuk'),
  ('Uangsaku',   'masuk'),
  ('Cashback',   'masuk'),
  ('Lainnya',    'masuk');

-- ============================================================
-- CONTOH QUERY (untuk dashboard MONE) - ganti 1 dengan id_user
-- ============================================================

-- Total masuk & keluar pada periode limit aktif
-- SELECT
--   COALESCE(SUM(CASE WHEN c.jenis = 'masuk'  THEN t.nominal END), 0) AS total_masuk,
--   COALESCE(SUM(CASE WHEN c.jenis = 'keluar' THEN t.nominal END), 0) AS total_keluar
-- FROM transactions t
-- JOIN categories c      ON c.id_category = t.id_category
-- JOIN spending_limits l ON l.id_user = t.id_user
-- WHERE t.id_user = 1
--   AND t.tanggal BETWEEN l.tanggal_mulai AND l.tanggal_selesai;

-- Sisa limit = nominal_limit - total keluar pada periode
-- SELECT l.nominal_limit - COALESCE(SUM(t.nominal), 0) AS sisa_limit
-- FROM spending_limits l
-- LEFT JOIN transactions t
--   ON t.id_user = l.id_user
--  AND t.tanggal BETWEEN l.tanggal_mulai AND l.tanggal_selesai
--  AND t.id_category IN (SELECT id_category FROM categories WHERE jenis = 'keluar')
-- WHERE l.id_user = 1
-- GROUP BY l.nominal_limit;

-- 5 transaksi terbaru
-- SELECT t.tanggal, COALESCE(NULLIF(t.nama_transaksi, ''), c.nama_kategori) AS nama,
--        c.nama_kategori, c.jenis, t.nominal
-- FROM transactions t
-- JOIN categories c ON c.id_category = t.id_category
-- WHERE t.id_user = 1
-- ORDER BY t.tanggal DESC, t.id_transaction DESC
-- LIMIT 5;
