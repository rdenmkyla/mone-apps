// MONE - State aplikasi & penyimpanan
//
// Data keuangan disimpan di DATABASE (lewat api.php), tampilan (tema, sembunyikan saldo) di browser.
//
// S = {
//   tx:      [{ id, t: "out"|"in", a: jumlah, c: kategori, n: nama transaksi, d: "YYYY-MM-DD" }],
//   limit:   { amt, start, end } | null,
//   budgets: { [kategori]: jumlah },
//   theme:   "light" | "dark" | undefined (ikut sistem),   <- hanya di browser
//   hide:    true | false (sembunyikan saldo)               <- hanya di browser
// }
//
// Alur: loadState() mengisi S dari server saat aplikasi dibuka.
// Setiap perubahan cukup memanggil save(): data dikirim ke server (satu per satu, urut).

let S = { tx: [], limit: null, budgets: {} };
let serverReady = false; // true setelah data dari server berhasil dimuat

// ----- Preferensi tampilan (hanya di browser ini) -----
(function loadPrefs() {
  try {
    const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
    if (prefs) {
      S.theme = prefs.theme;
      S.hide = !!prefs.hide;
      return;
    }
    // belum ada: ambil dari data versi lama (localStorage) kalau ada
    const old = readLegacyData();
    if (old) {
      S.theme = old.theme;
      S.hide = !!old.hide;
    }
  } catch (e) {
    // abaikan
  }
})();

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme: S.theme, hide: !!S.hide }));
  } catch (e) {
    // penyimpanan penuh / diblokir
  }
}

// ----- Data lama di browser (versi sebelum pakai database) -----
function readLegacyData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    data.tx = data.tx || [];
    data.budgets = data.budgets || {};
    return data;
  } catch (e) {
    return null;
  }
}

// Ganti nama kategori lama ke kategori baru
function migrateLegacyCategories(data) {
  const map = LEGACY_CATEGORIES;
  data.tx.forEach((x) => {
    const renamed = (map[x.t] || {})[x.c];
    if (renamed) x.c = renamed;
  });
  const merged = {};
  Object.keys(data.budgets).forEach((k) => {
    const name = map.out[k] || k;
    merged[name] = (merged[name] || 0) + data.budgets[k];
  });
  data.budgets = merged;
  return data;
}

// Kalau akun masih kosong tapi browser punya data lama, tawarkan untuk mengimpornya (sekali saja)
function offerLegacyImport() {
  const empty = !S.tx.length && !S.limit && !Object.keys(S.budgets).length;
  if (!empty || localStorage.getItem(IMPORT_FLAG)) return;

  const old = readLegacyData();
  if (!old) return;
  migrateLegacyCategories(old);
  const valid = old.tx.filter(isValidTx);
  if (!valid.length && !old.limit) return;

  localStorage.setItem(IMPORT_FLAG, "1"); // supaya tidak ditanya terus
  if (!confirm("Ditemukan " + valid.length + " catatan lama di browser ini. Impor ke akunmu?")) return;
  S.tx = valid;
  S.limit = old.limit || null;
  S.budgets = old.budgets;
  save();
}

// ----- Muat data dari server (dipanggil sekali saat aplikasi dibuka) -----
async function loadState() {
  const data = await api("state");
  S.tx = data.tx || [];
  S.limit = data.limit || null;
  S.budgets = data.budgets || {};
  serverReady = true;
  offerLegacyImport();
}

// ----- Simpan ke server -----
// ID transaksi baru dibuat sementara di browser; server membalas ID aslinya.
// Tombol di layar masih memakai ID sementara, jadi dicatat pasangannya di ID_ALIAS.
const ID_ALIAS = {};
const txId = (id) => (ID_ALIAS[id] !== undefined ? ID_ALIAS[id] : id);

let syncing = false;      // sedang mengirim
let syncAgain = false;    // ada perubahan baru saat mengirim
let retryTimer = null;

function applyIdMap(map) {
  Object.keys(map || {}).forEach((oldId) => {
    const newId = map[oldId];
    ID_ALIAS[oldId] = newId;
    S.tx.forEach((x) => {
      if (String(x.id) === oldId) x.id = newId;
    });
    if (String(ui.newId) === oldId) ui.newId = newId;
  });
}

function sync() {
  if (!serverReady) return;
  if (syncing) {
    syncAgain = true;
    return;
  }
  syncing = true;
  clearTimeout(retryTimer);
  retryTimer = null;

  api("sync", { tx: S.tx, limit: S.limit, budgets: S.budgets })
    .then((res) => applyIdMap(res.ids))
    .catch((err) => {
      showToast("Gagal menyimpan: " + err.message);
      syncAgain = false;
      retryTimer = setTimeout(sync, 5000); // coba lagi otomatis (data dikirim lengkap, jadi aman)
    })
    .finally(() => {
      syncing = false;
      if (syncAgain) {
        syncAgain = false;
        sync();
      }
    });
}

function save() {
  savePrefs();
  sync();
}

// Peringatkan kalau halaman ditutup saat data belum selesai terkirim
addEventListener("beforeunload", (e) => {
  if (syncing || syncAgain || retryTimer) {
    e.preventDefault();
    e.returnValue = "";
  }
});

// ----- State tampilan (tidak disimpan) -----
const ui = {
  view: "home",       // halaman aktif: "home" | "hist"
  homeTab: "last",    // tab di Beranda: last | wk | cat | bud
  query: "",          // kata kunci pencarian di Riwayat
  newId: 0,           // id transaksi baru (untuk animasi highlight)
  lastBalance: null,  // saldo terakhir yang dianimasikan
  firstRender: true,  // true sampai render pertama selesai
};
