# MONE - PHP 8.2 + Apache
FROM php:8.2-apache

# --- Dependensi sistem & ekstensi PHP ---
# unzip + libzip : Composer membutuhkannya untuk membuka paket .zip
# libonig        : mb_strlen / mb_strtoupper untuk nama & teks UTF-8
# pdo_mysql      : koneksi database (includes/db.php)
RUN apt-get update \
    && apt-get install -y --no-install-recommends libonig-dev libzip-dev unzip \
    && docker-php-ext-install -j"$(nproc)" mbstring pdo_mysql mysqli zip opcache \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# --- Apache ---
RUN a2enmod rewrite \
    && echo "ServerName localhost" > /etc/apache2/conf-available/servername.conf \
    && a2enconf servername

# --- Composer ---
ENV COMPOSER_ALLOW_SUPERUSER=1
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Dependency dipasang lebih dulu supaya cache layer tidak hilang saat kode berubah
COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-interaction \
    --no-progress \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

# Salin seluruh proyek
COPY . /var/www/html/

# Entrypoint memastikan vendor/ ada (saat project di-bind-mount) lalu jalankan Apache
COPY docker/entrypoint.sh /usr/local/bin/mone-entrypoint
RUN chmod +x /usr/local/bin/mone-entrypoint \
    && chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html

EXPOSE 80

ENTRYPOINT ["mone-entrypoint"]
CMD ["apache2-foreground"]
