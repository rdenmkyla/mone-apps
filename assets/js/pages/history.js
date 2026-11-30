// MONE - Halaman Riwayat (semua catatan + pencarian)

const ICON_SEARCH =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" style="color:var(--mute);flex:none"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';

// Mengembalikan { html, balance } (balance selalu null di halaman ini)
function historyView() {
  const html = `<div class="page-history">
    <div class="hd"><h2>Semua catatan</h2><button class="lnk" onclick="openResetSheet()">Hapus / reset</button></div>
    <div class="sr">${ICON_SEARCH}<input id="sq" placeholder="Cari catatan, kategori, atau jumlah" value="${esc(ui.query)}" autocomplete="off"></div>
    <div id="hl">${txGrouped(filteredTx())}</div>
  </div>`;
  return { html, balance: null };
}

// Pasang pencarian langsung (dipanggil setelah halaman dirender)
function bindHistorySearch() {
  const input = $("#sq");
  if (!input) return;
  input.oninput = () => {
    ui.query = input.value;
    $("#hl").innerHTML = txGrouped(filteredTx());
  };
}
