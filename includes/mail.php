<?php
/**
 * MONE - Kirim email lewat PHPMailer (dipasang dengan Composer)
 * Pengaturan SMTP ada di config/mail.php
 */

declare(strict_types=1);

use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\PHPMailer;

/**
 * Kirim satu email.
 * Hasil: null kalau berhasil, atau teks alasan kalau gagal.
 */
function kirim_email(string $tujuan, string $subjek, string $isiHtml): ?string
{
    if (!is_file('config/mail.php')) {
        return 'Konfigurasi email belum dibuat. Salin config/mail.example.php menjadi config/mail.php lalu isi akun SMTP.';
    }

    $c = config('mail');

    if ($c['username'] === '' || $c['username'] === 'emailkamu@gmail.com') {
        return 'Pengaturan email belum diisi (config/mail.php).';
    }
    if (!is_file('vendor/autoload.php')) {
        return 'PHPMailer belum terpasang. Jalankan di folder proyek: composer require phpmailer/phpmailer';
    }
    require_once 'vendor/autoload.php';

    $mail = new PHPMailer(true);
    //$mail->SMTPDebug = 2; 
    try {
        $mail->isSMTP();
        $mail->Host       = (string) $c['host'];
        $mail->SMTPAuth   = true;
        $mail->Username   = (string) $c['username'];
        $mail->Password   = str_replace(' ', '', (string) $c['password']);
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = (int) $c['port'];
        $mail->Timeout    = 15;
        $mail->CharSet    = 'UTF-8';

        $mail->setFrom((string) $c['from_email'], (string) $c['from_name']);
        $mail->addAddress($tujuan);

        $mail->isHTML(true);
        $mail->Subject = $subjek;
        $mail->Body    = $isiHtml;
        $mail->AltBody = trim(strip_tags($isiHtml));

        $mail->send();
        return null;
    } catch (Exception $e) {
        error_log('[MONE mail] ' . $mail->ErrorInfo);
        return $mail->ErrorInfo;
    }
}

/** Apakah detail error email boleh ditampilkan? Aman kalau config/mail.php belum ada. */
function mail_error_visible(): bool
{
    if (!is_file('config/mail.php')) {
        return false;
    }
    $c = config('mail');
    return (bool) ($c['tampilkan_error'] ?? false);
}
