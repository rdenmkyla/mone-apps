#!/bin/sh
set -e

cd /var/www/html

# Folder vendor/ tidak disimpan di Git. Saat project di-bind-mount (docker compose),
# isi image tertutup, jadi pasang dependency di sini kalau belum ada.
if [ ! -f vendor/autoload.php ]; then
  echo "[mone] vendor/autoload.php belum ada, menjalankan composer install..."
  composer install --no-dev --no-interaction --no-progress --prefer-dist --optimize-autoloader --no-scripts \
    || echo "[mone] Peringatan: composer install gagal. Fitur email OTP tidak akan jalan."
fi

exec "$@"
