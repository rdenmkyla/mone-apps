# Panduan Menjalankan MONE di Laptopmu

Panduan ini untuk menjalankan aplikasi **MONE** (PHP + MySQL) memakai **Docker**.
Kamu tidak perlu install PHP, MySQL, atau Apache secara manual.

---

## Yang perlu disiapkan

1. **Docker Desktop** — https://www.docker.com/products/docker-desktop/
   - Windows: pilih WSL 2 backend saat diminta.
   - macOS: pilih Apple Silicon atau Intel sesuai laptop.
2. **Internet** — untuk download image dan dependency saat pertama kali.
3. **Git** (opsional) — kalau tidak ada Git, project bisa diunduh dalam bentuk ZIP.

---

## Langkah 1 — Ambil project MONE

### Kalau ada Git

Buka **PowerShell** / **Terminal**, lalu:

```bash
git clone https://github.com/rdenmkyla/mone-apps.git
cd mone-apps
```

### Kalau tidak ada Git

1. Buka https://github.com/rdenmkyla/mone-apps
2. Klik tombol hijau **Code** → **Download ZIP**
3. Ekstrak ke folder yang mudah diingat, misalnya `C:\mone-apps`
4. Buka terminal di folder itu:

```powershell
cd C:\mone-apps
```

---

## Langkah 2 — Buat file `.env`

File `.env` berisi pengaturan lokal (password database, port, dan mode OTP).
File ini **tidak ikut Git**, jadi harus dibuat sendiri di setiap laptop.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Windows CMD:**

```cmd
copy .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Isi `.env` yang dipakai:

```env
DB_PASSWORD=password
MONE_DEV_OTP=1
WEB_PORT=8081
PMA_PORT=8082
DB_PORT_HOST=3317
```

> `MONE_DEV_OTP=1` penting: kode OTP akan **ditampilkan di layar** saat daftar,
> jadi tidak perlu email. Kalau nilainya `0`, pendaftaran akan mencoba mengirim
> email dan gagal karena server ini tidak punya SMTP.

---

## Langkah 3 — Jalankan Docker

Pastikan **Docker Desktop sudah menyala** (ikon paus di taskbar, status *Engine running*).

> **Penting:** jalankan perintah Docker dari **PowerShell/CMD**, **bukan** dari terminal WSL.
> Docker Desktop tidak bisa membaca path `/mnt/c/...` milik WSL. Kalau dijalankan dari WSL,
> folder project ter-mount kosong dan semua halaman menampilkan `404 Not Found`.

Dari folder project (PowerShell/CMD):

```powershell
docker compose up -d --build
```

- Build pertama bisa **5–15 menit** tergantung internet. Jangan ditutup.
- Kalau muncul error `port is already allocated`, lihat bagian **Port bentrok** di bawah.

Cek status:

```bash
docker compose ps
```

Semua service harus `Up` / `healthy`.

---

## Langkah 4 — Buka aplikasi

| Layanan | Alamat | Keterangan |
|---|---|---|
| Aplikasi MONE | http://localhost:8081 | Buka di browser |
| phpMyAdmin | http://localhost:8082 | User `root`, password `password` |
| MySQL (HeidiSQL/DBeaver) | `127.0.0.1:3317` | User `root`, password `password`, database `mone` |

1. Buka http://localhost:8081
2. Klik **Daftar**
3. Isi data akun
4. Kode OTP akan muncul di halaman verifikasi (karena `MONE_DEV_OTP=1`)
5. Masukkan kode → akun dibuat → login

---

## Menjadikan akun sebagai admin

Daftar dulu lewat aplikasi, lalu jalankan (ganti emailnya):

**PowerShell (satu baris):**

```powershell
docker compose exec db mysql -uroot -ppassword mone -e "UPDATE users SET role='admin' WHERE email='emailmu@contoh.com';"
```

**Git Bash / macOS / Linux:**

```bash
docker compose exec db mysql -uroot -ppassword mone \
  -e "UPDATE users SET role='admin' WHERE email='emailmu@contoh.com';"
```

Setelah itu buka menu **Pengguna** di sidebar (ikon orang), atau langsung:

```
http://localhost:8081/admin.php
```

Halaman admin menampilkan ringkasan jumlah pengguna/admin/transaksi, daftar pengguna
(nama, email, role), statistik tiap pengguna (jumlah transaksi, total masuk/keluar,
transaksi terakhir), pencarian nama/email, dan tombol hapus untuk akun biasa.

> Kalau `DB_PASSWORD` di `.env` bukan `password`, ganti `-ppassword`
> menjadi `-p<PASSWORD_KAMU>`.

---

## Perintah sehari-hari

```bash
# Lihat status container
docker compose ps

# Lihat log aplikasi
docker compose logs -f web

# Hentikan container (data tetap aman)
docker compose down

# Jalankan lagi
docker compose up -d

# Build ulang setelah kode berubah
docker compose up -d --build

# HAPUS SEMUA DATA database (hati-hati!)
docker compose down -v
```

Ambil cadangan database:

```bash
docker compose exec db mysqldump -uroot -ppassword mone > backup.sql
```

---

## Port bentrok

Kalau muncul:

```
Bind for 0.0.0.0:3317 failed: port is already allocated
```

Artinya port itu sudah dipakai aplikasi lain (XAMPP, Laragon, MySQL lain).
Edit `.env`, ganti port yang bentrok (contoh: 3317 → 3327):

```env
WEB_PORT=8081
PMA_PORT=8082
DB_PORT_HOST=3327
```

Lalu:

```bash
docker compose up -d
```

Sesuaikan alamatnya:

| Kalau diubah | Alamat baru |
|---|---|
| `WEB_PORT=8091` | http://localhost:8091 |
| `PMA_PORT=8092` | http://localhost:8092 |
| `DB_PORT_HOST=3327` | `127.0.0.1:3327` |

---

## Masalah umum

| Masalah | Penyebab | Solusi |
|---|---|---|
| `docker: command not found` | Docker Desktop belum terinstall / belum jalan | Install dan buka Docker Desktop, tunggu *Engine running*, buka terminal baru |
| `Cannot connect to the Docker daemon` | Docker Desktop belum siap | Tunggu 1–2 menit, coba lagi |
| `port is already allocated` | Port dipakai aplikasi lain | Ganti port di `.env` (lihat bagian di atas) |
| `localhost:8081` tidak bisa dibuka | Container belum selesai start | Cek `docker compose ps`, tunggu sampai `healthy` |
| OTP tidak muncul saat daftar | `.env` tidak ada atau `MONE_DEV_OTP=0` | Buat `.env`, pastikan `MONE_DEV_OTP=1`, lalu `docker compose up -d` |
| `Access denied for user 'root'` | Password tidak cocok | Pakai password sesuai `.env` |
| Build gagal / lambat | Internet lambat | Sambungkan internet, ulangi `docker compose up -d --build` |

---

## Akses dari laptop lain (satu Wi-Fi)

Kalau kamu ingin membuka aplikasi/DB dari laptop lain:

**1. Cari IP lokal laptop yang menjalankan Docker.**

```powershell
ipconfig
```

Lihat **IPv4 Address**, misalnya `192.168.1.25`.

**2. Izinkan port di Windows Firewall** (PowerShell **as Administrator**):

```powershell
New-NetFirewallRule -DisplayName "MONE Web" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
New-NetFirewallRule -DisplayName "MONE phpMyAdmin" -Direction Inbound -Protocol TCP -LocalPort 8082 -Action Allow
New-NetFirewallRule -DisplayName "MONE MySQL" -Direction Inbound -Protocol TCP -LocalPort 3317 -Action Allow
```

**3. Dari laptop lain, buka:**

- Aplikasi: `http://192.168.1.25:8081`
- phpMyAdmin: `http://192.168.1.25:8082`
- MySQL: host `192.168.1.25`, port `3317`, user `root`, password `password`

> Hanya lakukan di jaringan tepercaya. Jangan membuka MySQL/phpMyAdmin
> ke internet publik. Ganti `DB_PASSWORD` sebelum dipakai bersama.

---

## Update ke versi terbaru

Kalau project diambil lewat Git:

```bash
git pull
docker compose up -d --build
```

Kalau diambil lewat ZIP, unduh ulang ZIP terbaru lalu timpa foldernya
(kecuali file `.env` milikmu).

---

## Ringkasan cepat

```bash
git clone https://github.com/rdenmkyla/mone-apps.git
cd mone-apps
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
docker compose up -d --build
```

Buka **http://localhost:8081** → Daftar → masukkan OTP yang tampil di layar.
