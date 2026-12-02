// MONE - Titik masuk aplikasi: pasang event, splash, lalu render pertama

// Splash screen: tampil sebentar, bisa ditutup dengan klik
function initSplash() {
  const splash = $("#splash");
  if (!splash) return;
  $("#spm").innerHTML = mascot(0);
  let gone = false;
  const hide = () => {
    if (gone) return;
    gone = true;
    splash.classList.add("out");
    setTimeout(() => splash.remove(), 500);
  };
  splash.onclick = hide;
  setTimeout(hide, 2600);
}

// Service worker supaya bisa dipakai offline
function initServiceWorker() {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
}

// Tampilan kalau data gagal dimuat (data lama di server tetap aman karena penyimpanan belum aktif)
function showLoadError(err) {
  $("#app").classList.remove("swap");
  $("#app").innerHTML =
    '<div class="empty">' + mascot(4, "mas2") + "Data belum bisa dimuat.<br>" + esc(err.message) +
    '<br><button class="opt" style="margin-top:14px" onclick="location.reload()">Coba lagi</button></div>';
}

async function initApp() {
  // Maskot kecil di sidebar (desktop) / bar atas (HP)
  $("#mm").innerHTML = mascot(false, "mini", "0 4 100 100");

  // Navigasi (sidebar / menu bawah) & tombol catat
  $$(".side-nav .t").forEach((btn) => (btn.onclick = () => goTo(btn.dataset.v)));
  $("#addb").onclick = () => openAddSheet();
  $("#tut").onclick = openTutorial;

  initModal();
  initTheme();
  initSplash();
  initServiceWorker();

  // Render ulang saat tab browser kembali dibuka (tanggal bisa sudah berganti)
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && serverReady) render();
  });

  addEventListener("resize", fitBig);

  // Ambil data dari database, baru tampilkan
  try {
    await loadState();
  } catch (err) {
    return showLoadError(err);
  }
  render();
  maybeStartTutorial();
  setTimeout(() => $("#app").classList.remove("swap"), 700);
}

initApp();
