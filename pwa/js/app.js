// MONE - Manage Our Needs Easily

// ===== Kategori (+ migrasi kategori lama) =====
const CK = { out: ["Makan", "Jajan", "Transport", "Belanja", "Tagihan", "Hiburan", "Kesehatan", "Pendidikan", "Rumah", "Lainnya"], in: ["Gaji", "Freelance", "Usaha", "Bonus", "Investasi", "Penjualan", "Hadiah", "Uang saku", "Cashback", "Lainnya"] };
const IC = {
  out: {
    Makan: '<path d="M5 3v6a2 2 0 0 0 4 0V3M7 11v10M15 3v18M15 3c3 1.5 4 4.5 4 8h-4"/>',
    Jajan: '<path d="M6 8h12l-1.5 12h-9L6 8Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2M10 3l1 3"/>',
    Transport: '<path d="M5 16V9l2-4h10l2 4v7M3 16h18v3H3zM7 16v3M17 16v3M7 11h10"/>',
    Belanja: '<path d="M5 8h14l-1 12H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2"/>',
    Tagihan: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6M9 16h4"/>',
    Hiburan: '<rect x="3" y="5" width="18" height="14" rx="3"/><play points="10 9 16 12 10 15 10 9"/>',
    Kesehatan: '<path d="M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10Z"/><path d="M12 8v4M10 10h4"/>',
    Pendidikan: '<path d="M3 6l9-3 9 3-9 3-9-3ZM6 8v6c2 2 4 3 6 3s4-1 6-3V8M21 6v6"/>',
    Rumah: '<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
    Lainnya: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>'
  },
  in: {
    Gaji: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M12 11v2"/>',
    Freelance: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 19h20M9 19l1-4h4l1 4"/>',
    Usaha: '<path d="M4 10V5h16v5M3 10h18l-1 10H4L3 10ZM8 10v3a4 4 0 0 0 8 0v-3"/>',
    Bonus: '<path d="M4 9h16v12H4zM2 5h20v4H2zM12 5v16M12 5C9 1 5 2 6 4.5 6.8 6 10 5 12 5ZM12 5c3-4 7-3 6-.5C17.2 6 14 5 12 5Z"/>',
    Investasi: '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
    Penjualan: '<path d="M20 12l-8 8-9-9V4h7l10 8ZM7.5 7.5h.01"/>',
    Hadiah: '<path d="M4 9h16v12H4zM2 5h20v4H2zM12 5v16M12 5C9 1 5 2 6 4.5 6.8 6 10 5 12 5ZM12 5c3-4 7-3 6-.5C17.2 6 14 5 12 5Z"/>',
    "Uang saku": '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18M16 14h2"/>',
    Cashback: '<path d="M4 8a8 8 0 0 1 14-2M20 16a8 8 0 0 1-14 2M18 2v5h-5M6 22v-5h5"/>',
    Lainnya: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>'
  }
};
const ic = (t, c) => {
  const p = (IC[t] || {})[c] || '<path d="M20 12l-8 8-9-9V4h7l10 8ZM7.5 7.5h.01"/>';
  return '<svg class="cin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
}, col = (t, c) => (CC[t] || {})[c] || PAL[[...String(c)].reduce((a, h) => a + h.charCodeAt(0), 0) % PAL.length];
const CC = { out: { Makan: "#FF9F43", Jajan: "#FF6BA8", Transport: "#4DA3FF", Belanja: "#E879F9", Tagihan: "#FACC15", Hiburan: "#FB7185", Kesehatan: "#34D399", Pendidikan: "#2DD4BF", Rumah: "#A78BFA", Lainnya: "#9CA3AF" }, in: { Gaji: "#38D9F5", Freelance: "#60A5FA", Usaha: "#FFC83D", Bonus: "#A78BFA", Investasi: "#34D399", Penjualan: "#FB923C", Hadiah: "#FF9EB8", "Uang saku": "#5EEAA8", Cashback: "#F472B6", Lainnya: "#9CA3AF" } };
// ===== Helper: format uang, tanggal, maskot =====
const PAL = ["#FF9F43", "#4DA3FF", "#E879F9", "#34D399", "#FB7185", "#A78BFA", "#2DD4BF", "#FACC15"];
const _oldcol = (t, c) => (CC[t] || {})[c] || PAL[[...String(c)].reduce((a, h) => a + h.charCodeAt(0), 0) % PAL.length];
const bub = (t, c, z) => `<span class="ic ${z || ""}" style="background:${col(t, c)}2e">${ic(t, c)}</span>`;
const esc = (v) => String(v || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const rp = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");
const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const today = () => ymd(new Date()), D = (s) => new Date(s + "T00:00:00"), fd = (s) => D(s).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
const greet = () => {
  const h = (new Date()).getHours();
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";
};
const mascot = (a) => {
  const m = a === true ? 4 : +a || 0;
  return `<svg class="mas" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="58" r="34" fill="#fff" stroke="#2B2200" stroke-width="3"/><path d="M50 25V13" fill="none" stroke="#2B2200" stroke-width="3" stroke-linecap="round"/><path d="M50 15Q58 4 69 9Q63 21 50 15Z" fill="#5EEAA8" stroke="#2B2200" stroke-width="2.6" stroke-linejoin="round"/><path d="M50 18Q42 9 33 13Q38 22 50 18Z" fill="#5EEAA8" stroke="#2B2200" stroke-width="2.6" stroke-linejoin="round"/><ellipse class="eye" cx="40" cy="58" rx="4" ry="5.5" fill="#2B2200"/><ellipse class="eye" cx="60" cy="58" rx="4" ry="5.5" fill="#2B2200"/><circle cx="33" cy="68" r="4.5" fill="#FF9EB8" opacity=".85"/><circle cx="67" cy="68" r="4.5" fill="#FF9EB8" opacity=".85"/><path d="${["M42 69 Q50 78 58 69", "M43 72 L57 72", "M42 75 Q50 68 58 75", "M42 76 Q50 66 58 76", "M42 76 Q50 66 58 76"][m]}" fill="none" stroke="#2B2200" stroke-width="3" stroke-linecap="round"/>${m >= 2 ? '<path d="M76 40q5 7 0 10q-5-3 0-10z" fill="#7CC4FF"/>' : ""}</svg>`;
};
// ===== State & penyimpanan (localStorage) =====
let S = { tx: [], limit: null };
try {
  const r = localStorage.getItem("raden.v1") || localStorage.getItem("kantong.v1");
  if (r) S = JSON.parse(r);
} catch (e) {
}
const cln = (c) => String(c == null ? "" : c).replace(/[<>&"'`]/g, "").trim().slice(0, 20);
function norm() {
  if (!S || typeof S !== "object" || Array.isArray(S)) S = { tx: [], limit: null };
  S.tx = (Array.isArray(S.tx) ? S.tx : []).filter((x) => x && (x.t === "in" || x.t === "out") && +x.a > 0 && /^\d{4}-\d\d-\d\d$/.test(x.d)).map((x, i) => ({ ...x, a: +x.a, c: cln(x.c) || "Lainnya", id: +x.id || Date.now() + i }));
  S.budgets = S.budgets && typeof S.budgets === "object" ? S.budgets : {};
  const z = S.xc && typeof S.xc === "object" ? S.xc : {}, f = (a) => (Array.isArray(a) ? a : []).map(cln).filter(Boolean);
  S.xc = { out: f(z.out), in: f(z.in) };
  if (S.limit && typeof S.limit === "object" && S.limit.amt > 0) {
    const l = S.limit, ok = (s, e) => /^\d{4}-\d\d-\d\d$/.test(s || "") && /^\d{4}-\d\d-\d\d$/.test(e || "") && s <= e;
    if (l.recur === "m" || l.recur === "w") S.limit = { amt: +l.amt || 0, recur: l.recur };
    else if (ok(l.start, l.end)) {
      // Limit lama yang pas satu bulan kalender / satu minggu (Sen–Min) otomatis dianggap berulang.
      const ms = monthRange(D(l.start)), ws = weekRange(D(l.start));
      if (l.start === ms.start && l.end === ms.end) S.limit = { amt: +l.amt || 0, recur: "m" };
      else if (l.start === ws.start && l.end === ws.end) S.limit = { amt: +l.amt || 0, recur: "w" };
      else S.limit = { amt: +l.amt || 0, start: l.start, end: l.end, recur: "" };
    } else S.limit = null;
  } else S.limit = null;
  // Rencana beli: uang tersedia (manual) + daftar barang, urut sesuai daftar pengguna.
  const pl = S.plan && typeof S.plan === "object" && !Array.isArray(S.plan) ? S.plan : {};
  const mv = pl.money, moneyOk = typeof mv === "number" ? Number.isFinite(mv) : typeof mv === "string" && mv.trim() !== "" && Number.isFinite(+mv);
  const pPrio = ["wajib", "penting", "pengen"];
  S.plan = {
    money: moneyOk ? Math.min(999999999999, Math.max(0, Math.floor(+mv))) : null,
    items: (Array.isArray(pl.items) ? pl.items : []).filter((x) => x && typeof x === "object").map((x, i) => {
      const name = String(x.name == null ? "" : x.name).replace(/\s+/g, " ").trim().slice(0, 40);
      return {
        id: Number.isFinite(+x.id) && +x.id > 0 ? +x.id : Date.now() + i,
        name,
        price: Math.min(999999999999, Math.max(0, Math.floor(+x.price || 0))),
        prio: pPrio.includes(x.prio) ? x.prio : "pengen",
        monthly: !!x.monthly,
        auto: !!x.auto,
        cat: cln(x.cat) || "Belanja",
        done: !!x.done,
        txId: x.txId != null && Number.isFinite(+x.txId) ? +x.txId : null,
      };
    }).filter((x) => x.name && x.price > 0),
  };
}
norm();
const CL = (t) => CK[t].concat((S.xc || {})[t] || []).filter((c, i, a) => a.indexOf(c) === i);
(function() {
  const R = { out: { Kos: "Rumah", Kuliah: "Pendidikan" }, in: { "Part-time": "Gaji", Beasiswa: "Hadiah" } };
  try {
    (S.tx || []).forEach((x) => {
      const m = (R[x.t] || {})[x.c];
      if (m) x.c = m;
    });
    if (S.budgets) {
      const b = {};
      Object.keys(S.budgets).forEach((k) => {
        const n = R.out[k] || k;
        b[n] = (b[n] || 0) + S.budgets[k];
      });
      S.budgets = b;
    }
  } catch (e) {
  }
})();
let saveWarned = 0;
const save = () => {
  try {
    localStorage.setItem("raden.v1", JSON.stringify(S));
  } catch (e) {
    if (Date.now() - saveWarned > 5000) {
      saveWarned = Date.now();
      toast("Gagal menyimpan: ruang penyimpanan penuh");
    }
  }
};
// Sinkron antar-tab: kalau tab lain menyimpan perubahan, tab ini ikut memuat data terbaru.
addEventListener("storage", (e) => {
  if (e.key !== "raden.v1" || !e.newValue) return;
  try {
    const n = JSON.parse(e.newValue);
    if (!n || typeof n !== "object" || Array.isArray(n)) return;
    S = n;
    norm();
    applyTheme();
    if (!S.pin) {
      const l = $("#lkp");
      if (l) l.remove();
    }
    render();
    toast("Data diperbarui dari tab lain");
  } catch (err) {
  }
});
let rmo = 0, newId = 0, hv = "last", qv = "", view = "home", ty = "out", cat = "Makan", amt = 0, U = null, tm, lastBig = null, hlim = 50, htype = "all", hmon = "";
let planPrev, lastBadge, cheerOnce = false, pFresh = 0, cuRaf = 0; // animasi: uang sebelumnya, badge, perayaan, baris baru
const $ = (s) => document.querySelector(s);
const RM = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
// Logo MONE: tumpukan koin (uang) + tunas (tumbuh)
const LOGO = '<svg class="lg" viewBox="0 6.9 100 100" aria-hidden="true"><path d="M24 78v8a26 8 0 0 0 52 0v-8" fill="#F2B705" stroke="#2B2200" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="78" rx="26" ry="8" fill="#FFF4C2" stroke="#2B2200" stroke-width="3"/><path d="M24 65v8a26 8 0 0 0 52 0v-8" fill="#F2B705" stroke="#2B2200" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="65" rx="26" ry="8" fill="#FFF4C2" stroke="#2B2200" stroke-width="3"/><path d="M24 52v8a26 8 0 0 0 52 0v-8" fill="#F2B705" stroke="#2B2200" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="52" rx="26" ry="8" fill="#FFF4C2" stroke="#2B2200" stroke-width="3"/><ellipse cx="50" cy="52" rx="15" ry="4.2" fill="none" stroke="#E0A800" stroke-width="2.2"/><path d="M50 52V31" fill="none" stroke="#2B2200" stroke-width="4" stroke-linecap="round"/><path d="M50 37Q62 17 84 21Q78 43 50 37Z" fill="#5EEAA8" stroke="#2B2200" stroke-width="3.2" stroke-linejoin="round"/><path d="M50 43Q38 25 17 29Q23 47 50 43Z" fill="#5EEAA8" stroke="#2B2200" stroke-width="3.2" stroke-linejoin="round"/></svg>';
$("#mm").innerHTML = LOGO.replace('class="lg"', 'class="mini"');
const fl = () => {
  const q = qv.trim().toLowerCase(), dg = q.replace(/\D/g, "");
  return S.tx.filter((x) =>
    (htype === "all" || x.t === htype) &&
    (!hmon || x.d.slice(0, 7) === hmon) &&
    (!q || (x.n || "").toLowerCase().includes(q) || x.c.toLowerCase().includes(q) || (dg && String(x.a).includes(dg)))
  ).sort(srt);
};
// ===== Hitungan periode, daftar & riwayat =====
function catWarn() {
  if (ty !== "out") return "";
  const b = (S.budgets || {})[cat];
  if (!b) return "";
  const p = period(), sp = S.tx.filter((x) => x.t === "out" && x.c === cat && x.d >= p.start && x.d <= p.end).reduce((a, x) => a + x.a, 0);
  return sp > b ? "Anggaran " + cat + " kelewat nih" : sp >= b * 0.8 ? "Anggaran " + cat + " hampir habis" : "";
}
const srt = (a, b) => b.d.localeCompare(a.d) || b.id - a.id;
function monthRange(n) {
  return { start: ymd(new Date(n.getFullYear(), n.getMonth(), 1)), end: ymd(new Date(n.getFullYear(), n.getMonth() + 1, 0)) };
}
function weekRange(n) {
  const a = new Date(n.getFullYear(), n.getMonth(), n.getDate() - (n.getDay() + 6) % 7), z = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6);
  return { start: ymd(a), end: ymd(z) };
}
function period() {
  const L = S.limit, n = new Date();
  if (L && L.recur === "m") return { amt: L.amt, ...monthRange(n) };
  if (L && L.recur === "w") return { amt: L.amt, ...weekRange(n) };
  if (L) return L;
  return { amt: 0, ...monthRange(n) };
}
function row(x, del, k, dt) {
  return `<div class="row${x.id === newId ? " fresh" : ""}" style="animation-delay:${k * 35}ms"><button type="button" class="rmain" onclick="detail(${x.id})">${bub(x.t, x.c)}<span class="m"><b>${esc(x.n) || x.c}</b><small>${x.n ? x.c + (dt ? " · " + fd(x.d) : "") : dt ? fd(x.d) : x.t === "in" ? "Pemasukan" : "Pengeluaran"}</small></span><span class="a ${x.t}">${x.t === "in" ? "+" : "-"}${rp(x.a)}</span></button>${del ? `<button type="button" class="del" aria-label="Hapus ${esc(x.n) || x.c}" onclick="rm(${x.id})">✕</button>` : ""}</div>`;
}
const empty = () => `<div class="empty">${mascot().replace('class="mas"', 'class="mas2"')}Belum ada catatan.<br>Tekan + buat mulai!</div>`;
function list(a) {
  return a.length ? a.map((x, k) => row(x, 0, k, 1)).join("") : empty();
}
function grouped(a) {
  if (!a.length) return (qv.trim() || htype !== "all" || hmon) ? `<div class="empty">Tidak ada yang cocok</div>` : empty();
  const t = today(), y = ymd(new Date(Date.now() - 864e5));
  let h = "", cur = "", k = 0;
  a.forEach((x) => {
    if (x.d !== cur) {
      cur = x.d;
      const o = a.filter((q) => q.d === cur && q.t === "out").reduce((s, q) => s + q.a, 0);
      h += `<div class="dh"><span>${cur === t ? "Hari ini" : cur === y ? "Kemarin" : D(cur).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })}</span><span>${o ? "-" + rp(o) : ""}</span></div>`;
    }
    h += row(x, 1, Math.min(k++, 10), 0);
  });
  return h;
}
function histHTML() {
  const a = fl(), n = Math.min(hlim, a.length);
  let h = grouped(a.slice(0, n));
  if (a.length > n) h += `<button class="lnk more" onclick="moreHist()">Muat lagi (${a.length - n}) →</button>`;
  return h;
}
function moreHist() {
  hlim += 50;
  const el = $("#hl");
  if (el) el.innerHTML = histHTML();
}
// ===== Filter riwayat =====
function filterSheet() {
  let t = htype, m = hmon;
  const months = [...new Set(S.tx.map((x) => x.d.slice(0, 7)))].sort().reverse();
  const mbtn = (v, l) => `<button class="chip${m === v ? " on" : ""}" data-m="${v}">${l}</button>`;
  open(`<h3>Filter catatan</h3><p class="sub">Pilih jenis dan bulan yang mau ditampilkan.</p>
  <p class="fl">Jenis</p><div class="chips" id="ft">${[["all", "Semua"], ["in", "Masuk"], ["out", "Keluar"]].map(([v, l]) => `<button class="chip${t === v ? " on" : ""}" data-t="${v}">${l}</button>`).join("")}</div>
  <p class="fl">Bulan</p><div class="chips" id="fm">${mbtn("", "Semua bulan")}${months.map((x) => mbtn(x, D(x + "-01").toLocaleDateString("id-ID", { month: "short", year: "numeric" }))).join("")}</div>
  <button type="button" class="lnk more" id="fr">Reset filter</button>
  <button class="save" id="fa">Terapkan</button>`);
  const pick = (box, attr, val) => document.querySelectorAll(box + " .chip").forEach((b) => b.classList.toggle("on", b.dataset[attr] === val));
  $("#ft").onclick = (e) => {
    const b = e.target.closest("[data-t]");
    if (!b) return;
    t = b.dataset.t;
    pick("#ft", "t", t);
  };
  $("#fm").onclick = (e) => {
    const b = e.target.closest("[data-m]");
    if (!b) return;
    m = b.dataset.m;
    pick("#fm", "m", m);
  };
  $("#fr").onclick = () => {
    t = "all";
    m = "";
    pick("#ft", "t", t);
    pick("#fm", "m", m);
  };
  $("#fa").onclick = () => {
    htype = t;
    hmon = m;
    hlim = 50;
    close();
    render();
  };
}
function setTab(k) {
  hv = k;
  document.querySelectorAll(".tabs .chip").forEach((b) => b.classList.toggle("on", b.dataset.k === k));
  $("#pn").className = k === "cat" || k === "bud" || k === "rec" ? "card" : "";
  const pn = $("#pn");
  pn.classList.add("swap");
  pn.innerHTML = panel(k);
  grow(pn);
  setTimeout(() => pn.classList.remove("swap"), 600);
}
function panel(k) {
  const p = period(), t = today(), tx = S.tx.filter((x) => x.d >= p.start && x.d <= p.end && x.t === "out"), out = tx.reduce((a2, x) => a2 + x.a, 0);
  const bc = {};
  tx.forEach((x) => bc[x.c] = (bc[x.c] || 0) + x.a);
  const en = Object.entries(bc).sort((a2, b) => b[1] - a2[1]);
  const none = (m) => `<div class="empty" style="padding:26px 0">${m}</div>`;
  if (k === "wk") {
    const dys = [...Array(7)].map((_, i) => ymd(new Date(Date.now() - (6 - i) * 864e5))), pv = [...Array(7)].map((_, i) => ymd(new Date(Date.now() - (13 - i) * 864e5)));
    const sm = (d) => S.tx.filter((x) => x.t === "out" && x.d === d).reduce((a2, x) => a2 + x.a, 0), vs = dys.map(sm), tot7 = vs.reduce((a2, b) => a2 + b, 0), prev7 = pv.map(sm).reduce((a2, b) => a2 + b, 0), mx = Math.max(...vs, 1);
    if (!tot7 && !prev7) return none("Belum ada pengeluaran 7 hari ini");
    return `<div class="tr">${dys.map((d, i) => `<div class="tc ${d === t ? "td" : ""}"><div class="tb"><i style="height:0;opacity:${vs[i] ? 1 : 0.25};background:${d === t ? "var(--acc)" : "var(--out)"}" data-h="${vs[i] ? Math.max(8, vs[i] / mx * 100) : 0}"></i></div><span>${["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"][D(d).getDay()]}</span></div>`).join("")}</div><p class="trs">Total ${rp(tot7)} · rata-rata ${rp(tot7 / 7)}/hari${prev7 ? ` · ${tot7 <= prev7 ? "↓" : "↑"} ${Math.abs(Math.round((tot7 - prev7) / prev7 * 100))}%` : ""}</p>`;
  }
  if (k === "rec") {
    const n = new Date(), m = new Date(n.getFullYear(), n.getMonth() + rmo, 1), pm = new Date(m.getFullYear(), m.getMonth() - 1, 1);
    const rg = (d) => [ymd(d), ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0))], sm = (r, t) => S.tx.filter((x) => x.t === t && x.d >= r[0] && x.d <= r[1]);
    const r0 = rg(m), o = sm(r0, "out"), so = o.reduce((a2, x) => a2 + x.a, 0), si = sm(r0, "in").reduce((a2, x) => a2 + x.a, 0), po = sm(rg(pm), "out").reduce((a2, x) => a2 + x.a, 0);
    const bc2 = {};
    o.forEach((x) => bc2[x.c] = (bc2[x.c] || 0) + x.a);
    const top = Object.entries(bc2).sort((a2, b) => b[1] - a2[1]).slice(0, 3), sel = si - so;
    return `<div class="rcn"><button onclick="recGo(-1)" aria-label="Bulan sebelumnya">‹</button><b>${m.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</b><button onclick="recGo(1)" aria-label="Bulan berikutnya" ${rmo >= 0 ? "disabled" : ""}>›</button></div>
    <div class="rr"><span>Masuk</span><span class="cv in">${rp(si)}</span></div><div class="rr"><span>Keluar</span><span class="cv out">${rp(so)}</span></div><div class="rr"><span>Selisih</span><span class="cv ${sel < 0 ? "out" : "in"}">${sel < 0 ? "-" : "+"}${rp(Math.abs(sel))}</span></div>
    <p class="trs">${po ? `Pengeluaran ${so <= po ? "turun" : "naik"} ${Math.abs(Math.round((so - po) / po * 100))}% dibanding bulan lalu` : "Belum ada data bulan sebelumnya"}</p>${top.length ? '<p class="fl">Terbanyak</p>' + top.map(([c, v]) => `<div class="cr"><span class="dot" style="background:${col("out", c)}"></span><span>${ic("out", c)} ${c}</span><span class="cv">${rp(v)}</span><span class="cp">${Math.round(v / so * 100)}%</span></div>`).join("") : ""}`;
  }
  if (k === "cat") {
    if (!en.length) return none("Belum ada pengeluaran di periode ini");
    return `<div class="cb">${en.map(([c, v]) => `<i style="flex:${v};background:${col("out", c)}"></i>`).join("")}</div>` + en.slice(0, 5).map(([c, v]) => `<div class="cr"><span class="dot" style="background:${col("out", c)}"></span><span>${ic("out", c)} ${c}</span><span class="cv">${rp(v)}</span><span class="cp">${Math.round(v / out * 100)}%</span></div>`).join("");
  }
  if (k === "bud") {
    const bd = S.budgets || {}, bk = CL("out").filter((c) => bd[c] > 0);
    if (!bk.length) return none(`Belum ada anggaran per kategori.<br><button class="chip" style="margin-top:14px" onclick="budSheet()">Atur anggaran</button>`);
    return bk.map((c) => {
      const sp = bc[c] || 0, pc = sp / bd[c] * 100, kc = pc > 100 ? "var(--out)" : pc >= 80 ? "#FFA94D" : col("out", c);
      return `<div class="bgt"><div class="bt"><span>${ic("out", c)} ${c}</span><span>${rp(sp)} / ${rp(bd[c])}</span></div><div class="bb"><i style="width:0;background:${kc}" data-w="${Math.min(100, pc)}"></i></div></div>`;
    }).join("") + `<button class="lnk more" onclick="budSheet()">Ubah anggaran</button>`;
  }
  const a = S.tx.slice().sort(srt);
  return list(a.slice(0, 5)) + (a.length > 5 ? `<button class="lnk more" onclick="go('hist')">Lihat semua →</button>` : "");
}
function recGo(d) {
  rmo = Math.min(0, rmo + d);
  setTab("rec");
}
function grow(r) {
  r.querySelectorAll("[data-w],[data-h]").forEach((i) => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (i.dataset.w) i.style.width = i.dataset.w + "%";
    if (i.dataset.h) i.style.height = i.dataset.h + "%";
  })));
}
const EYE1 = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE0 = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><path d="M4 4l16 16"/></svg>';
function toggleHide() {
  S.hide = !S.hide;
  save();
  render();
}
// Perkecil font angka panjang supaya tidak meluap di layar kecil
const fz = (s) => s.length > 14 ? "font-size:clamp(11px,3.5vw,13px)" : s.length > 12 ? "font-size:clamp(12px,3.9vw,15px)" : "";
// ===== Rencana beli & saran (offline, aturan tetap) =====
const PLPR = [["wajib", "Wajib"], ["penting", "Penting"], ["pengen", "Pengen"]];
function newPlanId() {
  let id = Date.now();
  while (S.plan.items.some((x) => x.id === id)) id++;
  return id;
}
function newTxId() {
  let id = Date.now();
  while (S.tx.some((x) => x.id === id)) id++;
  return id;
}
// Inti perhitungan: urut prioritas Wajib -> Penting -> Pengen, dalam prioritas sama ikut urutan daftar.
function saran() {
  const P = S.plan, ready = typeof P.money === "number" && Number.isFinite(P.money), money = ready ? P.money : 0;
  const items = P.items.filter((x) => !x.done).map((x) => ({ ...x, status: null, short: 0 }));
  let rem = money;
  if (ready) PLPR.forEach(([p]) => {
    items.filter((x) => x.prio === p).forEach((x) => {
      if (x.price <= rem) {
        x.status = "beli";
        rem -= x.price;
      } else {
        x.status = x.prio === "pengen" ? "skip" : "tunda";
        x.short = x.price - rem;
      }
    });
  });
  const beli = items.filter((x) => x.status === "beli"), belum = items.filter((x) => x.status && x.status !== "beli");
  const totalBuy = beli.reduce((a, x) => a + x.price, 0), totalUnbought = belum.reduce((a, x) => a + x.price, 0);
  const remaining = ready ? money - totalBuy : 0;
  return {
    ready, money, items, byId: new Map(items.map((x) => [x.id, x])),
    totalItems: P.items.length,
    totalAll: items.reduce((a, x) => a + x.price, 0),
    totalBuy, remaining, totalUnbought,
    totalShort: ready ? Math.max(0, totalUnbought - remaining) : 0,
    monthlyBuy: beli.filter((x) => x.monthly).reduce((a, x) => a + x.price, 0),
    wajibUncovered: ready && items.some((x) => x.prio === "wajib" && x.status !== "beli"),
    allBought: ready && items.length > 0 && belum.length === 0,
  };
}
// Teks saran bergaya teman; semua nama barang di-escape.
function saranTeks(a) {
  const H = (t) => `<span class="plh">${t}</span>`;
  const nm = (arr) => arr.slice(0, 3).map((x) => esc(x.name)).join(", ") + (arr.length > 3 ? `, dan ${arr.length - 3} lainnya` : "");
  const nmShort = (arr) => arr.slice(0, 3).map((x) => `${esc(x.name)} (kurang ${H(rp(x.short))})`).join(", ") + (arr.length > 3 ? `, dan ${arr.length - 3} lainnya` : "");
  if (!a.ready) return a.items.length ? "Uang tersedia belum kamu isi nih. Isi dulu ya, biar aku bisa hitung." : "Isi uang tersedia dulu, terus tulis barang yang lagi kepikiran. Nanti aku bantu bagi-bagi buat kamu.";
  const rdy = `Uang tersedia ${H(rp(a.money))}, aku hitung ya.`;
  if (!a.items.length) return a.totalItems ? `${rdy} Semua barang di daftar sudah kamu tandai dibeli. Tambah barang baru kalau ada yang lagi kepikiran.` : `${rdy} Daftar barang kamu masih kosong. Tambahin barang yang lagi kepikiran, nanti aku cek mana yang kebeli.`;
  const beli = a.items.filter((x) => x.status === "beli"), belum = a.items.filter((x) => x.status !== "beli");
  let t = rdy + " ";
  if (a.wajibUncovered) {
    const wb = belum.filter((x) => x.prio === "wajib");
    t += `Waduh, uang kamu belum cukup buat semua yang wajib: ${nmShort(wb)}. `;
    if (beli.length) t += `Yang masih kebeli buat kamu: ${nm(beli)} — total ${H(rp(a.totalBuy))}, sisa ${H(rp(a.remaining))}. `;
    else t += "Belum ada yang kebeli dulu. ";
    if (belum.some((x) => x.prio !== "wajib")) t += "Tahan dulu yang lain ya. ";
  } else if (!belum.length) {
    t += `Aman! Semua yang ada di daftar kebeli, total ${H(rp(a.totalBuy))}. Sisa ${H(rp(a.remaining))} buat kamu jaga-jaga. `;
  } else {
    if (beli.length) t += `Yang kebeli sekarang buat kamu: ${nm(beli)} — total ${H(rp(a.totalBuy))}, sisa ${H(rp(a.remaining))}. `;
    else t += `Belum ada yang kebeli sekarang — sisa ${H(rp(a.remaining))}. `;
    t += `Yang belum kebeli: ${nmShort(belum)}. `;
    if (belum.some((x) => x.status === "skip")) t += "Yang cuma pengen mending skip dulu deh. ";
  }
  if (belum.length) t += `Total kurang ${H(rp(a.totalShort))} buat beli semua. `;
  if (a.monthlyBuy > 0) t += `Ada ${H(rp(a.monthlyBuy) + "/bulan")} yang ikut masuk hitungan ya. `;
  return t.trim();
}
function planRow(x, a, d) {
  const st = a && a.status; // status & kurang ada di salinan hasil saran(), bukan di item asli
  const cap = st === "beli" ? '<span class="plst ok">Beli sekarang</span>' : st === "tunda" ? '<span class="plst warn">Tunda dulu</span>' : st === "skip" ? '<span class="plst skip">Skip dulu</span>' : "";
  const why = a && st && st !== "beli" ? `<span class="plwhy">kurang ${rp(a.short)}</span>` : "";
  const cls = "plr" + (d != null ? " rin" : "") + (pFresh === x.id ? " prised" : "");
  return `<div class="${cls}"${d != null ? ` style="--d:${d}ms"` : ""} data-id="${x.id}">
    <input type="checkbox" class="plcb" id="plc${x.id}" onchange="toggleBought(${x.id}, this.checked)" aria-label="Tandai ${esc(x.name)} sudah dibeli">
    <button type="button" class="plbody" onclick="itemSheet(${x.id})" aria-label="Ubah ${esc(x.name)}">
      <span class="pltop"><span class="pln">${esc(x.name)}</span>${x.monthly ? '<span class="pltag">tiap bulan</span>' : ""}${cap}</span>
      <span class="plmeta"><b>${rp(x.price)}</b>${why}</span>
    </button>
  </div>`;
}
function planDoneRow(x, d) {
  const cls = "plr done" + (d != null ? " rin" : "") + (pFresh === x.id ? " prised" : "");
  return `<div class="${cls}"${d != null ? ` style="--d:${d}ms"` : ""} data-id="${x.id}">
    <input type="checkbox" class="plcb" id="plc${x.id}" checked onchange="toggleBought(${x.id}, this.checked)" aria-label="Batalkan centang ${esc(x.name)}">
    <button type="button" class="plbody" onclick="itemSheet(${x.id})" aria-label="Kelola ${esc(x.name)}">
      <span class="pltop"><span class="pln">${esc(x.name)}</span>${x.monthly ? '<span class="pltag">tiap bulan</span>' : ""}</span>
      <span class="plmeta"><b>${rp(x.price)}</b><span>sudah dibeli</span></span>
    </button>
  </div>`;
}
function planHTML() {
  const P = S.plan, a = saran(), cheer = cheerOnce;
  cheerOnce = false;
  const actN = P.items.filter((x) => !x.done).length;
  let h = `<div class="plhd rin" style="--d:0ms"><h2>Rencana</h2><span class="plhsp">${actN ? actN + " barang aktif" : ""}</span></div>`;
  h += `<section class="plm rin" style="--d:30ms"><div><p class="plcap">Uang tersedia</p><div class="plmoney${P.money === null ? " none" : ""}" id="plmoney">${P.money === null ? "Belum diisi" : rp(P.money)}</div></div><button type="button" class="plub" onclick="moneySheet()">Ubah</button></section>`;
  h += `<section class="plchat${cheer ? " cheer" : ""} rin" style="--d:60ms" aria-label="Saran MONE"><div class="plch">${mascot().replace('class="mas"', 'class="mas3"')}<b>MONE</b></div><p id="pladvice">${saranTeks(a)}</p></section>`;
  h += `<button type="button" class="bk pladd rin" style="--d:90ms" onclick="itemSheet()">+ Tambah barang</button>`;
  let si = 0;
  const dRow = () => 110 + Math.min(si++, 8) * 34; // stagger 34ms per baris, dibatasi 8 baris
  PLPR.forEach(([p, lab]) => {
    const arr = P.items.filter((x) => !x.done && x.prio === p);
    if (!arr.length) return;
    const sum = arr.reduce((s, x) => s + x.price, 0);
    h += `<section class="plg"><div class="plgt"><span>${lab}</span><small>${arr.length} barang · ${rp(sum)}</small></div>${arr.map((x) => planRow(x, a.byId.get(x.id), dRow())).join("")}</section>`;
  });
  const done = P.items.filter((x) => x.done);
  if (done.length) {
    const sum = done.reduce((s, x) => s + x.price, 0);
    h += `<section class="plg pldone"><div class="plgt"><span>Sudah dibeli</span><small>${done.length} barang · ${rp(sum)}</small></div>${done.map((x) => planDoneRow(x, dRow())).join("")}</section>`;
  }
  return h;
}
// Kartu ringkas "Rencana beli" di Beranda: bikin fitur kelihatan tanpa harus buka tab.
function planCard(hd) {
  const P = S.plan, a = saran(), n = a.items.length, done = P.items.length - n, beli = a.items.filter((x) => x.status === "beli").length;
  let kind, sub, pct = -1;
  if (!P.items.length) {
    kind = "empty";
    sub = "Mau beli apa bulan ini? Aku bantu hitung.";
  } else if (!a.ready) {
    kind = "need";
    sub = n ? `Isi uang tersedia · ${n} barang siap dihitung` : "Isi uang tersedia buat rencana berikutnya";
  } else if (!n) {
    kind = "done";
    sub = `Semua ${done} barang sudah dibeli · tambah barang baru kalau ada`;
    pct = 100;
  } else if (beli === n) {
    kind = "safe";
    sub = `Aman! Semua ${n} barang kebeli · sisa ${rp(a.remaining)}`;
    pct = 100;
  } else if (!beli) {
    kind = "partial";
    sub = `Belum ada yang kebeli · sisa ${rp(a.remaining)}`;
    pct = 0;
  } else {
    kind = "partial";
    sub = `${beli} dari ${n} barang kebeli · sisa ${rp(a.remaining)}`;
    pct = Math.round(beli / n * 100);
  }
  if (hd) sub = sub.replace(/Rp[\d.]+/g, "Rp ••••");
  const icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h4"/></svg>';
  const prog = pct >= 0 ? `<span class="plcprog" aria-hidden="true"><i data-w="${pct}"></i></span>` : "";
  return `<button type="button" class="plcard" data-kind="${kind}" onclick="go('plan')">
    <span class="plci" aria-hidden="true">${icon}</span>
    <span class="plct"><span class="plcttl">Rencana beli</span><span class="plcsub">${esc(sub)}</span>${prog}</span>
    <span class="plcar" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></span>
  </button>`;
}
// FLIP: rekam posisi baris sebelum render, lalu geser mulus dari posisi lama ke posisi baru.
function flipCapture() {
  if (RM() || view !== "plan") return null;
  const m = new Map(), sy = window.scrollY || 0;
  document.querySelectorAll("#app .plr[data-id]").forEach((r) => {
    const b = r.getBoundingClientRect();
    m.set(r.dataset.id, { top: b.top + sy });
  });
  return m;
}
function flipPlay(before, justId) {
  if (!before) return;
  const sy = window.scrollY || 0;
  document.querySelectorAll("#app .plr[data-id]").forEach((r) => {
    r.classList.remove("rin");
    if (justId != null && +r.dataset.id === justId) r.classList.add("just");
    const o = before.get(r.dataset.id);
    if (!o) return;
    const b = r.getBoundingClientRect(), dy = o.top - (b.top + sy);
    if (Math.abs(dy) < 1) return;
    r.style.transition = "none";
    r.style.transform = "translateY(" + dy.toFixed(1) + "px)";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      r.style.transition = "transform .3s cubic-bezier(.22, 1, .36, 1)";
      r.style.transform = "";
      setTimeout(() => { r.style.transition = ""; r.style.transform = ""; }, 360);
    }));
  });
}
function toggleBought(id, on) {
  const x = S.plan.items.find((q) => q.id === id);
  if (!x) return render();
  on = !!on;
  if (!!x.done === on) return render();
  const before = flipCapture();
  if (on) {
    x.done = true;
    if (typeof S.plan.money === "number") S.plan.money = Math.max(0, S.plan.money - x.price);
    if (x.auto) {
      const tid = newTxId();
      S.tx.push({ id: tid, t: "out", c: x.cat || "Belanja", a: x.price, d: today(), n: x.name });
      x.txId = tid;
    } else x.txId = null;
    if (S.plan.items.every((q) => q.done)) cheerOnce = true; // semua barang sudah dibeli -> maskot ikut senang
  } else {
    x.done = false;
    if (typeof S.plan.money === "number") S.plan.money += x.price;
    if (x.txId != null) {
      S.tx = S.tx.filter((q) => q.id !== x.txId);
      x.txId = null;
    }
  }
  save();
  render();
  flipPlay(before, id);
  const cb = document.getElementById("plc" + id); // render mengganti DOM: kembalikan fokus ke checkbox baris ini
  if (cb) try { cb.focus({ preventScroll: true }); } catch (e) {}
  toast(on ? (x.auto ? "Dibeli & tercatat di pengeluaran" : "Ditandai sudah dibeli") : "Ditandai belum dibeli");
}
function delItem(id) {
  snap();
  S.plan.items = S.plan.items.filter((q) => q.id !== id);
  save();
  render();
  const ab = document.querySelector(".pladd");
  if (ab) try { ab.focus({ preventScroll: true }); } catch (e) {}
  undoToast("Barang dihapus");
}
function moneySheet() {
  const cur = S.plan.money;
  open(`<h3>Uang tersedia</h3><p class="sub">Isi uang yang benar-benar ada di rekening/dompetmu sekarang. Angka ini khusus Rencana, nggak nyambung ke transaksi MONE.</p>
  <div class="ar"><input class="amt" id="plmi" enterkeyhint="done" inputmode="numeric" placeholder="Rp0" value="${cur === null ? "" : "Rp" + cur.toLocaleString("id-ID")}" aria-label="Uang tersedia" style="color:var(--ink)"><button type="button" class="rst" id="plmr">Reset</button></div>
  <div class="chips" id="plmc">${[50000, 100000, 200000, 500000, 1000000].map((v) => `<button type="button" class="chip" data-v="${v}">${v >= 1e6 ? v / 1e6 + "jt" : v / 1e3 + "rb"}</button>`).join("")}</div>
  <button type="button" class="save" id="plms">Simpan</button>`);
  let val = cur === null ? 0 : cur;
  const inp = $("#plmi"), set = (v) => {
    val = v;
    inp.value = v ? "Rp" + v.toLocaleString("id-ID") : "";
  };
  money(inp, set);
  if (cur === null) inp.value = "";
  $("#plmr").onclick = () => {
    set(0);
    inp.value = "";
    inp.focus();
  };
  $("#plmc").onclick = (e) => {
    const b = e.target.closest("[data-v]");
    if (b) set(+b.dataset.v);
  };
  const back = () => {
    const b = document.querySelector(".plub");
    if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
  };
  $("#plms").onclick = () => {
    const raw = inp.value.replace(/\D/g, "");
    if (raw === "") {
      S.plan.money = null;
      save();
      close();
      render();
      back();
      return toast("Uang tersedia dikosongkan");
    }
    const v = Math.min(parseInt(raw, 10) || 0, 999999999999);
    if (!v) {
      inp.focus();
      return toast("Isi jumlah uang tersedia");
    }
    S.plan.money = v;
    save();
    close();
    render();
    back();
    toast("Uang tersedia tersimpan");
  };
  inp.focus();
}
function itemSheet(id) {
  const x = id != null ? S.plan.items.find((q) => q.id === id) : null;
  if (id != null && !x) return;
  if (x && x.done) {
    open(`<h3>${esc(x.name)}</h3><p class="sub">Barang ini sudah ditandai dibeli. Bisa dibatalkan centangnya atau dihapus dari rencana.</p>
    <div class="two"><button type="button" class="opt" id="plundo">Batal centang</button><button type="button" class="opt" id="pldel" style="color:var(--out)">Hapus</button></div>`);
    $("#plundo").onclick = () => {
      close();
      toggleBought(x.id, false);
    };
    $("#pldel").onclick = () => {
      close();
      delItem(x.id);
    };
    return;
  }
  let prio = x ? x.prio : "pengen", auto = x ? x.auto : false, pcat = x ? x.cat : "Belanja";
  if (!CL("out").includes(pcat)) pcat = "Belanja";
  open(`<h3>${x ? "Ubah barang" : "Tambah barang"}</h3>
  <p class="fl">Nama barang</p><div class="f"><input id="plnm" maxlength="40" placeholder="Contoh: Shampoo" autocomplete="off" value="${esc(x ? x.name : "")}" aria-label="Nama barang"></div>
  <p class="fl">Harga</p><div class="ar"><input class="amt" id="plpr" enterkeyhint="done" inputmode="numeric" placeholder="Rp0" autocomplete="off" value="${x ? "Rp" + x.price.toLocaleString("id-ID") : ""}" aria-label="Harga barang" style="color:var(--ink)"><button type="button" class="rst" id="plprr">Reset</button></div>
  <p class="fl">Prioritas</p><div class="chips" id="plpri" role="group" aria-label="Prioritas">${PLPR.map(([p, lab]) => `<button type="button" class="chip${p === prio ? " on" : ""}" data-p="${p}">${lab}</button>`).join("")}</div>
  <div class="plchk"><label class="plck"><input type="checkbox" id="plmo"${x && x.monthly ? " checked" : ""}><span>Langganan / tiap bulan</span></label></div>
  <div class="plchk"><label class="plck"><input type="checkbox" id="plauto"${auto ? " checked" : ""}><span>Catat otomatis ke pengeluaran MONE saat dicentang</span></label></div>
  <div id="plcatw"${auto ? "" : " hidden"}><p class="fl">Kategori pengeluaran</p><select id="plcat" class="plsel" aria-label="Kategori pengeluaran">${CL("out").map((c) => `<option value="${esc(c)}"${c === pcat ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
  ${x ? `<p class="fl">Urutan (di dalam prioritas yang sama)</p><div class="two"><button type="button" class="opt" id="plup">↑ Naik</button><button type="button" class="opt" id="pldn">↓ Turun</button></div><button type="button" class="opt" id="pldel" style="color:var(--out);margin-top:12px">Hapus barang</button>` : ""}
  <button type="button" class="save" id="plsv">${x ? "Simpan perubahan" : "Tambah barang"}</button>`);
  const nm = $("#plnm"), pr = $("#plpr");
  let price = x ? x.price : 0;
  money(pr, (v) => {
    price = v;
    pr.value = v ? "Rp" + v.toLocaleString("id-ID") : "";
  });
  $("#plprr").onclick = () => {
    price = 0;
    pr.value = "";
    pr.focus();
  };
  $("#plpri").onclick = (e) => {
    const b = e.target.closest("[data-p]");
    if (!b) return;
    prio = b.dataset.p;
    document.querySelectorAll("#plpri .chip").forEach((c) => c.classList.toggle("on", c === b));
  };
  $("#plauto").onchange = () => {
    auto = $("#plauto").checked;
    $("#plcatw").hidden = !auto;
  };
  if (x) {
    const updMove = () => {
      const same = S.plan.items.filter((q) => !q.done && q.prio === x.prio), i = same.indexOf(x);
      $("#plup").disabled = i <= 0;
      $("#pldn").disabled = i < 0 || i >= same.length - 1;
    };
    const move = (dir) => {
      const same = S.plan.items.filter((q) => !q.done && q.prio === x.prio), i = same.indexOf(x), j = i + dir;
      if (i < 0 || j < 0 || j >= same.length) return;
      const a = S.plan.items.indexOf(same[i]), b = S.plan.items.indexOf(same[j]);
      const before = flipCapture();
      [S.plan.items[a], S.plan.items[b]] = [S.plan.items[b], S.plan.items[a]];
      save();
      render();
      flipPlay(before);
      const rb = document.querySelector(`#app .plbody[onclick="itemSheet(${x.id})"]`);
      if (rb) shPrev = rb; // baris lama sudah diganti render: fokus balik ke baris barunya
      itemSheet(x.id);
      const up = $("#plup"), dn = $("#pldn");
      const f = dir < 0 ? (up && !up.disabled ? up : dn) : (dn && !dn.disabled ? dn : up);
      if (f) try { f.focus({ preventScroll: true }); } catch (e) {}
    };
    updMove();
    $("#plup").onclick = () => move(-1);
    $("#pldn").onclick = () => move(1);
    $("#pldel").onclick = () => {
      close();
      delItem(x.id);
    };
  }
  let busy = false;
  $("#plsv").onclick = () => {
    if (busy) return;
    const name = nm.value.replace(/\s+/g, " ").trim().slice(0, 40);
    if (!name) {
      nm.focus();
      return toast("Nama barang wajib diisi");
    }
    if (!price) {
      pr.focus();
      return toast("Harga harus lebih dari 0");
    }
    const rec = { name, price, prio, monthly: $("#plmo").checked, auto: $("#plauto").checked, cat: $("#plcat").value || "Belanja" };
    busy = true;
    close();
    const before = flipCapture();
    if (x) {
      Object.assign(x, rec);
      save();
      render();
      flipPlay(before);
      const rb = document.querySelector(`#app .plbody[onclick="itemSheet(${x.id})"]`);
      if (rb) try { rb.focus({ preventScroll: true }); } catch (e) {}
      return toast("Perubahan disimpan");
    }
    const nid = newPlanId();
    S.plan.items.push({ id: nid, ...rec, done: false, txId: null });
    pFresh = nid;
    save();
    render();
    flipPlay(before);
    const ab = document.querySelector(".pladd");
    if (ab) try { ab.focus({ preventScroll: true }); } catch (e) {}
    toast("Barang ditambahkan");
  };
  if (!x) nm.focus();
}
// ===== Render dashboard =====
function render() {
  const p = period(), t = today(), tx = S.tx.filter((x) => x.d >= p.start && x.d <= p.end);
  const inc = tx.filter((x) => x.t === "in").reduce((a, x) => a + x.a, 0), out = tx.filter((x) => x.t === "out").reduce((a, x) => a + x.a, 0);
  let h = "", cnt = null;
  if (view === "home") {
    const hd = !!S.hide, nw = !render.d, mk = (v) => hd ? v.replace(/Rp[\d.]+/g, "Rp ••••") : v;
    h += `<div class="gr"><div><h1>${greet()}</h1><p>${(new Date()).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })}</p></div></div>`;
h += '<div class="colA">' + bkBanner();
    if (S.limit) {
      const left = p.amt - out, over = left < 0, pL = left / p.amt * 100, days = Math.max(0, Math.round((D(p.end) - D(t)) / 864e5) + 1);
      const active = t >= p.start && t <= p.end, tot = Math.round((D(p.end) - D(p.start)) / 864e5) + 1, el = Math.max(1, Math.min(tot, Math.round((D(t) - D(p.start)) / 864e5) + 1));
      const lvl = over ? 4 : !active ? 0 : pL <= 10 ? 3 : pL <= 25 ? 2 : pL <= 50 || out / el * tot > p.amt ? 1 : 0;
      const pct = Math.min(100, out / p.amt * 100), pd = rp(Math.max(0, left) / Math.max(1, days));
      const foot = t > p.end ? "Periode selesai · atur limit baru" : t < p.start ? "Mulai " + fd(p.start) : over ? "Periode sampai " + fd(p.end) : "Jatah " + pd + "/hari · " + days + " hari lagi";
      const lab = ["Aman", "Hati-hati", "Menipis", "Hampir habis", "Melebihi limit"][lvl];
      cnt = hd ? null : left;
      h += `<section class="hero ${nw ? "new " : ""}l${lvl}"><div class="hs">${mascot(lvl)}<div class="hl"><span class="lb">${lab}</span><button class="hid" aria-label="${hd ? "Tampilkan" : "Sembunyikan"} angka" onclick="toggleHide()">${hd ? EYE0 : EYE1}</button></div><button class="lk" onclick="limSheet()">Atur limit ›</button></div><div class="hc"><p class="cap">Sisa limit</p><div class="big" id="bn">${hd ? "Rp ••••••" : (over ? "-" : "") + rp(Math.abs(left))}</div><div class="bar"><i style="width:${nw ? 0 : pct}%" data-w="${nw ? pct : ""}"></i></div><div class="bst"><span>${mk("Terpakai " + rp(out))}</span><span>${mk("Limit " + rp(p.amt))}</span></div><p class="tip">${mk(foot)}</p></div></section>`;
    } else h += `<section class="hero ${nw ? "new" : ""}"><div class="hs">${mascot()}<div class="hl"><span class="lb">Halo, aku MONE!</span></div></div><div class="hc"><div class="big" style="font-size:22px;letter-spacing:-.5px">Mau atur limit pengeluaran?</div><div class="acts one"><button class="bk" onclick="limSheet()">Atur limit</button></div></div></section>`;
    h += `<p class="per">Periode ${fd(p.start)} – ${fd(p.end)}</p><div class="grid"><div class="tile gi"><div><span>Masuk</span><b class="in" style="${fz(rp(inc))}">${hd ? "Rp ••••" : rp(inc)}</b></div></div><div class="tile go"><div><span>Keluar</span><b class="out" style="${fz(rp(out))}">${hd ? "Rp ••••" : rp(out)}</b></div></div></div>`;
    h += '</div><div class="colB">';
    h += `<div class="tabs">${[["last", "Terakhir"], ["wk", "7 hari"], ["cat", "Kategori"], ["bud", "Anggaran"], ["rec", "Rekap"]].map(([k, l]) => `<button class="chip ${hv === k ? "on" : ""}" data-k="${k}" onclick="setTab('${k}')">${l}</button>`).join("")}</div><div id="pn" class="${hv === "cat" || hv === "bud" || hv === "rec" ? "card" : ""}">${panel(hv)}</div>`;
    h += '</div>';
  } else if (view === "plan") {
    h = planHTML();
  } else {
    const fOn = htype !== "all" || hmon;
    h += `<div class="hd"><h2>Semua catatan</h2><button class="lnk" onclick="resetSheet()">Hapus / reset</button></div><div class="hsearch"><div class="sr"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" style="color:var(--mute);flex:none"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="sq" placeholder="Cari catatan, kategori, atau jumlah" value="${esc(qv)}" autocomplete="off"></div><button class="fbtn${fOn ? " on" : ""}" id="fb" onclick="filterSheet()" aria-label="Filter catatan${fOn ? " (aktif)" : ""}" title="Filter"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/></svg></button></div><div id="hl">${histHTML()}</div>`;
  }
  $("#app").innerHTML = h;
  $("#app").dataset.view = view;
  updateNav();
  const sq = $("#sq");
  if (sq) sq.oninput = () => {
    qv = sq.value;
    hlim = 50;
    $("#hl").innerHTML = histHTML();
  };
  if (cnt !== null && lastBig !== cnt) {
    const el = $("#bn"), to = Math.abs(cnt), sg = cnt < 0 ? "-" : "";
    if (RM()) el.textContent = sg + rp(to);
    else {
      const t0 = performance.now();
      (function s(n) {
        const k = Math.min(1, (n - t0) / 600);
        el.textContent = sg + rp(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(s);
      })(t0);
    }
  }
  lastBig = cnt;
  if (view === "plan") {
    // Uang tersedia naik/turun halus dari nilai sebelumnya (0 saat pertama buka halaman).
    const pm = $("#plmoney"), to = S.plan.money;
    cancelAnimationFrame(cuRaf);
    if (pm && typeof to === "number") {
      const from = typeof planPrev === "number" ? planPrev : 0;
      if (from !== to && !RM()) {
        const t0 = performance.now(), dur = 450;
        pm.textContent = rp(from);
        (function s(n) {
          const k = Math.min(1, (n - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          pm.textContent = k < 1 ? rp(from + (to - from) * e) : rp(to);
          if (k < 1) cuRaf = requestAnimationFrame(s);
        })(t0);
      }
      planPrev = to;
    } else planPrev = null;
  }
  render.d = 1;
  grow($("#app"));
  pFresh = 0;
  newId = 0;
}
// ===== Navigasi bawah =====
function updateNav() {
  const n = S.plan.items.filter((x) => !x.done).length, b = $("#plbadge"), tab = document.querySelector('nav .t[data-v="plan"]');
  if (b) {
    b.textContent = n > 99 ? "99+" : n ? String(n) : "";
    if (n && lastBadge !== undefined && lastBadge !== n) {
      b.classList.remove("bp");
      void b.offsetWidth;
      b.classList.add("bp");
    }
  }
  if (tab) tab.setAttribute("aria-label", n ? "Rencana, " + n + " barang aktif" : "Rencana");
  lastBadge = n;
}
function placeInd() {
  const cs = getComputedStyle(document.querySelector("nav")), g = (n) => parseFloat(cs.getPropertyValue(n)), ts = [...document.querySelectorAll("nav .t")], i = Math.max(0, ts.findIndex((x) => x.classList.contains("on")));
  $("#ind").style.transform = "translateX(" + (i ? g("--wa") + g("--wd") + 2 * g("--tg") : 0) + "px)";
}
function go(v) {
  if (!(view === "plan" && v === "plan")) planPrev = undefined; // masuk/keluar Rencana: hitungan mulai dari 0
  view = v;
  qv = "";
  document.querySelectorAll("nav .t").forEach((x) => x.classList.toggle("on", x.dataset.v === v));
  placeInd();
  $("#app").classList.add("swap");
  render();
  clearTimeout(go._t);
  go._t = setTimeout(() => $("#app").classList.remove("swap"), 760);
  scrollTo(0, 0);
}
document.querySelectorAll("nav .t").forEach((b) => b.onclick = () => go(b.dataset.v));
addEventListener("resize", placeInd);
placeInd();
requestAnimationFrame(() => requestAnimationFrame(() => $("#ind").classList.add("an")));
// ===== Bottom sheet: kunci scroll, tombol Enter, geser untuk tutup =====
var lockY = null;
function lock() {
  if (lockY !== null) return;
  lockY = window.scrollY || 0;
  document.body.style.cssText += ";position:fixed;left:0;right:0;width:100%;top:-" + lockY + "px";
}
function unlock() {
  if (lockY === null) return;
  const y = lockY;
  lockY = null;
  const b = document.body.style;
  b.position = b.left = b.right = b.width = b.top = "";
  scrollTo(0, y);
}
let shPrev = null;
function open(h) {
  const sh = $("#sh");
  if (!sh.classList.contains("on")) shPrev = document.activeElement && !sh.contains(document.activeElement) ? document.activeElement : null;
  sh.innerHTML = '<div class="sbody">' + h + "</div>";
  const body = sh.firstElementChild;
  const hd = body.querySelector("h3");
  if (hd) {
    hd.id = "sht";
    sh.setAttribute("aria-labelledby", "sht");
  } else sh.removeAttribute("aria-labelledby");
  const sv = body.querySelector(".save");
  if (sv) {
    const foot = document.createElement("div");
    foot.className = "sfoot";
    foot.appendChild(sv);
    sh.appendChild(foot);
    sh.classList.add("hasfoot");
  } else sh.classList.remove("hasfoot");
  body.scrollTop = 0;
  sh.inert = false;
  sh.removeAttribute("aria-hidden");
  sh.classList.add("on");
  $("#ov").classList.add("on");
  lock();
  try { sh.focus({ preventScroll: true }); } catch (e) {}
}
function close() {
  const sh = $("#sh"), ae = document.activeElement;
  if (ae && ae.blur && ae.closest && ae.closest("#sh")) ae.blur();
  sh.classList.remove("on");
  sh.setAttribute("aria-hidden", "true");
  sh.inert = true;
  $("#ov").classList.remove("on");
  unlock();
  if (shPrev && document.contains(shPrev)) {
    try { shPrev.focus({ preventScroll: true }); } catch (e) {}
  }
  shPrev = null;
}
$("#ov").onclick = close;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") close();
  if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "date" && e.target.closest("#sh,#sq")) {
    e.preventDefault();
    e.target.blur();
  }
});
(function() {
  const sh = $("#sh"), ov = $("#ov");
  const sb = () => sh.querySelector(".sbody");
  let y0 = null, top0 = 0, dy = 0, t0 = 0, drag = false;
  sh.addEventListener("touchstart", (e) => {
    if (innerWidth >= 700 || e.touches.length !== 1) {
      y0 = null;
      return;
    }
    y0 = e.touches[0].clientY;
    top0 = sb() ? sb().scrollTop : 0;
    dy = 0;
    t0 = Date.now();
    drag = false;
  }, { passive: true });
  sh.addEventListener("touchmove", (e) => {
    if (y0 === null) return;
    const y = e.touches[0].clientY;
    if (!drag) {
      if (top0 <= 0 && (!sb() || sb().scrollTop <= 0) && y - y0 > 8) {
        drag = true;
        y0 = y;
        t0 = Date.now();
        sh.style.transition = "none";
        ov.style.transition = "none";
      } else return;
    }
    dy = Math.max(0, y - y0);
    e.preventDefault();
    sh.style.transform = "translateY(" + dy + "px)";
    ov.style.opacity = Math.max(0, 1 - dy / 450);
  }, { passive: false });
  function end() {
    if (!drag) {
      y0 = null;
      return;
    }
    drag = false;
    y0 = null;
    const v = dy / Math.max(1, Date.now() - t0);
    sh.style.transition = "";
    ov.style.transition = "";
    ov.style.opacity = "";
    if (dy > 110 || v > 0.6 && dy > 30) {
      const ae = document.activeElement;
      if (ae && ae.blur) ae.blur();
      sh.style.transform = "";
      close();
    } else sh.style.transform = "";
  }
  sh.addEventListener("touchend", end);
  sh.addEventListener("touchcancel", end);
})();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) render();
});
// ===== Toast, undo, detail & hapus =====
function toast(m) {
  const t = $("#toast");
  clearTimeout(tm);
  t.textContent = m;
  t.classList.add("on");
  tm = setTimeout(() => t.classList.remove("on"), 1600);
}
const snap = () => {
  U = JSON.stringify({ tx: S.tx, limit: S.limit, budgets: S.budgets, xc: S.xc, plan: S.plan });
};
function undoToast(m) {
  const t = $("#toast");
  clearTimeout(tm);
  t.innerHTML = m + '<button id="ud">Urungkan</button>';
  t.classList.add("on");
  $("#ud").onclick = () => {
    Object.assign(S, JSON.parse(U));
    save();
    render();
    t.classList.remove("on");
    toast("Dikembalikan");
  };
  tm = setTimeout(() => t.classList.remove("on"), 6e3);
}
function detail(id) {
  const x = S.tx.find((q) => q.id === id);
  if (!x) return;
  open(`<div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">${bub(x.t, x.c, "big")}<div style="min-width:0"><div style="color:var(--mute);font-size:13px;font-weight:600">${x.c} · ${D(x.d).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div><div class="a ${x.t}" style="font-size:26px;font-weight:900">${x.t === "in" ? "+" : "-"}${rp(x.a)}</div></div></div>
  <div class="note ${x.n ? "" : "none"}">${esc(x.n) || "Tidak ada catatan"}</div><div class="two"><button class="opt" id="de">Ubah</button><button class="opt" id="dx" style="color:var(--out)">Hapus</button></div>`);
  $("#de").onclick = () => addSheet(x);
  $("#dx").onclick = () => {
    close();
    rm(id);
  };
}
function rm(id) {
  snap();
  S.tx = S.tx.filter((x) => x.id !== id);
  save();
  render();
  undoToast("Dihapus");
}
const bkData = () => ({ tx: S.tx, limit: S.limit, budgets: S.budgets, xc: S.xc, plan: S.plan });
async function dl(n, t, m) {
  const f = new File([t], n, { type: m });
  try {
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f] });
      return true;
    }
  } catch (e) {
    if (e.name === "AbortError") return false;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(f);
  a.download = n;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
  return true;
}
async function bkFile() {
  if (await dl("mone-cadangan-" + today() + ".json", JSON.stringify(bkData()), "application/json")) {
    S.bk = Date.now();
    S.bkTx = S.tx.length;
    save();
    render();
    toast("Cadangan disimpan");
  }
}
function bkBanner() {
  if (S.tx.length < 5) return "";
  const d = S.bk ? Math.floor((Date.now() - S.bk) / 864e5) : 99;
  const nw = S.bkTx == null ? 0 : Math.max(0, S.tx.length - S.bkTx);
  if (S.bk && d < 7 && nw < 25) return "";
  const why = !S.bk ? "Data belum pernah dicadangkan" : nw >= 25 ? nw + " transaksi baru sejak cadangan terakhir" : "Terakhir dicadangkan " + d + " hari lalu";
  return `<div class="bkn"><span>${why}</span><button onclick="bkFile()">Cadangkan</button></div>`;
}
function csvFile() {
  const q = (v) => {
    let t = String(v == null ? "" : v);
    if (/^[=+\-@]/.test(t)) t = "'" + t;
    return '"' + t.replace(/"/g, '""') + '"';
  };
  const r = ["Tanggal,Jenis,Kategori,Catatan,Jumlah"].concat(S.tx.slice().sort(srt).map((x) => [x.d, x.t === "in" ? "Masuk" : "Keluar", q(x.c), q(x.n), x.a].join(",")));
  dl("mone-" + today() + ".csv", "\ufeff" + r.join("\r\n"), "text/csv");
}
function restore(txt) {
  try {
    const o = JSON.parse(txt);
    if (!o || !Array.isArray(o.tx)) throw 0;
    if (!confirm("Timpa data sekarang dengan cadangan ini?")) return;
    snap();
    Object.assign(S, { tx: o.tx, limit: o.limit || null, budgets: o.budgets || {}, xc: o.xc });
    if (o.plan && typeof o.plan === "object") S.plan = o.plan; // cadangan lama tanpa plan: Rencana yang ada dibiarkan
    norm();
    save();
    close();
    render();
    undoToast("Data dipulihkan");
  } catch (e) {
    toast("Teks cadangannya tidak valid");
  }
}
function resetSheet() {
  const o = S.tx.filter((x) => x.t === "out").length, i = S.tx.length - o;
  open(`<h3>Hapus / reset</h3><p style="color:var(--mute);font-size:13px;margin:-6px 0 14px">Salah pencet? Setelah dihapus masih bisa diurungkan.</p>
  <button class="opt" data-r="out">Hapus semua pengeluaran (${o})</button><button class="opt" data-r="in">Hapus semua pemasukan (${i})</button><button class="opt" data-r="all" style="color:var(--out)">Reset semua (catatan + limit)</button>
  <h3 style="margin:26px 0 8px;font-size:15px">Cadangan data</h3><p style="color:var(--mute);font-size:13px;margin-bottom:12px;line-height:1.45">${S.bk ? "Terakhir dicadangkan " + new Date(S.bk).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) + ". " : ""}Simpan sebagai file, atau salin teksnya lalu tempel lagi di sini untuk memulihkan.</p>
  <div class="two"><button class="opt" id="bfs">Simpan file</button><button class="opt" id="bfo">Buka file</button></div><button class="opt" id="bcs">Ekspor CSV (untuk Excel)</button><input type="file" id="bf" accept=".json,application/json" hidden>
  <textarea id="bk" rows="3" placeholder="Atau tempel teks cadangan di sini" style="width:100%;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:14px;padding:12px;font:600 12px inherit;font-family:inherit;margin:12px 0;resize:none"></textarea>
  <div class="two"><button class="opt" id="bc">Salin</button><button class="opt" id="bp">Pulihkan</button></div>
  <h3 style="margin:26px 0 8px;font-size:15px">Kategori</h3><p style="color:var(--mute);font-size:13px;margin-bottom:12px;line-height:1.45">Tambah, ganti nama, atau hapus kategori buatanmu. Transaksi dari kategori yang dihapus dipindah ke "Lainnya".</p>
  <button class="opt" id="ck">Kelola kategori</button>
  <h3 style="margin:26px 0 8px;font-size:15px">Kunci PIN</h3><p style="color:var(--mute);font-size:13px;margin-bottom:12px;line-height:1.45">Kunci ringan supaya catatan tidak terbaca orang lain yang memegang HP-mu. Simpan cadangan dulu: kalau lupa PIN, data hanya bisa dibuka dengan menghapus data situs.</p>
  <button class="opt" id="pn1">${S.pin ? "Hapus PIN" : "Atur PIN"}</button>`);
  document.querySelectorAll("#sh [data-r]").forEach((b) => b.onclick = () => {
    const k = b.dataset.r;
    if (k === "all" && !confirm("Reset semua? Catatan dan limit akan dikosongkan.")) return;
    snap();
    if (k === "all") Object.assign(S, { tx: [], limit: null });
    else S.tx = S.tx.filter((x) => x.t !== k);
    save();
    close();
    render();
    undoToast("Sudah dihapus");
  });
  $("#bfs").onclick = bkFile;
  $("#bcs").onclick = csvFile;
  $("#bfo").onclick = () => $("#bf").click();
  $("#bf").onchange = (e) => {
    const f = e.target.files[0];
    if (f) f.text().then(restore, () => toast("File tidak bisa dibaca"));
  };
  $("#bc").onclick = () => {
    const j = JSON.stringify(bkData()), b = $("#bk");
    b.value = j;
    b.select();
    try {
      navigator.clipboard.writeText(j).then(() => {
        S.bk = Date.now();
        S.bkTx = S.tx.length;
        save();
        toast("Cadangan tersalin");
      }, () => toast("Tekan lama teks lalu pilih Salin"));
    } catch (e) {
      toast("Tekan lama teks lalu pilih Salin");
    }
  };
  $("#bp").onclick = () => restore($("#bk").value);
  $("#ck").onclick = catSheet;
  $("#pn1").onclick = () => {
    if (S.pin) {
      if (hp(prompt("Masukkan PIN sekarang") || "") !== S.pin) return toast("PIN salah");
      delete S.pin;
      save();
      close();
      return toast("PIN dihapus");
    }
    const a = prompt("PIN baru (4 angka)");
    if (a === null) return;
    if (!/^\d{4}$/.test(a)) return toast("PIN harus 4 angka");
    if (prompt("Ulangi PIN") !== a) return toast("PIN tidak sama");
    S.pin = hp(a);
    save();
    close();
    toast("PIN aktif");
  };
}
// ===== Kelola kategori buatan =====
function catSheet() {
  const rowHTML = (t, c, old) => `<div class="cmr" data-t="${t}" data-old="${esc(old == null ? "" : old)}"><input value="${esc(c)}" maxlength="20" aria-label="Nama kategori"><button type="button" data-del="1" aria-label="Hapus kategori">✕</button></div>`;
  const rowsFor = (t) => (S.xc[t] || []).map((c) => rowHTML(t, c, c)).join("");
  open(`<h3>Kelola kategori</h3><p class="sub">Ubah nama atau hapus kategori buatanmu. Kategori bawaan tidak bisa diubah. Transaksi dari kategori yang dihapus dipindah ke "Lainnya".</p>
  <p class="fl">Pengeluaran</p><div class="cms" data-t="out">${rowsFor("out")}</div><button type="button" class="lnk more" data-add="out">＋ Tambah kategori pengeluaran</button>
  <p class="fl">Pemasukan</p><div class="cms" data-t="in">${rowsFor("in")}</div><button type="button" class="lnk more" data-add="in">＋ Tambah kategori pemasukan</button>
  <button class="save" id="cs">Simpan</button>`);
  const wire = (r) => {
    r.querySelector("[data-del]").onclick = () => r.remove();
  };
  document.querySelectorAll("#sh .cmr").forEach(wire);
  document.querySelectorAll("#sh [data-add]").forEach((b) => b.onclick = () => {
    const t = b.dataset.add, box = document.querySelector(`#sh .cms[data-t="${t}"]`);
    box.insertAdjacentHTML("beforeend", rowHTML(t, "", ""));
    const r = box.lastElementChild;
    wire(r);
    r.querySelector("input").focus();
  });
  $("#cs").onclick = () => {
    const plan = {};
    let bad = "";
    document.querySelectorAll("#sh .cms").forEach((box) => {
      const t = box.dataset.t, names = [];
      plan[t] = { names, map: Object.create(null) };
      box.querySelectorAll(".cmr").forEach((r) => {
        const old = r.dataset.old, v = cln(r.querySelector("input").value);
        if (!v) return;
        if (CK[t].some((c) => c.toLowerCase() === v.toLowerCase())) return bad = bad || 'Nama "' + v + '" sudah dipakai kategori bawaan';
        if (names.some((c) => c.toLowerCase() === v.toLowerCase())) return bad = bad || 'Kategori "' + v + '" dobel';
        names.push(v);
        if (old && old !== v) plan[t].map[old] = v;
      });
    });
    if (bad) return toast(bad);
    const del = [];
    Object.keys(plan).forEach((t) => {
      (S.xc[t] || []).forEach((o) => {
        if (plan[t].names.includes(o) || plan[t].map[o]) return;
        del.push({ t, o, n: S.tx.filter((x) => x.t === t && x.c === o).length });
      });
    });
    const used = del.reduce((s, d) => s + d.n, 0);
    if (del.length && used && !confirm("Hapus " + del.length + " kategori? " + used + " transaksi akan dipindah ke \"Lainnya\".")) return;
    del.forEach(({ t, o }) => {
      S.tx.forEach((x) => { if (x.t === t && x.c === o) x.c = "Lainnya"; });
      if (t === "out" && S.budgets[o]) {
        S.budgets["Lainnya"] = (S.budgets["Lainnya"] || 0) + S.budgets[o];
        delete S.budgets[o];
      }
    });
    Object.keys(plan).forEach((t) => {
      const { names, map } = plan[t];
      Object.keys(map).forEach((o) => {
        const nw = map[o];
        S.tx.forEach((x) => { if (x.t === t && x.c === o) x.c = nw; });
        if (t === "out" && S.budgets[o]) {
          S.budgets[nw] = (S.budgets[nw] || 0) + S.budgets[o];
          delete S.budgets[o];
        }
      });
      S.xc[t] = names;
    });
    save();
    close();
    render();
    toast("Kategori tersimpan");
  };
}
// ===== Kunci PIN =====
const hp = (p) => {
  let h = 5381;
  const t = "mone|" + p + "|k";
  for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0;
  return h.toString(36);
};
let lkT = 0, pin = "";
function lockScr() {
  if (!S.pin) return;
  let e = $("#lkp");
  if (!e) {
    e = document.createElement("div");
    e.id = "lkp";
    document.body.appendChild(e);
  }
  pin = "";
  e.innerHTML = `<div class="lkb">${LOGO.replace('class="lg"', 'class="mini"')}<h3>Masukkan PIN</h3><div class="dots">${"<i></i>".repeat(4)}</div><div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k) => `<button data-k="${k}"${k === "" ? " disabled" : ""}>${k}</button>`).join("")}</div></div>`;
  e.onclick = (ev) => {
    const b = ev.target.closest("button[data-k]");
    if (!b) return;
    const k = b.dataset.k;
    if (k === "⌫") pin = pin.slice(0, -1);
    else if (pin.length < 4) pin += k;
    const ds = () => e.querySelectorAll(".dots i").forEach((d, i) => d.classList.toggle("on", i < pin.length));
    ds();
    if (pin.length === 4) {
      if (hp(pin) === S.pin) e.remove();
      else {
        e.classList.add("bad");
        setTimeout(() => {
          e.classList.remove("bad");
          pin = "";
          ds();
        }, 400);
      }
    }
  };
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) lkT = Date.now();
  else if (S.pin && lkT && Date.now() - lkT > 6e4) lockScr();
});
// ===== Form catat transaksi, anggaran & limit =====
const money = (inp, set) => {
  inp.oninput = () => set(Math.min(parseInt(inp.value.replace(/\D/g, "")) || 0, 999999999999));
};
function addSheet(x, pre) {
  open(`<h3>${x ? "Ubah transaksi" : "Catat transaksi"}</h3><p class="sub">Isi jumlah dan pilih kategori</p><div class="seg"><button class="o on" id="bo">Keluar</button><button class="i" id="bi">Masuk</button></div>
  <div class="ar"><input class="amt" id="am" enterkeyhint="done" inputmode="numeric" placeholder="Rp0" autocomplete="off" aria-label="Jumlah"><button class="rst" id="rs">Reset</button></div>
  <p class="fl">Tambah cepat</p><div class="chips" id="qa">${[5e3, 1e4, 2e4, 5e4, 1e5, 2e5].map((v) => `<button class="chip" data-v="${v}">+${v / 1e3}rb</button>`).join("")}</div>
  <p class="fl">Kategori</p><div class="chips" id="cc"></div>
  <div class="f" style="margin-top:22px"><input id="nt" enterkeyhint="done" placeholder="Nama / catatan (opsional)" maxlength="60" aria-label="Nama transaksi"><input id="dd" type="date" value="${today()}" aria-label="Tanggal transaksi"></div>
  <button class="save" id="sv">Simpan</button>`);
  ty = x ? x.t : "out";
  cat = x ? x.c : "Makan";
  amt = 0;
  cats();
  const am = $("#am"), setA = (v) => {
    amt = v;
    am.value = v ? "Rp" + v.toLocaleString("id-ID") : "";
  };
  money(am, setA);
  if (x) {
    $("#bo").className = "o" + (ty === "out" ? " on" : "");
    $("#bi").className = "i" + (ty === "in" ? " on" : "");
    am.style.color = ty === "out" ? "var(--out)" : "var(--in)";
    setA(x.a);
    $("#nt").value = x.n || "";
    $("#dd").value = x.d;
    $("#sv").textContent = "Simpan perubahan";
  }
  $("#qa").onclick = (e) => {
    if (e.target.dataset.v) setA(Math.min(amt + +e.target.dataset.v, 999999999999));
  };
  $("#rs").onclick = () => setA(0);
  $("#bo").onclick = () => seg("out");
  $("#bi").onclick = () => seg("in");
  $("#cc").onclick = (e) => {
    if (e.target.closest("[data-new]")) {
      const n = cln(prompt("Nama kategori baru (maks 20 huruf)"));
      if (!n) return;
      if (CL(ty).some((c) => c.toLowerCase() === n.toLowerCase())) return toast("Kategori sudah ada");
      S.xc[ty].push(n);
      save();
      cat = n;
      return cats();
    }
    const b = e.target.closest("[data-c]");
    if (b) {
      cat = b.dataset.c;
      cats();
    }
  };
  let busy = false;
  $("#sv").onclick = () => {
    if (busy) return;
    if (!amt) {
      am.focus();
      return toast("Isi jumlahnya dulu ya");
    }
    const dv = $("#dd").value || today();
    if (dv < "2000-01-01" || dv > "2100-12-31") return toast("Cek tanggalnya ya");
    busy = true;
    const rec = { t: ty, a: amt, c: cat, n: $("#nt").value.trim(), d: dv };
    if (x) {
      snap();
      Object.assign(x, rec);
      save();
      close();
      render();
      return undoToast("Perubahan disimpan");
    }
    const b0 = lvlNow();
    newId = Date.now();
    S.tx.push({ id: newId, ...rec });
    save();
    close();
    render();
    const b1 = lvlNow(), cw = catWarn(), sb = rp(rec.a) + " · " + rec.c;
    if (ty === "out" && b1 > b0 && b1 >= 2) pop(b1 >= 4 ? "bad" : "warn", b1 >= 4 ? "Limit terlampaui" : b1 === 3 ? "Limit hampir habis" : "Limit mulai menipis", sb);
    else if (cw) pop("warn", cw, sb);
    else pop("ok", ty === "in" ? "Pemasukan tercatat" : "Pengeluaran tercatat", sb);
  };
  if (pre === "in" && !x) seg("in");
  if (!x) am.focus();
}
function seg(t) {
  ty = t;
  cat = CK[t][0];
  $("#bo").className = "o" + (t === "out" ? " on" : "");
  $("#bi").className = "i" + (t === "in" ? " on" : "");
  $("#am").style.color = t === "out" ? "var(--out)" : "var(--in)";
  cats();
}
function cats() {
  $("#cc").innerHTML = CL(ty).map((c) => {
    const k = col(ty, c);
    return `<button class="chip" data-c="${c}" style="${c === cat ? `background:${k};border-color:${k};color:#15151d` : ""}">${ic(ty, c)} ${c}</button>`;
  }).join("") + '<button class="chip" data-new="1">＋ Baru</button>';
}
function budSheet() {
  const b = S.budgets || {};
  open(`<h3>Anggaran per kategori</h3><p style="color:var(--mute);font-size:13px;margin:-8px 0 18px;line-height:1.45">Berlaku untuk periode limit yang aktif. Kosongkan kalau tanpa batas.</p>${CL("out").map((c) => `<div class="bi"><span>${ic("out", c)} ${c}</span><input data-c="${c}" inputmode="numeric" placeholder="Tanpa batas" value="${b[c] ? "Rp" + b[c].toLocaleString("id-ID") : ""}"></div>`).join("")}<button class="save" id="bs" style="margin-top:6px">Simpan</button>`);
  const g = (i) => parseInt(i.value.replace(/\D/g, "")) || 0;
  document.querySelectorAll("#sh .bi input").forEach((i) => i.oninput = () => {
    const v = g(i);
    i.value = v ? "Rp" + v.toLocaleString("id-ID") : "";
  });
  $("#bs").onclick = () => {
    const o = {};
    document.querySelectorAll("#sh .bi input").forEach((i) => {
      const v = g(i);
      if (v) o[i.dataset.c] = v;
    });
    S.budgets = o;
    save();
    close();
    render();
    toast("Anggaran tersimpan");
  };
}
function limSheet() {
  const p = period();
  let v = p.amt || 0, rc = (S.limit && S.limit.recur) || "";
  open(`<h3>Limit pengeluaran</h3>
  <div class="ar"><input class="amt" id="la" enterkeyhint="done" style="color:var(--ink)" inputmode="numeric" placeholder="Rp0" value="${v ? "Rp" + v.toLocaleString("id-ID") : ""}" aria-label="Limit"><button class="rst" id="lr">Reset</button></div>
  <div class="chips" id="lc">${[1e6, 15e5, 2e6, 3e6].map((x) => `<button class="chip" data-v="${x}">${x / 1e6}jt</button>`).join("")}</div>
  <p class="fl">Periode</p><div class="chips" id="pc" style="margin:0 0 12px"><button class="chip${rc === "w" ? " on" : ""}" data-p="w">Mingguan</button><button class="chip${rc === "m" ? " on" : ""}" data-p="m">Bulanan</button></div>
  <div class="f"><label>Dari<input id="ls" type="date" value="${p.start}"></label><label>Sampai<input id="le" type="date" value="${p.end}"></label></div>
  <p id="pl" style="color:var(--mute);font-size:13px;font-weight:600;margin:-4px 0 14px"></p><button class="lnk" id="lb" style="margin-bottom:16px">Atur anggaran per kategori →</button><button class="save" id="ls2">Simpan</button>`);
  const la = $("#la"), setV = (n) => {
    v = n;
    la.value = n ? "Rp" + n.toLocaleString("id-ID") : "";
  }, upd = () => {
    const ul = rc === "m" ? " · otomatis berulang tiap bulan" : rc === "w" ? " · otomatis berulang tiap minggu" : "";
    $("#pl").textContent = "Periode: " + fd($("#ls").value) + " – " + fd($("#le").value) + ul;
  };
  money(la, setV);
  upd();
  $("#lr").onclick = () => {
    setV(0);
    la.focus();
  };
  $("#lc").onclick = (e) => {
    if (e.target.dataset.v) {
      setV(+e.target.dataset.v);
      document.querySelectorAll("#lc .chip").forEach((c) => c.classList.toggle("on", c === e.target));
    }
  };
  $("#ls").onchange = $("#le").onchange = () => {
    rc = "";
    document.querySelectorAll("#pc .chip").forEach((c) => c.classList.remove("on"));
    upd();
  };
  document.querySelectorAll("#pc .chip").forEach((b) => b.onclick = () => {
    rc = b.dataset.p;
    const r = rc === "w" ? weekRange(new Date()) : monthRange(new Date());
    $("#ls").value = r.start;
    $("#le").value = r.end;
    document.querySelectorAll("#pc .chip").forEach((c) => c.classList.toggle("on", c === b));
    upd();
  });
  $("#lb").onclick = budSheet;
  $("#ls2").onclick = () => {
    const s = $("#ls").value, e = $("#le").value;
    if (!v) {
      if (!S.limit) return toast("Isi jumlah limit");
      snap();
      S.limit = null;
      save();
      close();
      render();
      return undoToast("Limit dihapus");
    }
    if (rc === "m" || rc === "w") S.limit = { amt: v, recur: rc };
    else {
      if (!s || !e || e < s) return toast("Cek tanggalnya ya");
      S.limit = { amt: v, start: s, end: e, recur: "" };
    }
    save();
    close();
    render();
    toast(rc === "m" ? "Limit bulanan tersimpan" : rc === "w" ? "Limit mingguan tersimpan" : "Limit tersimpan");
  };
}
// ===== Level limit & pop-up notifikasi =====
function lvlNow() {
  if (!S.limit) return 0;
  const p = period();
  const t = today(), out = S.tx.filter((x) => x.t === "out" && x.d >= p.start && x.d <= p.end).reduce((a, x) => a + x.a, 0), left = p.amt - out, pL = left / p.amt * 100;
  if (left < 0) return 4;
  if (t < p.start || t > p.end) return 0;
  const tot = Math.round((D(p.end) - D(p.start)) / 864e5) + 1, el = Math.max(1, Math.min(tot, Math.round((D(t) - D(p.start)) / 864e5) + 1));
  return pL <= 10 ? 3 : pL <= 25 ? 2 : pL <= 50 || out / el * tot > p.amt ? 1 : 0;
}
let pt;
function badge(k) {
  let d = "";
  for (let i = 0; i <= 120; i++) {
    const a = i / 120 * Math.PI * 2, r = 26 + 3 * Math.sin(a * 8);
    d += (i ? "L" : "M") + (32 + r * Math.cos(a)).toFixed(1) + " " + (32 + r * Math.sin(a)).toFixed(1);
  }
  return `<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true"><path d="${d}Z" fill="${k === "ok" ? "#4CC76A" : k === "warn" ? "#F4A24E" : "#E5484D"}"/>${k === "ok" ? '<path d="M21 33l8 8 15-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M32 19v17" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="44" r="3" fill="#fff"/>'}</svg>`;
}
function pop(k, title, sub) {
  const e = $("#pop");
  clearTimeout(pt);
  e.innerHTML = badge(k) + "<b>" + esc(title) + "</b><span>" + esc(sub) + "</span>";
  e.className = "pop on " + k;
  e.onclick = () => {
    e.className = "pop";
  };
  pt = setTimeout(() => {
    e.className = "pop";
  }, k === "ok" ? 1600 : 3200);
}
// ===== Tema: hanya light mode =====
function applyTheme() {
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute("content", "#F3F3EE");
}

$("#addb").onclick = () => addSheet();
// ===== Splash screen & mulai aplikasi =====
(function() {
  const sp = $("#splash");
  let seen = false;
  try {
    seen = sessionStorage.getItem("mone.splash") === "1";
    sessionStorage.setItem("mone.splash", "1");
  } catch (e) {
  }
  if (seen) {
    sp.remove();
    return;
  }
  $("#spm").innerHTML = LOGO;
  let gone = false;
  const out = () => {
    if (gone) return;
    gone = true;
    sp.classList.add("out");
    setTimeout(() => sp.remove(), 500);
  };
  sp.onclick = out;
  setTimeout(out, 1600);
})();
applyTheme();
render();
lockScr();
setTimeout(() => $("#app").classList.remove("swap"), 760);

// ===== Service worker (supaya bisa dipakai offline) =====
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const hadCtl = !!navigator.serviceWorker.controller;
  let swReg = null;
  const check = () => swReg && swReg.update().catch(() => {
  });
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").then((r) => {
    swReg = r;
    check();
  }).catch(() => {
  }));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) check();
  });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadCtl) return;
    const t = $("#toast");
    clearTimeout(tm);
    t.innerHTML = 'Versi baru siap<button id="rld">Muat ulang</button>';
    t.classList.add("on");
    $("#rld").onclick = () => location.reload();
  });
}
