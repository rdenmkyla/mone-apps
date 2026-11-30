# MONE - Manage Our Needs Easily (versi PHP + MySQL)

Aplikasi pencatat uang masuk & uang keluar dengan login. Data tersimpan di **database MySQL**,
tampil rapi di **HP, tablet, dan desktop**.

## Cara menjalankan (Laragon)

1. Salin folder `mone` ke `C:\laragon\www\mone`.
2. Klik **Start All** di Laragon (Apache + MySQL).
3. Buat database: buka **HeidiSQL**, sambungkan (user `root`, password kosong), lalu
   **File > Load SQL file...** pilih `database/mone.sql` dan tekan **F9**.
   (Kalau database `mone` sudah pernah dibuat dari file ini, tidak perlu diulang. Mengulang akan menghapus datanya.)
4. Buka **http://localhost/mone/** (atau **http://mone.test** kalau Auto Virtual Hosts Laragon aktif).
5. Klik **Daftar**, buat akun, lalu mulai mencatat. Datanya bisa dilihat langsung di HeidiSQL.

Pengaturan koneksi ada di `config/database.php` (bawaan Laragon: root, tanpa password).
Butuh PHP 7.4+ dengan ekstensi `pdo_mysql`, `mbstring`, dan `openssl` (sudah aktif di Laragon).

## Verifikasi email (kode OTP saat daftar)

Saat daftar, kode 6 angka dikirim ke email pendaftar lewat PHPMailer (Composer). Akun baru dibuat di database
**setelah kodenya benar**. Data pendaftaran sementara ditahan di sesi server, jadi tidak ada tabel tambahan.

Pasang sekali:
1. Di folder proyek jalankan `composer require phpmailer/phpmailer` (membuat folder `vendor/`).
2. Buat **Sandi aplikasi** Gmail (verifikasi 2 langkah harus aktif): https://myaccount.google.com/apppasswords
3. Isi `config/mail.php` dengan email dan sandi aplikasi itu.
4. Coba daftar dengan email yang bisa kamu buka.

Aturan kode: berlaku 10 menit, salah 5 kali harus minta kode baru, kirim ulang tiap 60 detik (maksimal 4 kali kirim per pendaftaran).
Angka-angkanya ada di bagian atas `includes/otp.php`. Kode tidak disimpan asli, hanya hash-nya.
Kalau email gagal terkirim, `tampilkan_error` di `config/mail.php` yang `true` akan menampilkan alasannya di halaman.
Ganti ke `false` kalau aplikasinya sudah dipakai orang lain.

## Cara kerja data

- Saat aplikasi dibuka, JavaScript mengambil semua data akun dari `api.php?action=state`.
- Setiap perubahan (catat, ubah, hapus, limit, anggaran) otomatis dikirim ke `api.php?action=sync`.
  Kalau gagal terkirim, muncul pesan dan aplikasi mencoba lagi otomatis tiap 5 detik.
- Tema gelap/terang dan "sembunyikan saldo" hanya disimpan di browser (bukan di database).
- Data lama dari versi sebelumnya (yang tersimpan di browser) akan ditawarkan untuk diimpor
  satu kali saat pertama login ke akun yang masih kosong.
- Aplikasi sekarang membutuhkan server menyala; mode offline penuh tidak berlaku lagi.

## Struktur folder

```
mone/
├── index.php            Dashboard (wajib login)
├── login.php            Halaman masuk
├── register.php         Halaman daftar (kirim kode OTP)
├── verify.php           Halaman masukkan kode OTP (akun dibuat di sini)
├── logout.php           Keluar
├── api.php              API JSON untuk JavaScript (state & sync)
├── manifest.php         Manifest PWA (nama & ikon app)
├── sw.js                Service worker (cache file tampilan di assets/)
├── config/
│   ├── app.php          Nama app, warna tema, DAFTAR file CSS & JS (urutan muat)
│   ├── categories.php   Kategori, ikon, dan warna (tampilan)
│   ├── database.php     Koneksi MySQL (host, user, password, nama database)
│   └── mail.php         Akun SMTP Gmail untuk kirim OTP (rahasia, isi sendiri)
├── database/
│   └── mone.sql         Skrip pembuat database & data awal kategori
├── includes/
│   ├── helpers.php      config(), asset(), e(), partial()
│   ├── db.php           Koneksi PDO: db()
│   ├── auth.php         Sesi login, CSRF, require_login()
│   ├── state.php        Baca & simpan data pengguna ke database (inti logika)
│   ├── mail.php         kirim_email(): pengiriman email lewat PHPMailer
│   ├── otp.php          Buat, kirim, dan periksa kode OTP
│   ├── head.php         <head> + pemuatan CSS
│   ├── footer.php       Data untuk JS + pemuatan JS
│   └── partials/        splash.php, sidebar.php (menu + tema + keluar), overlays.php, auth.php
└── assets/
    ├── icons/           Ikon app
    ├── css/
    │   ├── base/        variables (warna/tema), reset, animations, utilities
    │   ├── layout/      shell.css (desktop), responsive.css (HP & tablet)
    │   ├── components/  buttons, forms, modal, feedback, transactions, panels, splash
    │   └── pages/       home.css, history.css, auth.css
    └── js/
        ├── config/      constants.js
        ├── core/        helpers, mascot, api (fetch ke server), storage (state + simpan), calc
        ├── ui/          components, modal, feedback (toast/pop-up), theme
        ├── pages/       home, history, router
        ├── forms/       transaction, detail, budget, limit, backup
        └── main.js      Titik masuk: muat data dari server lalu render
```

Semua path PHP ditulis relatif dari folder utama (tempat `index.php`), jadi tidak ada `__DIR__` / `dirname`.
Jangan memindahkan file PHP di folder utama (`index.php`, `api.php`, `login.php`, dst.) ke subfolder.

## Hubungan tabel database dengan aplikasi

| Tabel             | Dipakai untuk                                                     |
| ----------------- | ----------------------------------------------------------------- |
| `users`           | Akun (daftar & login, kata sandi disimpan sebagai hash)           |
| `categories`      | Kategori masuk/keluar (sama dengan `config/categories.php`)       |
| `transactions`    | Catatan uang masuk & keluar per pengguna                          |
| `budgets`         | Anggaran per kategori keluar                                      |
| `spending_limits` | Limit pengeluaran periode (satu per pengguna)                     |

Menambah kategori baru: tambahkan di `config/categories.php` **dan** di tabel `categories`
(`INSERT INTO categories (nama_kategori, jenis) VALUES ('Nama', 'keluar')`).
Kategori yang tidak ada di tabel otomatis disimpan sebagai "Lainnya".

## Mau ubah apa? Cari di sini

| Tujuan                                  | File                                             |
| --------------------------------------- | ------------------------------------------------ |
| Koneksi database                        | `config/database.php`                            |
| Aturan simpan/validasi data di server   | `includes/state.php`                             |
| Halaman login / daftar / verifikasi     | `login.php`, `register.php`, `verify.php`, `includes/partials/auth.php`, `assets/css/pages/auth.css` |
| Aturan OTP (durasi, percobaan, jeda)    | bagian atas `includes/otp.php`                   |
| Isi email OTP / akun pengirim           | `otp_email_html()` di `includes/otp.php` / `config/mail.php` |
| Tambah / ubah kategori                  | `config/categories.php` + tabel `categories`     |
| Ganti warna & tema gelap/terang         | `assets/css/base/variables.css`                  |
| Layout desktop / HP & tablet            | `assets/css/layout/shell.css` / `responsive.css` |
| Isi kartu Beranda                       | `assets/js/pages/home.js`                        |
| Form catat transaksi & validasinya      | `assets/js/forms/transaction.js`                 |
| Cara data dikirim ke server             | `assets/js/core/storage.js`, `assets/js/core/api.js` |
| Batas nominal (12 digit)                | `MAX_AMOUNT` di `assets/js/config/constants.js` dan `MONE_MAX_AMOUNT` di `includes/state.php` |
| Tambah file CSS/JS baru                 | daftarkan di `config/app.php` **dan** `sw.js`    |

## Penting: cache browser

Setelah mengubah file CSS/JS, **naikkan angka versi di baris `const V = "mone-v36"` pada `sw.js`**,
atau saat mengembangkan buka DevTools > Application > Service Workers > centang *Bypass for network*.
