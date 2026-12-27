const V = "mone-v44";
const FILES = ["./", "./index.html", "./css/style.css", "./js/app.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png"];

// Simpan semua file inti saat pertama kali dipasang.
// cache: "reload" = ambil langsung dari jaringan, jangan pakai HTTP cache browser
// (kalau tidak, file lama bisa ikut tersimpan di cache versi baru).
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(V)
      .then((c) => Promise.all(FILES.map((f) =>
        fetch(new Request(f, { cache: "reload" })).then((r) => {
          if (!r.ok) throw new Error("Gagal memuat " + f);
          return c.put(f, r);
        })
      )))
      .then(() => self.skipWaiting())
  );
});

// Hapus cache versi lama.
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  // Biarkan browser mengurus request ke domain lain.
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((r) => {
      if (r) return r;
      return fetch(req)
        .then((res) => {
          // Hanya simpan respons yang benar-benar berhasil.
          if (res.ok) {
            const c = res.clone();
            caches.open(V).then((x) => x.put(req, c));
          }
          return res;
        })
        .catch(() => (req.mode === "navigate" ? caches.match("./index.html") : Response.error()));
    })
  );
});
