// MONE - Detail transaksi & hapus

function showDetail(id) {
  id = txId(id); // tombol di layar bisa masih memegang id sementara
  const x = S.tx.find((q) => q.id === id);
  if (!x) return;
  const fullDate = parseDate(x.d).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  openSheet(`<div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
      ${iconBubble(x.t, x.c, "big")}
      <div style="min-width:0">
        <div style="color:var(--mute);font-size:13px;font-weight:600">${x.c} · ${fullDate}</div>
        <div class="a ${x.t}" style="font-size:26px;font-weight:900">${x.t === "in" ? "+" : "-"}${formatRp(x.a)}</div>
      </div>
    </div>
    <div class="note ${x.n ? "" : "none"}">${esc(x.n) || "Tidak ada catatan"}</div>
    <div class="two"><button class="opt" id="de">Ubah</button><button class="opt" id="dx" style="color:var(--out)">Hapus</button></div>`);
  $("#de").onclick = () => openAddSheet(x);
  $("#dx").onclick = () => {
    closeSheet();
    removeTx(id);
  };
}

function removeTx(id) {
  id = txId(id);
  snapshot();
  S.tx = S.tx.filter((x) => x.id !== id);
  save();
  render();
  undoToast("Dihapus");
}
