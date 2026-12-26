# MONE - Manage Our Needs Easily (versi PHP + MySQL)

Aplikasi pencatat uang masuk & uang keluar dengan login. Data tersimpan di **database MySQL**,
tampil rapi di **HP, tablet, dan desktop**.

> **Versi PWA (offline, tanpa server):** file-nya ada di folder [`pwa/`](pwa/) dan bisa langsung dipakai di
> https://rdenmkyla.github.io/mone-apps/pwa/ — panduan deploy & cadangan datanya ada di [`pwa/BACA-DULU.txt`](pwa/BACA-DULU.txt).

## Cara menjalankan dengan Docker

Prasyarat: **Docker Desktop** (Windows/macOS) atau Docker Engine + Compose v2.

> **Penting (Windows):** jalankan `docker compose` dari **PowerShell/CMD**, bukan dari
> terminal WSL. Docker Desktop tidak bisa membaca path `/mnt/c/...` milik WSL, sehingga
> folder proyek ter-mount **kosong** dan semua halaman jadi `404 Not Found`.
> Kalau ini sudah terjadi, cukup jalankan ulang perintah di bawah dari PowerShell.

1. (Opsional) Salin `.env.example` menjadi `.env` lalu ganti `DB_PASSWORD`.
   Tanpa file `.env`, password bawaan adalah `password`.
2. Dari folder proyek, jalankan:

   ```powershell
   docker compose up -d --build
   ```

3. Tunggu service `db` berstatus sehat. Saat volume database masih kosong,
   `database/mone.sql` otomatis diimpor (tabel + kategori awal dibuat).
4. Buka **http://localhost:8081**, lalu klik **Daftar** untuk membuat akun.
5. Database bisa dilihat lewat **http://localhost:8082** (phpMyAdmin) dengan
   user `root`, password sesuai `.env` (bawaan `password`), atau dari HeidiSQL/DBeaver
   di `127.0.0.1:3317`, atau lewat terminal:

   ```bash
   docker compose exec db mysql -uroot -ppassword mone
   ```

Untuk menjadikan sebuah akun sebagai admin, daftar dulu lewat aplikasi, lalu jalankan
(contoh dengan password bawaan):

```bash
docker compose exec db mysql -uroot -ppassword mone \
  -e "UPDATE users SET role='admin' WHERE email='emailmu@contoh.com';"
```

Setelah itu buka menu **Pengguna** di sidebar (ikon orang) atau `http://localhost:8081/admin.php`.
Halaman admin menampilkan ringkasan jumlah pengguna/admin/transaksi, daftar pengguna beserta
statistik (jumlah transaksi, total masuk/keluar, transaksi terakhir), kolom pencarian nama/email,
dan tombol hapus untuk akun biasa.

Perintah yang sering dipakai:

```bash
docker compose logs -f web      # lihat log Apache/PHP
docker compose down             # hentikan container (data tetap aman)
docker compose down -v          # hentikan + hapus volume database (data hilang)
docker compose up -d --build    # build ulang setelah Dockerfile berubah
```

Catatan:

- Port host bisa diubah di `.env`: `WEB_PORT` (bawaan `8081`), `PMA_PORT` (bawaan `8082`),
  dan `DB_PORT_HOST` (bawaan `3317`). Ubah kalau bentrok dengan aplikasi lain (misalnya Laragon/XAMPP).
- Kredensial database diatur lewat `.env` (`DB_PASSWORD`) dan diteruskan ke container
  sebagai environment `DB_*` oleh `docker-compose.yml`. `config/database.php` otomatis
  membacanya; tanpa environment (Laragon) tetap memakai `localhost` / `root` / tanpa password.
- Folder `vendor/` tidak ikut Git. Entrypoint container menjalankan `composer install`
  otomatis kalau `vendor/autoload.php` belum ada.
- `mone.sql` hanya diimpor sekali per volume. Kalau file SQL berubah dan ingin dibuat ulang,
  jalankan `docker compose down -v` lalu `docker compose up -d --build`
  (**semua data database akan terhapus**).
- Mengubah `DB_PASSWORD` di `.env` setelah volume database dibuat juga perlu
  `docker compose down -v`, karena password root MySQL hanya dipakai saat inisialisasi awal.
- phpMyAdmin di `http://localhost:8082` hanya untuk pengembangan lokal. Jangan diekspos
  ke internet tanpa pembatasan akses.

## CI/CD (GitHub Actions)

Setiap push ke `main` menjalankan `.github/workflows/ci-cd.yml` di self-hosted runner:
lint PHP -> build image -> deploy project `mone-apps` -> cek `health.php`.

Saat deploy, container `web` dibuat **tanpa bind mount** (memakai kode dari image).
Untuk kembali ke mode development supaya edit file langsung terlihat, jalankan dari folder proyek
lewat **PowerShell/CMD** (bukan WSL, lihat catatan di bagian atas):

```powershell
docker compose up -d
```

Selalu pakai perintah yang sama untuk development. Bind mount yang dibuat dari WSL akan
menghasilkan folder kosong di container dan memunculkan `404 Not Found` di semua halaman.

`health.php` ikut mengecek koneksi database. Kalau database bermasalah, endpoint
mengembalikan HTTP 503 sehingga proses deploy dianggap gagal (bukan cuma cek port web).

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

### Mode development (tanpa email)

Kalau `MONE_DEV_OTP=1` (sudah diatur di `.env` untuk Docker), kode OTP **ditampilkan langsung
di halaman verifikasi**, jadi tidak perlu SMTP/Gmail. Cocok untuk development lokal.

### Kirim email asli

1. Di folder proyek jalankan `composer require phpmailer/phpmailer` (membuat folder `vendor/`).
   Di Docker, Composer sudah dijalankan otomatis oleh entrypoint.
2. Salin `config/mail.example.php` menjadi `config/mail.php`.
3. Buat **Sandi aplikasi** Gmail (verifikasi 2 langkah harus aktif): https://myaccount.google.com/apppasswords
   lalu isi `config/mail.php` dengan email dan sandi aplikasi itu.
4. Set `MONE_DEV_OTP=0` di `.env`, lalu jalankan `docker compose up -d`.
5. Coba daftar dengan email yang bisa kamu buka.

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
## Troubleshooting: DOcker Desktop tidak berjalan
jika "docker compose up -d" gagal berarti docker belum berjalan 
