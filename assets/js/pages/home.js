// MONE - Halaman Beranda (dashboard)

const ICON_EYE_OPEN =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const ICON_EYE_OFF =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><path d="M4 4l16 16"/></svg>';

const HOME_TABS = [
  ["last", "Terakhir"],
  ["wk", "7 hari"],
  ["cat", "Kategori"],
  ["bud", "Anggaran"],
];
// Jumlah transaksi yang tampil di tab "Terakhir"
const LATEST_COUNT = 5;
const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function toggleHide() {
  S.hide = !S.hide;
  savePrefs();
  render();
}

// ----- Kartu sisa limit (hero) -----

const LEVEL_LABELS = ["Aman", "Hati-hati", "Menipis", "Hampir habis", "Melebihi limit"];

// Kalimat penyemangat/peringatan di bawah bar limit
function heroMessage({ p, t, left, over, level, pctLeft, perDay, days }) {
  if (t > p.end) return "Periode sudah selesai, atur limit baru yuk";
  if (over) return "Waduh, kelewat " + formatRp(-left) + ", puasa jajan dulu ya";
  if (t < p.start) return "Mulai " + formatDate(p.start);
  if (level === 3) return "Hampir habis nih, tinggal " + formatRp(left) + ". Jatahmu " + perDay + "/hari, tahan dulu ya";
  if (level === 2) return "Menipis nih, sisa " + Math.round(pctLeft) + "%. Jatah " + perDay + "/hari, kurangi jajan ya";
  if (level === 1) return "Mulai hati-hati ya. Jatah " + perDay + "/hari, " + days + " hari lagi";
  return "Aman! Jatah " + perDay + "/hari, " + days + " hari lagi";
}

// Perkiraan kapan uang habis kalau laju belanja tidak berubah
function heroPrediction({ p, t, out, left, over, active, elapsed }) {
  if (!active || over || elapsed < 2 || out <= 0) return "";
  const perDayRate = out / elapsed;
  const daysLeft = Math.floor(Math.max(0, left) / perDayRate);
  const zeroDate = toYmd(new Date(parseDate(t).getTime() + daysLeft * DAY_MS));
  return zeroDate <= p.end
    ? "Kalau lajunya begini, uangmu habis sekitar " + (daysLeft === 0 ? "hari ini" : formatDate(zeroDate))
    : "Laju belanjamu masih cukup sampai akhir periode";
}

// Hero saat limit sudah diatur. Mengembalikan { html, balance }
function heroWithLimit(p, out, t, hidden, isNew) {
  const mask = (text) => (hidden ? text.replace(/Rp[\d.]+/g, "Rp ••••") : text);
  const left = p.amt - out;
  const over = left < 0;
  const pctLeft = (left / p.amt) * 100;
  const days = Math.max(0, Math.round((parseDate(p.end) - parseDate(t)) / DAY_MS) + 1);
  const active = t >= p.start && t <= p.end;
  const { elapsed } = periodDays(p, t);
  const level = limitLevel(p, out, t);
  const pct = Math.min(100, (out / p.amt) * 100);
  const perDay = formatRp(Math.max(0, left) / Math.max(1, days));

  const message = heroMessage({ p, t, left, over, level, pctLeft, perDay, days });
  // Perkiraan hanya tampil saat masih aman (kalau sudah menipis, pesan di atas sudah cukup)
  const prediction = level < 2 ? heroPrediction({ p, t, out, left, over, active, elapsed }) : "";
  const bigText = hidden ? "Rp ••••••" : (over ? "-" : "") + formatRp(Math.abs(left));

  const html = `<section class="hero ${isNew ? "new " : ""}l${level}">
    <div class="hs">
      ${mascot(level)}
      <div class="hl">
        <span class="lb">${LEVEL_LABELS[level]}</span>
        <button class="hid" aria-label="${hidden ? "Tampilkan" : "Sembunyikan"} saldo" onclick="toggleHide()">${hidden ? ICON_EYE_OFF : ICON_EYE_OPEN}</button>
      </div>
      <button class="lk" onclick="openLimitSheet()">Lihat limit ›</button>
    </div>
    <div class="hc">
      <p class="cap">Sisa limit</p>
      <div class="big ${bigSizeClass(bigText)}" id="bn">${bigText}</div>
      <div class="bar"><i style="width:${isNew ? 0 : pct}%" data-w="${isNew ? pct : ""}"></i></div>
      <div class="bst"><span>${mask("Limit " + formatRp(p.amt))}</span><span>${hidden ? "" : Math.round(pct) + "% terpakai"}</span></div>
      <p class="tip">${mask(message)}</p>
      ${prediction ? `<p class="pred">${mask(prediction)}</p>` : ""}
    </div>
  </section>`;

  return { html, balance: hidden ? null : left };
}

// Hero saat limit belum diatur
function heroWithoutLimit(isNew) {
  return `<section class="hero ${isNew ? "new" : ""}">
    <div class="hs">${mascot()}<div class="hl"><span class="lb">Halo, aku MONE!</span></div></div>
    <div class="hc">
      <div class="big" style="font-size:26px;letter-spacing:-.5px">Mau jatah berapa?</div>
      <div class="acts one"><button class="bk" onclick="openLimitSheet()">Atur limit</button></div>
    </div>
  </section>`;
}

// ----- Kartu ringkasan Masuk / Keluar -----
// Dihitung dari periode yang sama dengan kartu limit; periodenya ditulis di atas kartu.
function summaryTiles(income, spent, hidden, p) {
  const show = (n) => (hidden ? "Rp ••••" : formatRp(n));
  return `<div class="gl"><span>Ringkasan</span><span>${formatDate(p.start)} — ${formatDate(p.end)}</span></div>
<div class="grid">
  <div class="tile gi"><div><span>Masuk</span><b class="in" title="${show(income)}">${show(income)}</b></div></div>
  <div class="tile go"><div><span>Keluar</span><b class="out" title="${show(spent)}">${show(spent)}</b></div></div>
</div>
<div class="total-spent" style="margin-top: 12px; text-align: center; font-size: 14px; color: #666;">
  Total pengeluaran periode ini: <strong>${show(spent)}</strong>
</div>`;
}

// ----- Panel di bawah tab (Terakhir / 7 hari / Kategori / Anggaran) -----

function panelWeek() {
  const t = today();
  const days = [...Array(7)].map((_, i) => daysAgo(6 - i));
  const prevDays = [...Array(7)].map((_, i) => daysAgo(13 - i));
  const spentOn = (d) => sumAmt(S.tx.filter((x) => x.t === "out" && x.d === d));
  const values = days.map(spentOn);
  const total = values.reduce((a, b) => a + b, 0);
  const prevTotal = prevDays.map(spentOn).reduce((a, b) => a + b, 0);
  const max = Math.max(...values, 1);
  if (!total && !prevTotal) return emptyNote("Belum ada pengeluaran 7 hari ini");

  const columns = days
    .map((d, i) => {
      const isToday = d === t;
      const height = values[i] ? Math.max(8, (values[i] / max) * 100) : 0;
      return `<div class="tc ${isToday ? "td" : ""}"><div class="tb"><i style="height:0;opacity:${values[i] ? 1 : 0.25};background:${isToday ? "var(--acc)" : "var(--out)"}" data-h="${height}"></i></div><span>${WEEKDAYS[parseDate(d).getDay()]}</span></div>`;
    })
    .join("");
  const trend = prevTotal
    ? ` · ${total <= prevTotal ? "↓" : "↑"} ${Math.abs(Math.round(((total - prevTotal) / prevTotal) * 100))}%`
    : "";
  return `<div class="tr">${columns}</div><p class="trs">Total ${formatRp(total)} · rata-rata ${formatRp(total / 7)}/hari${trend}</p>`;
}

function panelCategory(entries, totalOut) {
  if (!entries.length) return emptyNote("Belum ada pengeluaran di periode ini");
  const stacked = `<div class="cb">${entries.map(([c, v]) => `<i style="flex:${v};background:${catColor("out", c)}"></i>`).join("")}</div>`;
  const rows = entries
    .slice(0, 5)
    .map(
      ([c, v]) =>
        `<div class="cr"><span class="dot" style="background:${catColor("out", c)}"></span><span>${icon("out", c)} ${c}</span><span class="cv">${formatRp(v)}</span><span class="cp">${Math.round((v / totalOut) * 100)}%</span></div>`
    )
    .join("");
  return stacked + rows;
}

function panelBudget(spentByCat) {
  const budgets = S.budgets || {};
  const cats = CK.out.filter((c) => budgets[c] > 0);
  if (!cats.length)
    return emptyNote(`Belum ada anggaran per kategori.<br><button class="chip" style="margin-top:14px" onclick="openBudgetSheet()">Atur anggaran</button>`);
  const bars = cats
    .map((c) => {
      const spent = spentByCat[c] || 0, pct = (spent / budgets[c]) * 100;
      const barColor = pct > 100 ? "var(--out)" : pct >= 80 ? "#FFA94D" : catColor("out", c);
      return `<div class="bgt"><div class="bt"><span>${icon("out", c)} ${c}</span><span>${formatRp(spent)} / ${formatRp(budgets[c])}</span></div><div class="bb"><i style="width:0;background:${barColor}" data-w="${Math.min(100, pct)}"></i></div></div>`;
    })
    .join("");
  return bars + `<button class="lnk more" onclick="openBudgetSheet()">Ubah anggaran</button>`;
}

function panelLatest() {
  const all = S.tx.slice().sort(sortTx);
  return txList(all.slice(0, LATEST_COUNT)) + (all.length > LATEST_COUNT ? `<button class="lnk more" onclick="goTo('hist')">Lihat semua →</button>` : "");
}

function panel(tab) {
  const p = currentPeriod();
  const spentTx = S.tx.filter((x) => inPeriod(x, p) && x.t === "out");
  const totalOut = sumAmt(spentTx);
  const spentByCat = {};
  spentTx.forEach((x) => (spentByCat[x.c] = (spentByCat[x.c] || 0) + x.a));
  const entries = Object.entries(spentByCat).sort((a, b) => b[1] - a[1]);

  if (tab === "wk") return panelWeek();
  if (tab === "cat") return panelCategory(entries, totalOut);
  if (tab === "bud") return panelBudget(spentByCat);
  return panelLatest();
}

const panelClass = (tab) => (tab === "cat" || tab === "bud" ? "card" : "");

function setTab(tab) {
  ui.homeTab = tab;
  $$(".tabs .chip").forEach((b) => b.classList.toggle("on", b.dataset.k === tab));
  const pn = $("#pn");
  pn.className = panelClass(tab);
  pn.classList.add("swap");
  pn.innerHTML = panel(tab);
  growBars(pn);
  setTimeout(() => pn.classList.remove("swap"), 600);
}

// ----- Susun seluruh halaman Beranda. Mengembalikan { html, balance } -----
function homeView() {
  const p = currentPeriod(), t = today();
  const inPeriodTx = S.tx.filter((x) => inPeriod(x, p));
  const income = sumAmt(inPeriodTx.filter((x) => x.t === "in"));
  const out = sumAmt(inPeriodTx.filter((x) => x.t === "out"));
  const hidden = !!S.hide, isNew = ui.firstRender;

  const dateLabel = new Date().toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });
  const hero = S.limit ? heroWithLimit(p, out, t, hidden, isNew) : { html: heroWithoutLimit(isNew), balance: null };

  const tabs = HOME_TABS.map(
    ([k, label]) => `<button class="chip ${ui.homeTab === k ? "on" : ""}" data-k="${k}" onclick="setTab('${k}')">${label}</button>`
  ).join("");

  const html = `<div class="gr"><h1>${greeting()}</h1><p>${dateLabel}</p></div>
    <div class="home-grid">
      <div>${hero.html}${summaryTiles(income, out, hidden, p)}</div>
      <div>
        <div class="tabs">${tabs}</div>
        <div id="pn" class="${panelClass(ui.homeTab)}">${panel(ui.homeTab)}</div>
      </div>
    </div>`;
  return { html, balance: hero.balance };
}
