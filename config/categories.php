<?php
/**
 * MONE - Daftar kategori
 *
 * Tambah / ubah / hapus kategori di sini. Urutan di bawah = urutan tampil di form.
 * Setiap kategori: nama => [ikon (emoji), warna (hex)].
 * Catatan: transaksi lama menyimpan NAMA kategori, jadi jangan ganti nama kalau sudah ada datanya.
 */

return [
    // Pengeluaran
    'out' => [
        'Makan' => ['icon' => '🍜', 'color' => '#FF9F43'],
        'Jajan' => ['icon' => '🧋', 'color' => '#FF6BA8'],
        'Transport' => ['icon' => '🛵', 'color' => '#4DA3FF'],
        'Belanja' => ['icon' => '🛍️', 'color' => '#E879F9'],
        'Tagihan' => ['icon' => '🧾', 'color' => '#FACC15'],
        'Hiburan' => ['icon' => '🎬', 'color' => '#FB7185'],
        'Kesehatan' => ['icon' => '💊', 'color' => '#34D399'],
        'Pendidikan' => ['icon' => '📚', 'color' => '#2DD4BF'],
        'Rumah' => ['icon' => '🏠', 'color' => '#A78BFA'],
        'Lainnya' => ['icon' => '✨', 'color' => '#9CA3AF'],
    ],

    // Pemasukan
    'in' => [
        'Gaji' => ['icon' => '💼', 'color' => '#38D9F5'],
        'Freelance' => ['icon' => '💻', 'color' => '#60A5FA'],
        'Usaha' => ['icon' => '🏪', 'color' => '#FFC83D'],
        'Bonus' => ['icon' => '🎉', 'color' => '#A78BFA'],
        'Investasi' => ['icon' => '📈', 'color' => '#34D399'],
        'Penjualan' => ['icon' => '🏷️', 'color' => '#FB923C'],
        'Hadiah' => ['icon' => '🎁', 'color' => '#FF9EB8'],
        'Uang saku' => ['icon' => '💌', 'color' => '#5EEAA8'],
        'Cashback' => ['icon' => '💸', 'color' => '#F472B6'],
        'Lainnya' => ['icon' => '✨', 'color' => '#9CA3AF'],
    ],
];
