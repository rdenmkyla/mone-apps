// MONE - Komponen tampilan yang dipakai di beberapa halaman

const emptyState = () =>
  `<div class="empty">${mascot(0, "mas2")}Belum ada catatan.<br>Tekan tombol + buat mulai!</div>`;

const emptyNote = (message) => `<div class="empty" style="padding:26px 0">${message}</div>`;

// Satu baris transaksi.
// withDelete: tampilkan tombol hapus | index: urutan (untuk animasi) | withDate: tampilkan tanggal
function txRow(x, withDelete, index, withDate) {
  const fresh = x.id === ui.newId ? " fresh" : "";
  const deleteBtn = withDelete
    ? `<button class="del" aria-label="Hapus" onclick="event.stopPropagation();removeTx(${x.id})">✕</button>`
    : "";
  return `<div class="row${fresh}" role="button" tabindex="0" onclick="showDetail(${x.id})" onkeydown="if(event.key==='Enter')showDetail(${x.id})" style="animation-delay:${index * 35}ms">
    ${iconBubble(x.t, x.c)}
    <div class="m"><b>${esc(x.n) || esc(x.c)}</b><small>${esc(x.c)}${withDate ? " · " + formatDate(x.d) : ""}</small></div>
    <div class="rt"><span class="a ${x.t}">${x.t === "in" ? "+" : "-"}${formatRp(x.a)}</span>${deleteBtn}</div>
  </div>`;
}

// Daftar sederhana (tanpa pengelompokan), dipakai di tab "Terakhir"
function txList(list) {
  return list.length ? list.map((x, i) => txRow(x, false, i, true)).join("") : emptyState();
}

// Daftar dikelompokkan per tanggal, dipakai di halaman Riwayat
function txGrouped(list) {
  if (!list.length) return ui.query.trim() ? `<div class="empty">Tidak ada yang cocok</div>` : emptyState();
  const t = today(), yesterday = daysAgo(1);
  let html = "", currentDate = "", index = 0;
  list.forEach((x) => {
    if (x.d !== currentDate) {
      currentDate = x.d;
      const spent = sumAmt(list.filter((q) => q.d === currentDate && q.t === "out"));
      const label =
        currentDate === t ? "Hari ini"
        : currentDate === yesterday ? "Kemarin"
        : parseDate(currentDate).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });
      html += `<div class="dh"><span>${label}</span><span>${spent ? "-" + formatRp(spent) : ""}</span></div>`;
    }
    html += txRow(x, true, Math.min(index++, 10), false);
  });
  return html;
}

// Transaksi terurut terbaru -> lama, disaring kata kunci pencarian
function filteredTx() {
  const all = S.tx.slice().sort(sortTx);
  const q = ui.query.trim().toLowerCase();
  const digits = q.replace(/\D/g, "");
  if (!q) return all;
  return all.filter(
    (x) =>
      (x.n || "").toLowerCase().includes(q) ||
      x.c.toLowerCase().includes(q) ||
      (digits && String(x.a).includes(digits))
  );
}

// Animasi isi: bar & grafik tumbuh dari 0 ke nilai akhir (atribut data-w / data-h)
function growBars(root) {
  root.querySelectorAll("[data-w],[data-h]").forEach((el) =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (el.dataset.w) el.style.width = el.dataset.w + "%";
        if (el.dataset.h) el.style.height = el.dataset.h + "%";
      })
    )
  );
}
