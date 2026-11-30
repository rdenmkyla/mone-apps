// MONE - Render halaman & navigasi (Beranda <-> Riwayat)

// Animasi angka saldo naik dari 0 ke nilai akhir
function animateBalance(value) {
  const el = $("#bn"), target = Math.abs(value), start = performance.now();
  (function step(now) {
    const k = Math.min(1, (now - start) / 600);
    el.textContent = (value < 0 ? "-" : "") + formatRp(target * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  })(start);
}

// Kecilkan huruf angka saldo sampai muat di kartunya (angka panjang / layar sempit)
function fitBig() {
  const el = $("#bn");
  if (!el) return;
  el.style.fontSize = "";
  let size = parseFloat(getComputedStyle(el).fontSize);
  while (el.scrollWidth > el.clientWidth && size > 14) {
    size -= 1;
    el.style.fontSize = size + "px";
  }
}

function render() {
  const { html, balance } = ui.view === "home" ? homeView() : historyView();
  $("#app").innerHTML = html;
  bindHistorySearch();
  fitBig();

  if (balance !== null && ui.lastBalance !== balance) animateBalance(balance);
  ui.lastBalance = balance;

  ui.firstRender = false;
  growBars($("#app"));
  ui.newId = 0;
}

function goTo(view) {
  ui.view = view;
  ui.query = "";
  $$(".side-nav .t").forEach((b) => b.classList.toggle("on", b.dataset.v === view));
  const app = $("#app");
  app.classList.add("swap");
  render();
  setTimeout(() => app.classList.remove("swap"), 700);
  scrollTo(0, 0);
}
