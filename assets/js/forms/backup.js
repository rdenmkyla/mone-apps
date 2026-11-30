// MONE - Hapus / reset data & cadangan (salin / pulihkan)

// Satu transaksi cadangan dianggap valid kalau semua kolom pentingnya benar
function isValidTx(x) {
  return (
    x &&
    (x.t === "in" || x.t === "out") &&
    Number.isFinite(x.a) && x.a > 0 &&
    typeof x.c === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(x.d) &&
    Number.isFinite(x.id)
  );
}

function openResetSheet() {
  const spentCount = S.tx.filter((x) => x.t === "out").length;
  const incomeCount = S.tx.length - spentCount;

  openSheet(`<h3>Hapus / reset</h3>
    <p style="color:var(--mute);font-size:13px;margin:-6px 0 14px">Salah pencet? Setelah dihapus masih bisa diurungkan.</p>
    <button class="opt" data-r="out">Hapus semua pengeluaran (${spentCount})</button>
    <button class="opt" data-r="in">Hapus semua pemasukan (${incomeCount})</button>
    <button class="opt" data-r="all" style="color:var(--out)">Reset semua (catatan + limit)</button>
    <h3 style="margin:26px 0 8px;font-size:15px">Cadangan data</h3>
    <p style="color:var(--mute);font-size:13px;margin-bottom:12px;line-height:1.45">Salin teks cadangan, simpan di catatan atau kirim ke diri sendiri. Tempel lagi di sini buat memulihkan.</p>
    <textarea id="bk" rows="3" placeholder="Tempel teks cadangan di sini" style="width:100%;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:14px;padding:12px;font-weight:600;font-size:12px;font-family:inherit;margin-bottom:12px;resize:none"></textarea>
    <div class="two"><button class="opt" id="bc">Salin</button><button class="opt" id="bp">Pulihkan</button></div>`);

  // Hapus data
  $$("#sh [data-r]").forEach((btn) => {
    btn.onclick = () => {
      const kind = btn.dataset.r;
      if (kind === "all" && !confirm("Reset semua? Catatan dan limit akan dikosongkan.")) return;
      snapshot();
      if (kind === "all") S = { tx: [], limit: null, budgets: S.budgets, theme: S.theme, hide: S.hide };
      else S.tx = S.tx.filter((x) => x.t !== kind);
      save();
      closeSheet();
      render();
      undoToast("Sudah dihapus");
    };
  });

  // Salin cadangan
  $("#bc").onclick = () => {
    const json = JSON.stringify({ tx: S.tx, limit: S.limit, budgets: S.budgets });
    const box = $("#bk");
    box.value = json;
    box.select();
    const fallback = () => showToast("Blok teks lalu tekan Ctrl+C");
    try {
      navigator.clipboard.writeText(json).then(() => showToast("Cadangan tersalin"), fallback);
    } catch (e) {
      fallback();
    }
  };

  // Pulihkan dari cadangan
  $("#bp").onclick = () => {
    try {
      const data = JSON.parse($("#bk").value);
      if (!Array.isArray(data.tx) || !data.tx.every(isValidTx)) throw 0;
      if (!confirm("Timpa data sekarang dengan cadangan ini?")) return;
      snapshot();
      S = { tx: data.tx, limit: data.limit || null, budgets: data.budgets || {}, theme: S.theme, hide: S.hide };
      save();
      closeSheet();
      render();
      undoToast("Data dipulihkan");
    } catch (e) {
      showToast("Teks cadangannya tidak valid");
    }
  };
}
