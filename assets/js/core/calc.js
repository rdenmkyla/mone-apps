// MONE - Hitungan periode, limit, dan peringatan

const sortTx = (a, b) => b.d.localeCompare(a.d) || b.id - a.id;

// Periode aktif: limit yang diatur pengguna, atau bulan berjalan
function currentPeriod() {
  if (S.limit) return S.limit;
  const n = new Date();
  return {
    amt: 0,
    start: toYmd(new Date(n.getFullYear(), n.getMonth(), 1)),
    end: toYmd(new Date(n.getFullYear(), n.getMonth() + 1, 0)),
  };
}

const inPeriod = (x, p) => x.d >= p.start && x.d <= p.end;

// Total hari periode & hari yang sudah berjalan sampai tanggal t
function periodDays(p, t) {
  const total = Math.round((parseDate(p.end) - parseDate(p.start)) / DAY_MS) + 1;
  const elapsed = Math.max(1, Math.min(total, Math.round((parseDate(t) - parseDate(p.start)) / DAY_MS) + 1));
  return { total, elapsed };
}

// Level limit: 0 aman, 1 hati-hati, 2 menipis, 3 hampir habis, 4 melebihi limit
function limitLevel(p, out, t = today()) {
  const left = p.amt - out;
  if (left < 0) return 4;
  if (t < p.start || t > p.end) return 0;
  const { total, elapsed } = periodDays(p, t);
  const pctLeft = (left / p.amt) * 100;
  return pctLeft <= 10 ? 3 : pctLeft <= 25 ? 2 : pctLeft <= 50 || (out / elapsed) * total > p.amt ? 1 : 0;
}

// Level limit saat ini berdasarkan semua transaksi
function currentLevel() {
  const p = S.limit;
  if (!p) return 0;
  const out = sumAmt(S.tx.filter((x) => x.t === "out" && inPeriod(x, p)));
  return limitLevel(p, out, today());
}

// Peringatan anggaran kategori (dipakai setelah menyimpan pengeluaran)
function categoryWarning(type, category) {
  if (type !== "out") return "";
  const budget = (S.budgets || {})[category];
  if (!budget) return "";
  const p = currentPeriod();
  const spent = sumAmt(S.tx.filter((x) => x.t === "out" && x.c === category && inPeriod(x, p)));
  if (spent > budget) return "Anggaran " + category + " kelewat nih";
  return spent >= budget * 0.8 ? "Anggaran " + category + " hampir habis" : "";
}
