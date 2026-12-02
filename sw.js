// MONE - Service worker (menyimpan file tampilan di cache supaya cepat dimuat)
// Setiap kali mengubah file CSS/JS, NAIKKAN angka versi di bawah (mone-v36 -> mone-v37),
// kalau tidak browser tetap memakai file lama dari cache.
const V = "mone-v39";
const FILES = [
  "./assets/css/base/variables.css",
  "./assets/css/base/reset.css",
  "./assets/css/base/animations.css",
  "./assets/css/base/utilities.css",
  "./assets/css/layout/shell.css",
  "./assets/css/components/buttons.css",
  "./assets/css/components/forms.css",
  "./assets/css/components/modal.css",
  "./assets/css/components/feedback.css",
  "./assets/css/components/transactions.css",
  "./assets/css/components/panels.css",
  "./assets/css/components/splash.css",
  "./assets/css/components/tutorial.css",
  "./assets/css/pages/home.css",
  "./assets/css/pages/history.css",
  "./assets/css/pages/auth.css",
  "./assets/css/layout/responsive.css",
  "./assets/js/config/constants.js",
  "./assets/js/core/helpers.js",
  "./assets/js/core/mascot.js",
  "./assets/js/core/api.js",
  "./assets/js/core/storage.js",
  "./assets/js/core/calc.js",
  "./assets/js/ui/components.js",
  "./assets/js/ui/modal.js",
  "./assets/js/ui/feedback.js",
  "./assets/js/ui/theme.js",
  "./assets/js/ui/tutorial.js",
  "./assets/js/pages/home.js",
  "./assets/js/pages/history.js",
  "./assets/js/pages/router.js",
  "./assets/js/forms/transaction.js",
  "./assets/js/forms/detail.js",
  "./assets/js/forms/budget.js",
  "./assets/js/forms/limit.js",
  "./assets/js/forms/backup.js",
  "./assets/js/main.js",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/maskable-512.png",
  "./assets/icons/apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  // Simpan satu per satu: kalau ada satu file yang hilang (404), file lain tetap
  // tersimpan dan service worker baru tetap aktif. addAll() akan gagal semua.
  e.waitUntil(
    caches
      .open(V)
      .then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Hanya file statis di folder assets/ yang di-cache.
// Halaman PHP (index, login, ...) dan api.php SELALU diambil dari server, karena isinya per pengguna.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.indexOf("/assets/") === -1) return;

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (cached) =>
        cached ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(V).then((c) => c.put(req, copy));
          }
          return res;
        })
    )
  );
});
