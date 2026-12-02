<?php
/**
 * MONE - Kode OTP untuk verifikasi email saat daftar
 *
 * Alur: register.php -> otp_start() kirim kode -> verify.php -> otp_verify() -> akun dibuat.
 * Data pendaftaran sementara (nama, email, hash kata sandi, hash kode) disimpan di SESI server
 * ($_SESSION['pending']), jadi akun BARU dibuat di database setelah kode benar. Tidak perlu tabel baru.
 * Kode OTP tidak disimpan asli, hanya hash-nya.
 */

declare(strict_types=1);

const OTP_TTL          = 600; // kode berlaku 10 menit
const OTP_MAX_ATTEMPTS = 5;   // salah 5 kali -> harus minta kode baru
const OTP_RESEND_WAIT  = 60;  // jeda minimal kirim ulang (detik)
const OTP_MAX_SENDS    = 4;   // total kirim per pendaftaran (1 awal + 3 ulang)

/** Data pendaftaran yang sedang menunggu verifikasi, atau null. */
function otp_pending(): ?array
{
    session_start_safe();
    $p = $_SESSION['pending'] ?? null;
    return is_array($p) ? $p : null;
}

function otp_cancel(): void
{
    session_start_safe();
    unset($_SESSION['pending'], $_SESSION['dev_otp']);
}

/** Mode development: kode OTP ditampilkan di layar, tidak dikirim lewat email. */
function otp_dev_mode(): bool
{
    $value = getenv('MONE_DEV_OTP');
    if ($value === false || $value === '') {
        $value = $_ENV['MONE_DEV_OTP'] ?? $_SERVER['MONE_DEV_OTP'] ?? '';
    }
    return in_array(strtolower(trim((string) $value)), ['1', 'true', 'on', 'yes'], true);
}

/** Detik tersisa sebelum boleh kirim ulang (0 = boleh sekarang). */
function otp_wait_left(?array $pending): int
{
    if ($pending === null) {
        return 0;
    }
    return max(0, OTP_RESEND_WAIT - (time() - (int) $pending['sent_at']));
}

/** Email disamarkan: "al***@gmail.com" */
function otp_mask_email(string $email): string
{
    $parts = explode('@', $email, 2);
    if (count($parts) !== 2) {
        return $email;
    }
    return substr($parts[0], 0, 2) . '***@' . $parts[1];
}

function otp_email_html(string $nama, string $code): string
{
    $nama  = htmlspecialchars($nama, ENT_QUOTES, 'UTF-8');
    $menit = (int) (OTP_TTL / 60);
    return '<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;background:#FFFDF2;border-radius:16px">'
        . '<h2 style="margin:0 0 8px;color:#111">MONE</h2>'
        . '<p style="color:#333">Halo ' . $nama . ', ini kode verifikasimu:</p>'
        . '<p style="font-size:34px;font-weight:bold;letter-spacing:8px;background:#F2EB9E;padding:14px;border-radius:12px;text-align:center;color:#111">' . $code . '</p>'
        . '<p style="color:#555;font-size:14px">Kode berlaku ' . $menit . ' menit. Jangan bagikan kode ini ke siapa pun. '
        . 'Kalau bukan kamu yang mendaftar, abaikan email ini.</p></div>';
}

/** Buat kode baru, kirim ke email pendaftar. Hasil: null kalau berhasil, atau pesan kesalahan. */
function otp_send_current(): ?string
{
    session_start_safe();
    $p = $_SESSION['pending'];

    $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

    if (otp_dev_mode()) {
        // Mode development: kode ditampilkan di verify.php, tidak perlu SMTP.
        $_SESSION['dev_otp'] = $code;
    } else {
        $error = kirim_email($p['email'], 'Kode verifikasi MONE', otp_email_html((string) $p['nama'], $code));
        if ($error !== null) {
            return mail_error_visible()
                ? 'Email gagal terkirim: ' . $error
                : 'Email gagal terkirim. Coba lagi sebentar.';
        }
        unset($_SESSION['dev_otp']);
    }

    // data kode baru hanya disimpan kalau email benar-benar terkirim
    $_SESSION['pending']['otp_hash'] = password_hash($code, PASSWORD_DEFAULT);
    $_SESSION['pending']['expires']  = time() + OTP_TTL;
    $_SESSION['pending']['attempts'] = 0;
    $_SESSION['pending']['sent_at']  = time();
    $_SESSION['pending']['sends']    = (int) $_SESSION['pending']['sends'] + 1;
    return null;
}

/** Mulai pendaftaran baru: simpan data sementara lalu kirim kode. Hasil: null = berhasil. */
function otp_start(string $nama, string $email, string $passwordHash): ?string
{
    session_start_safe();
    $_SESSION['pending'] = [
        'nama'          => $nama,
        'email'         => $email,
        'password_hash' => $passwordHash,
        'otp_hash'      => '',
        'expires'       => 0,
        'attempts'      => 0,
        'sent_at'       => 0,
        'sends'         => 0,
    ];

    $error = otp_send_current();
    if ($error !== null) {
        unset($_SESSION['pending']);
    }
    return $error;
}

/** Kirim ulang kode (dengan jeda & batas jumlah). Hasil: null = berhasil, atau pesan kesalahan. */
function otp_resend(): ?string
{
    $p = otp_pending();
    if ($p === null) {
        return 'Sesi pendaftaran habis. Silakan daftar ulang.';
    }
    $wait = otp_wait_left($p);
    if ($wait > 0) {
        return 'Tunggu ' . $wait . ' detik lagi sebelum kirim ulang.';
    }
    if ((int) $p['sends'] >= OTP_MAX_SENDS) {
        return 'Batas kirim ulang tercapai. Silakan daftar ulang.';
    }
    return otp_send_current();
}

/**
 * Periksa kode yang diketik.
 * Hasil: 'ok' | 'wrong' | 'format' | 'expired' | 'locked' | 'none'
 */
function otp_verify(string $code): string
{
    $p = otp_pending();
    if ($p === null) {
        return 'none';
    }
    if (time() > (int) $p['expires']) {
        return 'expired';
    }
    if ((int) $p['attempts'] >= OTP_MAX_ATTEMPTS) {
        return 'locked';
    }
    if (!preg_match('/^\d{6}$/', $code)) {
        return 'format';
    }
    if (password_verify($code, (string) $p['otp_hash'])) {
        return 'ok';
    }
    $_SESSION['pending']['attempts'] = (int) $p['attempts'] + 1;
    return $_SESSION['pending']['attempts'] >= OTP_MAX_ATTEMPTS ? 'locked' : 'wrong';
}
