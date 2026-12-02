// MONE - Konstanta aplikasi
// Daftar kategori, ikon & warna diatur di PHP: config/categories.php
// (dikirim ke sini lewat window.MONE_CONFIG, lihat includes/footer.php)

const CONFIG = window.MONE_CONFIG;

// Nama kategori, ikon, dan warna per tipe: "out" = pengeluaran, "in" = pemasukan
const CK = { out: [], in: [] }; // CK[tipe]   -> ["Makan", "Jajan", ...]
const IC = { out: {}, in: {} }; // IC[tipe][kategori] -> emoji
const CC = { out: {}, in: {} }; // CC[tipe][kategori] -> warna hex

["out", "in"].forEach((type) => {
  Object.entries(CONFIG.categories[type]).forEach(([name, meta]) => {
    CK[type].push(name);
    IC[type][name] = meta.icon;
    CC[type][name] = meta.color;
  });
});

// Kunci localStorage. STORAGE_KEY & LEGACY_STORAGE_KEY = data versi lama (sebelum pakai database, hanya dibaca untuk impor).
// PREFS_KEY = tema & sembunyikan saldo. IMPORT_FLAG = penanda tawaran impor sudah pernah ditampilkan.
const STORAGE_KEY = "raden.v1";
const LEGACY_STORAGE_KEY = "kantong.v1";
const PREFS_KEY = "mone.prefs";
const IMPORT_FLAG = "mone.importAsked";
// Penanda tutorial sudah pernah tampil (per browser)
const TUTORIAL_KEY = "mone.tutorialSeen";

// Kategori versi lama -> kategori baru (dipakai saat memuat data)
const LEGACY_CATEGORIES = {
  out: { Kos: "Rumah", Kuliah: "Pendidikan" },
  in: { "Part-time": "Gaji", Beasiswa: "Hadiah" },
};

// Tombol "Tambah cepat" di form transaksi (rupiah) & pilihan cepat limit
const QUICK_AMOUNTS = [5e3, 1e4, 2e4, 5e4, 1e5, 2e5];
const LIMIT_PRESETS = [1e6, 15e5, 2e6, 3e6];

// Batas jumlah uang per input (12 digit) supaya angka tidak membengkak / merusak tampilan
const MAX_AMOUNT = 999999999999;

const DAY_MS = 864e5;
const FALLBACK_COLOR = "#9CA3AF";
