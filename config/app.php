<?php
/**
 * MONE - Pengaturan aplikasi
 *
 * 'styles' dan 'scripts' = daftar file yang dimuat, SESUAI URUTAN.
 * Menambah file CSS/JS baru? Daftarkan di sini, lalu tambahkan juga ke daftar FILES di sw.js.
 */

return [
    'name'        => 'MONE',
    'tagline'     => 'Manage Our Needs Easily',
    'description' => 'MONE: Manage Our Needs Easily. Atur uang harian dengan simpel',
    'lang'        => 'id',
    'theme_color' => '#F2EB9E',
    'background'  => '#F3F3EE',

    'styles' => [
        'assets/css/base/variables.css',
        'assets/css/base/reset.css',
        'assets/css/base/animations.css',
        'assets/css/base/utilities.css',
        'assets/css/layout/shell.css',
        'assets/css/components/buttons.css',
        'assets/css/components/forms.css',
        'assets/css/components/modal.css',
        'assets/css/components/feedback.css',
        'assets/css/components/transactions.css',
        'assets/css/components/panels.css',
        'assets/css/components/tutorial.css',
        'assets/css/components/splash.css',
        'assets/css/pages/home.css',
        'assets/css/pages/history.css',
        'assets/css/layout/responsive.css',
    ],

    'scripts' => [
        'assets/js/config/constants.js',
        'assets/js/core/helpers.js',
        'assets/js/core/mascot.js',
        'assets/js/core/api.js',
        'assets/js/core/storage.js',
        'assets/js/core/calc.js',
        'assets/js/ui/components.js',
        'assets/js/ui/modal.js',
        'assets/js/ui/feedback.js',
        'assets/js/ui/theme.js',
        'assets/js/ui/tutorial.js',
        'assets/js/pages/home.js',
        'assets/js/pages/history.js',
        'assets/js/pages/router.js',
        'assets/js/forms/transaction.js',
        'assets/js/forms/detail.js',
        'assets/js/forms/budget.js',
        'assets/js/forms/limit.js',
        'assets/js/forms/backup.js',
        'assets/js/main.js', // harus terakhir
    ],
];
