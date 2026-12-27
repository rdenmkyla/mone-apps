// Tes otomatis fitur Rencana (headless Chrome via CDP).
// Jalankan: node tes/rencana.mjs   (butuh Python & Chrome; env CHROME / PYTHON opsional)
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 8768);
const CDP = Number(process.env.CDP_PORT || 9338);
const CHROME = process.env.CHROME || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PY = process.env.PYTHON || "python";
const BASE = `http://127.0.0.1:${PORT}/`;
const TMP = path.join(os.tmpdir(), "mone-tes-rencana");
const PROF = path.join(TMP, "chrome-prof");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let pass = 0, fail = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) { pass++; console.log("  ok   " + name); }
  else {
    fail++;
    const d = detail === undefined ? "" : " :: " + (typeof detail === "string" ? detail : JSON.stringify(detail));
    fails.push(name + d);
    console.log("  GAGAL " + name + d);
  }
}
function eq(name, actual, expected) {
  ok(name, JSON.stringify(actual) === JSON.stringify(expected), "dapat " + JSON.stringify(actual) + ", harap " + JSON.stringify(expected));
}
const sec = (t) => console.log("\n== " + t + " ==");

if (!fs.existsSync(CHROME)) {
  console.error("Chrome tidak ditemukan di " + CHROME + ". Set env CHROME ke lokasi chrome.exe.");
  process.exit(2);
}
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const srv = spawn(PY, ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: ROOT, stdio: "ignore" });
let chrome = null, ws = null;
const cleanup = () => { try { ws && ws.close(); } catch {} try { chrome && chrome.kill(); } catch {} try { srv.kill(); } catch {} };
process.on("exit", cleanup);

for (let i = 0; i < 40; i++) {
  try { const r = await fetch(BASE + "index.html"); if (r.ok) break; } catch {}
  await sleep(250);
}

chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  `--remote-debugging-port=${CDP}`, `--user-data-dir=${PROF}`, "--window-size=1200,900", "about:blank",
], { stdio: "ignore" });

async function getWs() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("Chrome CDP tidak bisa dihubungi");
}

ws = new WebSocket(await getWs());
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0; const pending = new Map(); const events = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { res, rej } = pending.get(m.id); pending.delete(m.id);
    m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
  } else if (m.method) events.push(m);
};
const send = (method, params = {}) => new Promise((res, rej) => {
  const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params }));
});
async function evalJs(expression, awaitPromise = false) {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise });
  if (r.exceptionDetails) throw new Error("JS error: " + JSON.stringify(r.exceptionDetails).slice(0, 800));
  return r.result.value;
}
const J = async (expr) => JSON.parse(await evalJs("JSON.stringify(" + expr + ")"));
async function waitFor(expr, ms = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { if (await evalJs("!!(" + expr + ")")) return true; } catch {}
    await sleep(150);
  }
  return false;
}
async function ready() {
  const okp = await waitFor(`typeof S !== "undefined" && typeof saran === "function" && document.readyState === "complete" && !!document.querySelector("#app")`, 10000);
  if (!okp) throw new Error("Halaman tidak siap");
  await sleep(350);
}
async function click(sel, wait = 90) {
  const r = await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return "missing"; el.click(); return "ok"; })()`);
  if (r !== "ok") throw new Error("Elemen tidak ada: " + sel);
  await sleep(wait);
}
async function clickId(id, wait = 90) {
  const r = await evalJs(`(() => { const el = document.getElementById(${JSON.stringify(id)}); if (!el) return "missing"; el.click(); return "ok"; })()`);
  if (r !== "ok") throw new Error("Elemen id tidak ada: " + id);
  await sleep(wait);
}
async function setVal(sel, val, fire = true) {
  const r = await evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return "missing"; el.value = ${JSON.stringify(String(val))}; ${fire ? 'el.dispatchEvent(new Event("input", { bubbles: true }));' : ""} return "ok"; })()`);
  if (r !== "ok") throw new Error("Input tidak ada: " + sel);
}
async function addItem(it) {
  await click(".pladd");
  await setVal("#plnm", it.name, false);
  await setVal("#plpr", String(it.price), true);
  await click(`#plpri [data-p="${it.prio}"]`, 40);
  await evalJs(`(() => {
    const mo = document.querySelector("#plmo"); if (${!!it.monthly} !== mo.checked) mo.click();
    const au = document.querySelector("#plauto"); if (${!!it.auto} !== au.checked) au.click();
    ${it.cat ? `document.querySelector("#plcat").value = ${JSON.stringify(it.cat)};` : ""}
    document.querySelector("#plsv").click();
  })()`);
  await sleep(90);
}
async function setMoney(v) {
  await click(".plub");
  if (v === null) {
    await click("#plmr", 40);
  } else {
    await setVal("#plmi", String(v), true);
  }
  await click("#plms", 560); // tunggu count-up uang tersedia selesai (450ms)
}
const navPlan = (wait = 560) => click('nav .t[data-v="plan"]', wait);
const navHome = (wait = 100) => click('nav .t[data-v="home"]', wait);

try {
  await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable"); await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });

  await send("Page.navigate", { url: BASE + "index.html" });
  await ready();
  const swReady = await waitFor(`navigator.serviceWorker && navigator.serviceWorker.controller`, 8000);
  ok("service worker aktif mengontrol halaman", swReady);

  // ============================================================
  sec("1. Data Rencana aman (state v43 lama)");
  await evalJs(`(() => {
    const t = today();
    const old = {
      tx: [
        { id: 501, t: "in", a: 5000000, c: "Gaji", n: "Gaji bulanan", d: t },
        { id: 502, t: "out", a: 25000, c: "Makan", n: "Nasi padang", d: t },
      ],
      limit: { amt: 2000000, recur: "m" },
      budgets: { Makan: 500000 },
      xc: { out: ["Kopi"], in: [] },
      bk: Date.now() - 864e5, bkTx: 2,
    };
    localStorage.setItem("raden.v1", JSON.stringify(old));
    location.reload();
  })()`);
  await waitFor(`typeof S !== "undefined" && S.tx && S.tx.length === 2`, 10000);
  await ready();

  const s0 = await J(`({ plan: S.plan, tx: S.tx.length, ids: S.tx.map(x => x.id), limit: S.limit, budget: S.budgets.Makan, xcOut: S.xc.out })`);
  eq("state v43 lama -> plan default {money:null, items:[]}", s0.plan, { money: null, items: [] });
  eq("transaksi lama utuh", s0.tx, 2);
  eq("id transaksi lama utuh", s0.ids, [501, 502]);
  eq("limit lama utuh", s0.limit, { amt: 2000000, recur: "m" });
  eq("anggaran lama utuh", s0.budget, 500000);
  eq("kategori buatan lama utuh", s0.xcOut, ["Kopi"]);

  const bk0 = await J(`bkData()`);
  ok("bkData() memuat plan", bk0.plan && bk0.plan.money === null && Array.isArray(bk0.plan.items));
  const u0 = JSON.parse(await evalJs(`(() => { snap(); return U; })()`));
  ok("snap() memuat plan (untuk undo)", u0.plan && Array.isArray(u0.plan.items));

  const home0 = await J(`(() => {
    const tabs = [...document.querySelectorAll("nav .t")];
    const b = document.querySelector("#plbadge"), add = document.querySelector("nav .add").getBoundingClientRect(), tg = document.querySelector("nav .tg").getBoundingClientRect();
    const ind = document.querySelector("#ind").getBoundingClientRect(), t0 = tabs[0].getBoundingClientRect();
    const card = document.querySelector("#app .plcard");
    return {
      view: document.querySelector("#app").dataset.view,
      tabs: tabs.map(x => [x.dataset.v, x.querySelector(".nl").textContent, x.querySelector(".nl").getBoundingClientRect().width > 0]),
      navOn: tabs.filter(x => x.classList.contains("on")).map(x => x.dataset.v),
      badge: b.textContent, badgeVis: getComputedStyle(b).display !== "none",
      planAria: tabs.find(x => x.dataset.v === "plan").getAttribute("aria-label"),
      ind: [Math.round(ind.left - t0.left), Math.round(ind.width - t0.width)],
      fabRight: Math.round(add.right - tg.right),
      noPlbtn: !document.querySelector(".plbtn"),
      card: card ? { kind: card.dataset.kind, title: card.querySelector(".plcttl").textContent, sub: card.querySelector(".plcsub").textContent } : null,
    };
  })()`);
  eq("view awal home", home0.view, "home");
  eq("navbar punya 3 tab berlabel selalu tampil", home0.tabs, [["home", "Beranda", true], ["plan", "Rencana", true], ["hist", "Riwayat", true]]);
  eq("nav menandai home", home0.navOn, ["home"]);
  ok("badge Rencana tersembunyi saat 0 barang aktif", home0.badge === "" && !home0.badgeVis && home0.planAria === "Rencana", home0);
  ok("indikator sejajar & selebar tab Beranda", Math.abs(home0.ind[0]) <= 1 && Math.abs(home0.ind[1]) <= 2, home0.ind);
  ok("FAB + di ujung kanan pil", Math.abs(home0.fabRight) <= 2, home0.fabRight);
  ok("tombol Rencana lama di header Beranda sudah dihapus", home0.noPlbtn);
  eq("kartu ringkas Rencana di Beranda (state kosong)", [home0.card.kind, home0.card.title, home0.card.sub], ["empty", "Rencana beli", "Mau beli apa bulan ini? Aku bantu hitung."]);

  // ============================================================
  sec("2. Halaman Rencana & uang tersedia");
  await navPlan(120);
  const pl0 = await J(`({
    view: document.querySelector("#app").dataset.view,
    navOn: [...document.querySelectorAll("nav .t.on")].map(x => x.dataset.v),
    money: document.querySelector("#plmoney").textContent,
    advice: document.querySelector("#pladvice").textContent,
    h2: (document.querySelector(".plhd h2") || {}).textContent,
    hsp: (document.querySelector(".plhsp") || {}).textContent,
    noBack: !document.querySelector(".plback"),
    hasAdd: !!document.querySelector(".pladd"),
    rows: document.querySelectorAll(".plr").length,
    hscroll: document.documentElement.scrollWidth > innerWidth + 1,
  })`);
  eq("tab Rencana membuka view plan", pl0.view, "plan");
  eq("nav bawah menandai tab plan", pl0.navOn, ["plan"]);
  eq("uang tersedia tampil 'Belum diisi'", pl0.money, "Belum diisi");
  eq("saran state kosong (keduanya)", pl0.advice, "Isi uang tersedia dulu, terus tulis barang yang lagi kepikiran. Nanti aku bantu bagi-bagi buat kamu.");
  ok("header halaman Rencana punya judul sendiri tanpa tombol kembali", pl0.h2 === "Rencana" && pl0.hsp === "" && pl0.noBack, pl0);
  ok("tombol + Tambah barang ada", pl0.hasAdd);
  ok("tanpa scroll horizontal (390px)", !pl0.hscroll);

  await evalJs(`document.querySelector(".plub").focus()`);
  await click(".plub");
  const sh1 = await J(`({ on: document.querySelector("#sh").classList.contains("on"), title: (document.querySelector("#sht") || {}).textContent, inSh: document.querySelector("#sh").contains(document.activeElement), inert: document.querySelector("#sh").inert })`);
  ok("sheet uang terbuka, judul & fokus masuk", sh1.on && sh1.title === "Uang tersedia" && sh1.inSh && !sh1.inert, sh1);

  await click("#plms");
  const sh2 = await J(`({ toast: document.querySelector("#toast").textContent, on: document.querySelector("#sh").classList.contains("on"), money: S.plan.money, focusBack: document.activeElement.classList.contains("plub") })`);
  eq("simpan kosong -> toast dikosongkan", sh2.toast, "Uang tersedia dikosongkan");
  eq("uang tetap null", sh2.money, null);
  ok("sheet tertutup & fokus kembali ke tombol Ubah", !sh2.on && sh2.focusBack, sh2);

  await click(".plub");
  await click('#plmc [data-v="200000"]', 40);
  eq("chip 200rb mengisi input", await evalJs(`document.querySelector("#plmi").value`), "Rp200.000");
  await click("#plms", 560); // tunggu hitung naik 450ms selesai
  const sh3 = await J(`({ money: S.plan.money, shown: document.querySelector("#plmoney").textContent, toast: document.querySelector("#toast").textContent, stored: JSON.parse(localStorage.getItem("raden.v1")).plan.money, focusBack: document.activeElement.classList.contains("plub") })`);
  eq("uang tersimpan 200000", sh3.money, 200000);
  eq("tampil Rp200.000", sh3.shown, "Rp200.000");
  eq("tersimpan di localStorage", sh3.stored, 200000);
  eq("toast tersimpan", sh3.toast, "Uang tersedia tersimpan");
  ok("fokus kembali ke tombol Ubah", sh3.focusBack);
  eq("saran saat daftar kosong & uang terisi", await evalJs(`document.querySelector("#pladvice").textContent`), "Uang tersedia Rp200.000, aku hitung ya. Daftar barang kamu masih kosong. Tambahin barang yang lagi kepikiran, nanti aku cek mana yang kebeli.");

  // ============================================================
  sec("3. Kelola barang (validasi, tambah, ubah)");
  await click(".pladd");
  const add0 = await J(`({ title: (document.querySelector("#sht") || {}).textContent, active: document.activeElement.id, prioOn: [...document.querySelectorAll("#plpri .chip.on")].map(x => x.dataset.p), catHidden: document.querySelector("#plcatw").hidden })`);
  eq("sheet tambah terbuka", add0.title, "Tambah barang");
  eq("fokus awal ke nama barang", add0.active, "plnm");
  eq("prioritas default Pengen", add0.prioOn, ["pengen"]);
  ok("pilihan kategori tersembunyi sebelum centang auto", add0.catHidden);

  await click("#plsv");
  const val1 = await J(`({ toast: document.querySelector("#toast").textContent, open: document.querySelector("#sh").classList.contains("on"), n: S.plan.items.length })`);
  eq("nama kosong ditolak", val1.toast, "Nama barang wajib diisi");
  ok("sheet tetap terbuka & belum ada barang", val1.open && val1.n === 0);

  await setVal("#plnm", "Shampoo", false);
  await click("#plsv");
  const val2 = await J(`({ toast: document.querySelector("#toast").textContent, open: document.querySelector("#sh").classList.contains("on"), n: S.plan.items.length })`);
  eq("harga 0 ditolak", val2.toast, "Harga harus lebih dari 0");
  ok("sheet tetap terbuka & belum ada barang", val2.open && val2.n === 0);

  await setVal("#plpr", "40000", true);
  eq("input harga terformat", await evalJs(`document.querySelector("#plpr").value`), "Rp40.000");
  await click('#plpri [data-p="wajib"]', 40);
  eq("chip prioritas Wajib terpilih", await J(`[...document.querySelectorAll("#plpri .chip.on")].map(x => x.dataset.p)`), ["wajib"]);
  await evalJs(`document.querySelector("#plauto").click()`);
  await sleep(60);
  const reveal = await J(`({ hidden: document.querySelector("#plcatw").hidden, cat: document.querySelector("#plcat").value, opts: [...document.querySelectorAll("#plcat option")].map(o => o.value) })`);
  ok("centang catat otomatis memunculkan pilihan kategori", !reveal.hidden && reveal.cat === "Belanja" && reveal.opts.includes("Kopi"), reveal);
  await evalJs(`document.querySelector("#plauto").click()`);
  await sleep(60);
  ok("hapus centang menyembunyikan pilihan kategori lagi", await evalJs(`document.querySelector("#plcatw").hidden`));
  await click("#plsv");

  const added1 = await J(`({ item: S.plan.items[0], n: S.plan.items.length, toast: document.querySelector("#toast").textContent, focusAdd: document.activeElement.classList.contains("pladd"), caps: [...document.querySelectorAll(".plr:not(.done) .plst")].map(x => x.textContent), groups: [...document.querySelectorAll(".plg:not(.pldone) .plgt span")].map(x => x.textContent) })`);
  eq("barang pertama tersimpan sesuai input", { name: added1.item.name, price: added1.item.price, prio: added1.item.prio, monthly: added1.item.monthly, auto: added1.item.auto, cat: added1.item.cat, done: added1.item.done, txId: added1.item.txId }, { name: "Shampoo", price: 40000, prio: "wajib", monthly: false, auto: false, cat: "Belanja", done: false, txId: null });
  ok("id barang berupa angka > 0", typeof added1.item.id === "number" && added1.item.id > 0);
  eq("toast barang ditambahkan", added1.toast, "Barang ditambahkan");
  ok("fokus kembali ke tombol Tambah", added1.focusAdd);
  eq("status langsung dihitung (Beli sekarang)", added1.caps, ["Beli sekarang"]);
  eq("grup Wajib muncul", added1.groups, ["Wajib"]);

  await addItem({ name: "Cukuran kumis", price: 25000, prio: "wajib" });
  await addItem({ name: "Senar gitar", price: 60000, prio: "pengen" });
  await addItem({ name: "Kenari", price: 30000, prio: "pengen", monthly: true });
  await addItem({ name: "Headset", price: 120000, prio: "pengen" });

  const items5 = await J(`S.plan.items.map(x => ({ name: x.name, price: x.price, prio: x.prio, monthly: x.monthly }))`);
  eq("5 barang contoh tersimpan urut", items5, [
    { name: "Shampoo", price: 40000, prio: "wajib", monthly: false },
    { name: "Cukuran kumis", price: 25000, prio: "wajib", monthly: false },
    { name: "Senar gitar", price: 60000, prio: "pengen", monthly: false },
    { name: "Kenari", price: 30000, prio: "pengen", monthly: true },
    { name: "Headset", price: 120000, prio: "pengen", monthly: false },
  ]);

  // ============================================================
  sec("4. Mesin saran & tampilan teman ngobrol (contoh PRD)");
  const a1 = await J(`(() => { const a = saran(); return { ready: a.ready, money: a.money, totalAll: a.totalAll, totalBuy: a.totalBuy, remaining: a.remaining, totalUnbought: a.totalUnbought, totalShort: a.totalShort, monthlyBuy: a.monthlyBuy, wajibUncovered: a.wajibUncovered, allBought: a.allBought, items: a.items.map(x => ({ name: x.name, status: x.status, short: x.short })) }; })()`);
  eq("status tiap barang", a1.items, [
    { name: "Shampoo", status: "beli", short: 0 },
    { name: "Cukuran kumis", status: "beli", short: 0 },
    { name: "Senar gitar", status: "beli", short: 0 },
    { name: "Kenari", status: "beli", short: 0 },
    { name: "Headset", status: "skip", short: 75000 },
  ]);
  eq("total semua barang Rp275.000", a1.totalAll, 275000);
  eq("total beli Rp155.000", a1.totalBuy, 155000);
  eq("sisa Rp45.000", a1.remaining, 45000);
  eq("total kurang Rp75.000", a1.totalShort, 75000);
  eq("biaya bulanan Rp30.000", a1.monthlyBuy, 30000);
  ok("wajib tercakup & belum semua kebeli", !a1.wajibUncovered && !a1.allBought);

  const ui1 = await J(`({
    groups: [...document.querySelectorAll(".plg:not(.pldone) .plgt span")].map(x => x.textContent),
    caps: [...document.querySelectorAll(".plr:not(.done) .plst")].map(x => x.textContent),
    capCls: [...document.querySelectorAll(".plr:not(.done) .plst")].map(x => x.className),
    whys: [...document.querySelectorAll(".plr:not(.done) .plwhy")].map(x => x.textContent),
    advice: document.querySelector("#pladvice").textContent,
    hl: [...document.querySelectorAll("#pladvice .plh")].map(x => x.textContent),
    months: [...document.querySelectorAll(".pltag")].map(x => x.textContent),
    cb: (() => { const r = document.querySelector(".plcb").getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })(),
    cbLabel: document.querySelector(".plcb").getAttribute("aria-label"),
    rowH: Math.round(document.querySelector(".plbody").getBoundingClientRect().height),
    hscroll: document.documentElement.scrollWidth > innerWidth + 1,
  })`);
  eq("grup prioritas berurutan", ui1.groups, ["Wajib", "Pengen"]);
  eq("cap status di daftar", ui1.caps, ["Beli sekarang", "Beli sekarang", "Beli sekarang", "Beli sekarang", "Skip dulu"]);
  ok("warna status pakai kelas ok/skip", ui1.capCls.slice(0, 4).every(c => c.includes("ok")) && ui1.capCls[4].includes("skip"), ui1.capCls);
  eq("alasan kurang di baris Headset", ui1.whys, ["kurang Rp75.000"]);
  eq("label tiap bulan tampil", ui1.months, ["tiap bulan"]);
  ok("checkbox punya label & target >= 44px", ui1.cbLabel === "Tandai Shampoo sudah dibeli" && ui1.cb[0] >= 44 && ui1.cb[1] >= 44, ui1.cb);
  ok("baris barang target sentuh >= 44px", ui1.rowH >= 44, ui1.rowH);
  ok("tanpa scroll horizontal", !ui1.hscroll);
  for (const key of ["Rp200.000", "Rp155.000", "Rp45.000", "Rp75.000", "Rp30.000/bulan"]) ok("narasi menyebut " + key, ui1.advice.includes(key), ui1.advice);
  ok("narasi menyapa 'kamu' & 'aku'", ui1.advice.includes("kamu") && ui1.advice.includes("aku"), ui1.advice);
  ok("narasi menyebut maks 3 nama + 'dan 1 lainnya'", ui1.advice.includes("Shampoo, Cukuran kumis, Senar gitar, dan 1 lainnya"), ui1.advice);
  ok("narasi menyebut Headset kurang Rp75.000", ui1.advice.includes("Headset (kurang Rp75.000)"), ui1.advice);
  ok("angka kunci disorot (.plh)", ["Rp200.000", "Rp155.000", "Rp45.000", "Rp75.000", "Rp30.000/bulan"].every(v => ui1.hl.includes(v)), ui1.hl);

  // State narasi lain: semua kebeli, wajib belum cukup, dan kasus uang 60rb (hanya shampoo + cukuran).
  const narr = await evalJs(`(() => {
    const saved = JSON.stringify(S.plan);
    const out = {};
    try {
      S.plan = JSON.parse(saved); S.plan.money = 500000; render();
      let a = saran();
      out.all = { advice: document.querySelector("#pladvice").textContent, caps: [...document.querySelectorAll(".plr:not(.done) .plst")].map(x => x.textContent), whys: document.querySelectorAll(".plr:not(.done) .plwhy").length, allBought: a.allBought, totalBuy: a.totalBuy, remaining: a.remaining, unwanted: a.items.some(x => x.status !== "beli") };
      S.plan = JSON.parse(saved); S.plan.money = 50000; render();
      a = saran();
      out.wajib = { advice: document.querySelector("#pladvice").textContent, caps: [...document.querySelectorAll(".plr:not(.done) .plst")].map(x => x.textContent), cls: [...document.querySelectorAll(".plr:not(.done) .plst")].map(x => x.className), whys: [...document.querySelectorAll(".plr:not(.done) .plwhy")].map(x => x.textContent), wajibUncovered: a.wajibUncovered, totalShort: a.totalShort };
      S.plan = JSON.parse(saved); S.plan.money = 60000; S.plan.items = S.plan.items.filter(x => x.name === "Shampoo" || x.name === "Cukuran kumis"); render();
      a = saran();
      out.sixty = { advice: document.querySelector("#pladvice").textContent, items: a.items.map(x => [x.name, x.status, x.short]), totalBuy: a.totalBuy, remaining: a.remaining, totalShort: a.totalShort, caps: [...document.querySelectorAll(".plr:not(.done) .plst")].map(x => x.textContent), whys: [...document.querySelectorAll(".plr:not(.done) .plwhy")].map(x => x.textContent) };
    } finally { S.plan = JSON.parse(saved); render(); }
    return out;
  })()`);
  ok("semua kebeli (uang 500rb): semua cap Beli sekarang & narasi aman", narr.all.unwanted === false && narr.all.allBought && narr.all.caps.every(c => c === "Beli sekarang") && narr.all.whys === 0 && narr.all.advice.includes("Aman!") && narr.all.advice.includes("Rp275.000") && narr.all.advice.includes("Rp225.000") && narr.all.advice.includes("kamu") && narr.all.advice.includes("aku"), narr.all);
  eq("semua kebeli: ringkasan total & sisa", [narr.all.totalBuy, narr.all.remaining], [275000, 225000]);
  ok("wajib belum cukup (uang 50rb): bilang terus terang & Tunda dulu", narr.wajib.wajibUncovered && narr.wajib.totalShort === 225000 && narr.wajib.advice.includes("Waduh") && narr.wajib.advice.includes("Cukuran kumis (kurang Rp15.000)") && narr.wajib.advice.includes("Rp50.000") && narr.wajib.advice.includes("Rp40.000") && narr.wajib.advice.includes("Rp10.000") && narr.wajib.advice.includes("Rp225.000") && narr.wajib.advice.includes("Tahan dulu") && narr.wajib.advice.includes("kamu") && narr.wajib.advice.includes("aku"), narr.wajib);
  eq("uang 50rb: cap status berurutan", narr.wajib.caps, ["Beli sekarang", "Tunda dulu", "Skip dulu", "Skip dulu", "Skip dulu"]);
  eq("uang 50rb: kurang tiap barang", narr.wajib.whys, ["kurang Rp15.000", "kurang Rp50.000", "kurang Rp20.000", "kurang Rp110.000"]);
  ok("cap Tunda dulu pakai kelas warn", narr.wajib.cls[1].includes("warn"), narr.wajib.cls);
  eq("uang 60rb (shampoo + cukuran): shampoo beli, cukuran Tunda dulu kurang Rp5.000", narr.sixty.items, [["Shampoo", "beli", 0], ["Cukuran kumis", "tunda", 5000]]);
  eq("uang 60rb: ringkasan & tampilan", [narr.sixty.totalBuy, narr.sixty.remaining, narr.sixty.totalShort, narr.sixty.caps, narr.sixty.whys], [40000, 20000, 5000, ["Beli sekarang", "Tunda dulu"], ["kurang Rp5.000"]]);
  ok("uang 60rb: narasi jujur soal wajib kurang", narr.sixty.advice.includes("Waduh") && narr.sixty.advice.includes("Cukuran kumis (kurang Rp5.000)") && narr.sixty.advice.includes("Rp60.000") && narr.sixty.advice.includes("Rp40.000") && narr.sixty.advice.includes("Rp20.000") && narr.sixty.advice.includes("Rp5.000") && narr.sixty.advice.includes("kamu") && narr.sixty.advice.includes("aku"), narr.sixty.advice);

  await navHome(620); // tunggu indikator geser (0.42s) selesai
  const backHome = await J(`(() => {
    const tabs = [...document.querySelectorAll("nav .t")], b = document.querySelector("#plbadge"), c = document.querySelector("#app .plcard");
    const ind = document.querySelector("#ind").getBoundingClientRect(), t0 = tabs[0].getBoundingClientRect();
    return {
      view: document.querySelector("#app").dataset.view, navOn: tabs.filter(x => x.classList.contains("on")).map(x => x.dataset.v),
      badge: b.textContent, aria: tabs.find(x => x.dataset.v === "plan").getAttribute("aria-label"),
      indHome: Math.abs(ind.left - t0.left) <= 1,
      card: c ? [c.dataset.kind, c.querySelector(".plcsub").textContent, c.querySelector(".plcprog i").dataset.w] : null,
    };
  })()`);
  eq("tab Beranda kembali ke home & indikator ikut", [backHome.view, backHome.navOn, backHome.indHome], ["home", ["home"], true]);
  ok("badge jumlah barang aktif di tab Rencana", backHome.badge === "5" && backHome.aria === "Rencana, 5 barang aktif", backHome);
  eq("kartu ringkas Beranda: sebagian kebeli + progress", backHome.card, ["partial", "4 dari 5 barang kebeli · sisa Rp45.000", "80"]);
  await navPlan();
  ok("buka Rencana lagi lewat tab", await evalJs(`document.querySelector("#app").dataset.view === "plan" && [...document.querySelectorAll("nav .t.on")].map(x => x.dataset.v).join() === "plan"`));

  // ============================================================
  sec("5. Prioritas menang atas urutan daftar");
  await evalJs(`(() => { const it = S.plan.items, h = it.find(x => x.name === "Headset"); it.splice(it.indexOf(h), 1); it.unshift(h); save(); render(); })()`);
  const a2 = await J(`(() => { const a = saran(); return { totalBuy: a.totalBuy, remaining: a.remaining, totalShort: a.totalShort, items: a.items.map(x => ({ name: x.name, status: x.status, short: x.short })) }; })()`);
  const st2 = Object.fromEntries(a2.items.map(x => [x.name, [x.status, x.short]]));
  eq("Headset ditulis paling atas: Wajib tetap kebeli lebih dulu", [st2["Shampoo"], st2["Cukuran kumis"]], [["beli", 0], ["beli", 0]]);
  eq("Headset (Pengen, di atas) kebeli setelah Wajib", st2["Headset"], ["beli", 0]);
  eq("Senar gitar & Kenari jadi skip dengan kurang sesuai sisa", [st2["Senar gitar"], st2["Kenari"]], [["skip", 45000], ["skip", 15000]]);
  eq("ringkasan saat Headset di atas", [a2.totalBuy, a2.remaining, a2.totalShort], [185000, 15000, 75000]);
  eq("urutan tampilan tetap per prioritas", await J(`[...document.querySelectorAll(".plg:not(.pldone) .plgt span")].map(x => x.textContent)`), ["Wajib", "Pengen"]);

  await evalJs(`(() => { const ord = ["Shampoo", "Cukuran kumis", "Senar gitar", "Kenari", "Headset"]; S.plan.items.sort((a, b) => ord.indexOf(a.name) - ord.indexOf(b.name)); save(); render(); })()`);
  eq("urutan asli dikembalikan -> hasil contoh PRD", await J(`saran().items.map(x => [x.name, x.status, x.short])`), [["Shampoo", "beli", 0], ["Cukuran kumis", "beli", 0], ["Senar gitar", "beli", 0], ["Kenari", "beli", 0], ["Headset", "skip", 75000]]);

  // ============================================================
  sec("6. Naik / Turun di dalam prioritas yang sama");
  const ids = Object.fromEntries((await J(`S.plan.items.map(x => [x.name, x.id])`)));
  await click(`#app .plbody[onclick="itemSheet(${ids["Headset"]})"]`);
  const s6a = await J(`({ title: document.querySelector("#sht").textContent, nm: document.querySelector("#plnm").value, pr: document.querySelector("#plpr").value, upDis: document.querySelector("#plup").disabled, dnDis: document.querySelector("#pldn").disabled })`);
  ok("sheet ubah terbuka dengan data terisi", s6a.title === "Ubah barang" && s6a.nm === "Headset" && s6a.pr === "Rp120.000", s6a);
  ok("Headset paling bawah di Pengen: Turun nonaktif, Naik aktif", s6a.dnDis && !s6a.upDis, s6a);

  await click("#plup", 120);
  eq("Naik #1 mengubah kurang Headset jadi Rp45.000", await J(`(() => { const x = saran().byId.get(${ids["Headset"]}); return [x.status, x.short]; })()`), ["skip", 45000]);
  eq("urutan Pengen setelah Naik #1", await J(`S.plan.items.filter(x => x.prio === "pengen").map(x => x.name)`), ["Senar gitar", "Headset", "Kenari"]);
  ok("sheet tetap terbuka setelah Naik", await evalJs(`document.querySelector("#sh").classList.contains("on") && document.querySelector("#plnm").value === "Headset"`));

  await click("#plup", 120);
  eq("Naik #2: Headset kebeli, Senar & Kenari skip", await J(`saran().items.map(x => [x.name, x.status, x.short])`), [["Shampoo", "beli", 0], ["Cukuran kumis", "beli", 0], ["Headset", "beli", 0], ["Senar gitar", "skip", 45000], ["Kenari", "skip", 15000]]);
  eq("urutan Pengen setelah Naik #2", await J(`S.plan.items.filter(x => x.prio === "pengen").map(x => x.name)`), ["Headset", "Senar gitar", "Kenari"]);
  const s6b = await J(`({ upDis: document.querySelector("#plup").disabled, dnDis: document.querySelector("#pldn").disabled, focus: document.activeElement.id })`);
  ok("Headset paling atas di Pengen: Naik nonaktif & fokus pindah ke Turun", s6b.upDis && !s6b.dnDis && s6b.focus === "pldn", s6b);
  eq("cap di daftar ikut berubah", await J(`[...document.querySelectorAll(".plr:not(.done) .plst")].map(x => x.textContent)`), ["Beli sekarang", "Beli sekarang", "Beli sekarang", "Skip dulu", "Skip dulu"]);
  eq("alasan kurang di daftar", await J(`[...document.querySelectorAll(".plr:not(.done) .plwhy")].map(x => x.textContent)`), ["kurang Rp45.000", "kurang Rp15.000"]);

  await click("#pldn", 120);
  await click("#pldn", 120);
  eq("Turun 2x kembali ke urutan & hasil semula", await J(`saran().items.map(x => [x.name, x.status, x.short])`), [["Shampoo", "beli", 0], ["Cukuran kumis", "beli", 0], ["Senar gitar", "beli", 0], ["Kenari", "beli", 0], ["Headset", "skip", 75000]]);
  await evalJs(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))`);
  await sleep(120);
  ok("Escape menutup sheet & fokus kembali ke baris Headset", await evalJs(`!document.querySelector("#sh").classList.contains("on") && document.activeElement && document.activeElement.getAttribute("onclick") === "itemSheet(${ids["Headset"]})"`));

  // ============================================================
  sec("7. Centang sudah dibeli (dengan & tanpa catat otomatis)");
  await click(`#app .plbody[onclick="itemSheet(${ids["Shampoo"]})"]`);
  await evalJs(`document.querySelector("#plauto").click()`);
  await sleep(60);
  await click("#plsv", 120);
  const ed1 = await J(`({ item: S.plan.items.find(x => x.id === ${ids["Shampoo"]}), toast: document.querySelector("#toast").textContent, closed: !document.querySelector("#sh").classList.contains("on") })`);
  ok("edit Shampoo: auto + kategori Belanja tersimpan", ed1.item.auto === true && ed1.item.cat === "Belanja" && ed1.closed && ed1.toast === "Perubahan disimpan", ed1);

  await clickId("plc" + ids["Shampoo"], 120);
  const t1 = await J(`(() => { const x = S.plan.items.find(q => q.id === ${ids["Shampoo"]}); const tx = S.tx.find(q => q.id === x.txId); return {
    money: S.plan.money, done: x.done, txId: x.txId, tx: tx && { t: tx.t, c: tx.c, a: tx.a, d: tx.d, n: tx.n }, txCount: S.tx.length, today: today(),
    toast: document.querySelector("#toast").textContent, focusCb: document.activeElement && document.activeElement.id === "plc" + x.id,
    doneGroup: [...document.querySelectorAll(".plg.pldone .plgt span")].map(e => e.textContent), doneNames: [...document.querySelectorAll(".plg.pldone .pln")].map(e => e.textContent),
    doneCb: document.querySelector(".plg.pldone .plcb").checked, deco: getComputedStyle(document.querySelector(".plg.pldone .pln")).textDecorationLine,
    rows: document.querySelectorAll(".plr:not(.done)").length, caps: [...document.querySelectorAll(".plr:not(.done) .plst")].map(e => e.textContent),
    advice: document.querySelector("#pladvice").textContent, stored: JSON.parse(localStorage.getItem("raden.v1")).plan,
    txInStore: JSON.parse(localStorage.getItem("raden.v1")).tx.length,
  }; })()`);
  eq("centang Shampoo 40rb (auto) -> uang 160rb", t1.money, 160000);
  eq("barang ditandai selesai", t1.done, true);
  ok("1 transaksi keluar baru tercatat", t1.txCount === 3 && t1.tx && t1.tx.t === "out" && t1.tx.c === "Belanja" && t1.tx.a === 40000 && t1.tx.n === "Shampoo" && t1.tx.d === t1.today, t1.tx);
  ok("txId tersimpan & cocok", typeof t1.txId === "number" && t1.txId > 0);
  eq("toast dibeli & tercatat", t1.toast, "Dibeli & tercatat di pengeluaran");
  ok("fokus pindah ke checkbox di grup Sudah dibeli", t1.focusCb);
  eq("grup Sudah dibeli muncul", t1.doneGroup, ["Sudah dibeli"]);
  eq("baris dicoret di grup Sudah dibeli", [t1.doneNames, t1.doneCb, t1.deco.includes("line-through")], [["Shampoo"], true, true]);
  eq("daftar aktif tinggal 4 barang", t1.rows, 4);
  eq("status ulang setelah Shampoo dibeli", t1.caps, ["Beli sekarang", "Beli sekarang", "Beli sekarang", "Skip dulu"]);
  for (const k of ["Rp160.000", "Rp115.000", "Rp45.000", "Rp75.000", "Rp30.000/bulan"]) ok("narasi ulang menyebut " + k, t1.advice.includes(k), t1.advice);
  eq("localStorage ikut menyimpan uang, done & txId", [t1.stored.money, t1.stored.items.find(x => x.id === ids["Shampoo"]).done, t1.stored.items.find(x => x.id === ids["Shampoo"]).txId, t1.txInStore], [160000, true, t1.txId, 3]);

  await click(`#app .plbody[onclick="itemSheet(${ids["Shampoo"]})"]`);
  const doneSheet = await J(`({ title: document.querySelector("#sht").textContent, sub: (document.querySelector("#sh .sub") || {}).textContent, hasUndo: !!document.querySelector("#plundo"), hasDel: !!document.querySelector("#pldel"), hasName: !!document.querySelector("#plnm"), hasMove: !!document.querySelector("#plup"), hasSave: !!document.querySelector("#plsv") })`);
  ok("barang sudah dibeli hanya bisa batal centang / hapus", doneSheet.title === "Shampoo" && doneSheet.hasUndo && doneSheet.hasDel && !doneSheet.hasName && !doneSheet.hasMove && !doneSheet.hasSave, doneSheet);
  await click("#plundo", 120);
  const t2 = await J(`(() => { const x = S.plan.items.find(q => q.id === ${ids["Shampoo"]}); return { money: S.plan.money, done: x.done, txId: x.txId, txCount: S.tx.length, toast: document.querySelector("#toast").textContent, doneGroup: !!document.querySelector(".plg.pldone"), focusCb: document.activeElement && document.activeElement.id === "plc" + x.id }; })()`);
  eq("batal centang (dari sheet) -> uang 200rb & tx hilang", [t2.money, t2.done, t2.txId, t2.txCount, t2.doneGroup], [200000, false, null, 2, false]);
  eq("toast dibatalkan", t2.toast, "Ditandai belum dibeli");
  ok("fokus kembali ke checkbox Shampoo", t2.focusCb);

  await clickId("plc" + ids["Shampoo"], 120);
  await clickId("plc" + ids["Shampoo"], 120);
  const t3 = await J(`(() => { const x = S.plan.items.find(q => q.id === ${ids["Shampoo"]}); return { money: S.plan.money, done: x.done, txId: x.txId, txCount: S.tx.length }; })()`);
  eq("centang lalu batal langsung via checkbox -> kembali 200rb, tx 2", t3, { money: 200000, done: false, txId: null, txCount: 2 });

  await clickId("plc" + ids["Cukuran kumis"], 120);
  const t4 = await J(`(() => { const x = S.plan.items.find(q => q.id === ${ids["Cukuran kumis"]}); return { money: S.plan.money, done: x.done, txId: x.txId, txCount: S.tx.length, toast: document.querySelector("#toast").textContent }; })()`);
  eq("centang barang non-auto (Cukuran 25rb) -> uang 175rb, tx tetap 2", [t4.money, t4.done, t4.txId, t4.txCount], [175000, true, null, 2]);
  eq("toast non-auto", t4.toast, "Ditandai sudah dibeli");
  await clickId("plc" + ids["Cukuran kumis"], 120);
  eq("batal centang non-auto -> uang 200rb", await J(`[S.plan.money, S.tx.length]`), [200000, 2]);

  await setMoney(null);
  eq("uang dikosongkan lewat sheet -> Belum diisi", await J(`[S.plan.money, document.querySelector("#plmoney").textContent]`), [null, "Belum diisi"]);
  await clickId("plc" + ids["Cukuran kumis"], 120);
  eq("centang saat uang null: uang tetap null, tx tidak bertambah", await J(`[S.plan.money, S.plan.items.find(x => x.id === ${ids["Cukuran kumis"]}).done, S.tx.length]`), [null, true, 2]);
  await clickId("plc" + ids["Cukuran kumis"], 120);
  eq("batal centang saat uang null: tetap null", await J(`[S.plan.money, S.plan.items.find(x => x.id === ${ids["Cukuran kumis"]}).done]`), [null, false]);

  await setMoney(10000);
  eq("isi uang manual 10000 tersimpan", await J(`[S.plan.money, document.querySelector("#plmoney").textContent]`), [10000, "Rp10.000"]);
  await clickId("plc" + ids["Shampoo"], 560);
  eq("centang Shampoo 40rb saat uang 10rb -> uang mentok 0", await J(`[S.plan.money, S.tx.length, document.querySelector("#plmoney").textContent]`), [0, 3, "Rp0"]);
  await clickId("plc" + ids["Shampoo"], 120);
  eq("batal centang -> uang dikembalikan +40rb jadi 40rb, tx hilang", await J(`[S.plan.money, S.tx.length, S.plan.items.find(x => x.id === ${ids["Shampoo"]}).txId]`), [40000, 2, null]);
  await click(".plub");
  await click('#plmc [data-v="200000"]', 40);
  await click("#plms");
  eq("uang dikembalikan ke 200rb lewat chip", await J(`S.plan.money`), 200000);

  // ============================================================
  sec("8. Hapus barang + undo, nama berbahaya di-escape");
  await click(`#app .plbody[onclick="itemSheet(${ids["Kenari"]})"]`);
  await click("#pldel", 120);
  const d1 = await J(`({ names: S.plan.items.map(x => x.name), toast: (document.querySelector("#toast") || {}).textContent, hasUndo: !!document.querySelector("#ud"), rows: document.querySelectorAll(".plr").length, money: S.plan.money })`);
  eq("hapus Kenari -> tinggal 4 barang", d1.names, ["Shampoo", "Cukuran kumis", "Senar gitar", "Headset"]);
  ok("toast hapus + tombol Urungkan", d1.hasUndo && d1.toast.includes("Barang dihapus"), d1);
  await click("#ud", 120);
  eq("Urungkan mengembalikan Kenari di posisi semula", await J(`S.plan.items.map(x => x.name)`), ["Shampoo", "Cukuran kumis", "Senar gitar", "Kenari", "Headset"]);
  eq("uang tidak berubah setelah undo hapus", await J(`S.plan.money`), 200000);

  const XSS = '<img src=x onerror=window.__xss=1>';
  await addItem({ name: XSS, price: 5000, prio: "pengen" });
  await evalJs(`(() => { const it = S.plan.items, i = it.findIndex(x => x.price === 5000); if (i >= 0) { const x = it.splice(i, 1)[0]; it.unshift(x); } save(); render(); })()`);
  const x1 = await J(`({
    flag: typeof window.__xss, imgs: document.querySelectorAll("#app img").length, scripts: document.querySelectorAll("#app script").length,
    advice: document.querySelector("#pladvice").textContent, adviceImgs: document.querySelectorAll("#pladvice img").length,
    escaped: document.querySelector("#pladvice").innerHTML.includes("&lt;img src=x onerror=window.__xss=1&gt;"),
    rowNames: [...document.querySelectorAll(".plr .pln")].map(e => e.textContent),
    rowHscroll: document.documentElement.scrollWidth > innerWidth + 1, storedName: (S.plan.items.find(x => x.price === 5000) || {}).name,
  })`);
  ok("nama berbahaya tidak menjalankan script", x1.flag === "undefined" && x1.imgs === 0 && x1.scripts === 0 && x1.adviceImgs === 0, x1);
  ok("nama berbahaya tampil sebagai teks di saran & daftar (tanpa scroll horizontal)", x1.advice.includes(XSS) && x1.escaped && x1.rowNames.includes(XSS) && x1.storedName === XSS && !x1.rowHscroll, x1);
  await evalJs(`itemSheet(S.plan.items.find(x => x.price === 5000).id)`);
  await sleep(80);
  await click("#pldel", 150);
  eq("hapus barang berbahaya -> kembali 5 barang", await J(`S.plan.items.map(x => x.name)`), ["Shampoo", "Cukuran kumis", "Senar gitar", "Kenari", "Headset"]);
  await evalJs(`document.querySelector("#toast").classList.remove("on")`);

  // ============================================================
  sec("9. Cadangan, restore & reset");
  const cur = await J(`bkData()`);
  ok("bkData memuat uang & 5 barang Rencana", cur.plan && cur.plan.money === 200000 && cur.plan.items.length === 5, cur.plan && cur.plan.items && cur.plan.items.length);
  await evalJs(`window.__cf = window.confirm; window.confirm = () => true;`);
  await evalJs(`resetSheet()`);
  await sleep(80);
  await setVal("#bk", JSON.stringify(cur), false);
  await click("#bp", 560);
  eq("restore via tempel teks cadangan -> plan sama", await J(`S.plan.money === 200000 && S.plan.items.length === 5 && S.tx.length === 2`), true);
  ok("toast data dipulihkan", await evalJs(`document.querySelector("#toast").textContent.includes("Data dipulihkan")`));
  await click("#ud", 100);

  const newBk = { tx: cur.tx, limit: cur.limit, budgets: cur.budgets, xc: cur.xc, plan: { money: 500000, items: [{ name: "Sepatu", price: 150000, prio: "penting", monthly: true, auto: true, cat: "Belanja", done: false, txId: null }] } };
  await evalJs(`resetSheet()`);
  await sleep(80);
  await setVal("#bk", JSON.stringify(newBk), false);
  await click("#bp", 560);
  const r1 = await J(`({ money: S.plan.money, items: S.plan.items.map(x => ({ name: x.name, price: x.price, prio: x.prio, monthly: x.monthly, auto: x.auto, cat: x.cat, done: x.done, txId: x.txId, idOk: typeof x.id === "number" && x.id > 0 })), shown: document.querySelector("#plmoney").textContent, advice: document.querySelector("#pladvice").textContent })`);
  eq("restore cadangan berisi plan baru", { money: r1.money, items: r1.items }, { money: 500000, items: [{ name: "Sepatu", price: 150000, prio: "penting", monthly: true, auto: true, cat: "Belanja", done: false, txId: null, idOk: true }] });
  eq("tampilan ikut terbarui setelah restore", r1.shown, "Rp500.000");
  ok("narasi memakai plan hasil restore", r1.advice.includes("Rp500.000") && r1.advice.includes("Rp150.000") && r1.advice.includes("Rp350.000") && r1.advice.includes("Rp150.000/bulan"), r1.advice);
  await click("#ud", 120);
  eq("Urungkan restore mengembalikan plan sebelumnya", await J(`[S.plan.money, S.plan.items.length, S.plan.items[0].name]`), [200000, 5, "Shampoo"]);

  await evalJs(`restore(JSON.stringify({ tx: S.tx, limit: null, budgets: {}, xc: S.xc }))`);
  await sleep(120);
  eq("cadangan lama tanpa plan tidak menghapus Rencana", await J(`[S.plan.money, S.plan.items.length, S.limit]`), [200000, 5, null]);
  ok("toast data dipulihkan (cadangan lama)", await evalJs(`document.querySelector("#toast").textContent.includes("Data dipulihkan")`));
  await click("#ud", 120);
  eq("Urungkan restore lama -> limit & plan kembali", await J(`[S.limit.amt, S.plan.money, S.plan.items.length]`), [2000000, 200000, 5]);

  await evalJs(`resetSheet()`);
  await sleep(80);
  await click('#sh [data-r="all"]', 120);
  const rz = await J(`({ tx: S.tx.length, limit: S.limit, money: S.plan.money, n: S.plan.items.length, hasUndo: !!document.querySelector("#ud") })`);
  eq("reset semua transaksi+limit tidak menghapus Rencana", rz, { tx: 0, limit: null, money: 200000, n: 5, hasUndo: true });
  await click("#ud", 120);
  eq("Urungkan reset -> transaksi & limit kembali, Rencana tetap", await J(`[S.tx.length, S.limit.amt, S.plan.money, S.plan.items.length]`), [2, 2000000, 200000, 5]);

  await evalJs(`restore("bukan json")`);
  await sleep(80);
  eq("restore teks tidak valid ditolak dengan toast", await evalJs(`document.querySelector("#toast").textContent`), "Teks cadangannya tidak valid");
  eq("state tidak berubah setelah restore tidak valid", await J(`[S.tx.length, S.plan.money, S.plan.items.length]`), [2, 200000, 5]);

  // ============================================================
  sec("10. Sinkron antar-tab (StorageEvent)");
  await evalJs(`(() => {
    const o = JSON.parse(localStorage.getItem("raden.v1"));
    o.plan.money = 123000;
    o.plan.items.push({ id: 77777, name: "Buku", price: 20000, prio: "penting", monthly: false, auto: false, cat: "Belanja", done: false, txId: null });
    dispatchEvent(new StorageEvent("storage", { key: "raden.v1", newValue: JSON.stringify(o) }));
  })()`);
  await sleep(560); // hitung uang tersedia berjalan 450ms setelah data masuk
  const sync = await J(`({ money: S.plan.money, n: S.plan.items.length, toast: document.querySelector("#toast").textContent, shown: document.querySelector("#plmoney").textContent, rows: document.querySelectorAll(".plr").length, group: [...document.querySelectorAll(".plg:not(.pldone) .plgt span")].map(x => x.textContent), badge: document.querySelector("#plbadge").textContent })`);
  eq("perubahan dari tab lain masuk & tampil", [sync.money, sync.n, sync.shown, sync.rows, sync.group, sync.badge], [123000, 6, "Rp123.000", 6, ["Wajib", "Penting", "Pengen"], "6"]);
  eq("toast sinkron", sync.toast, "Data diperbarui dari tab lain");
  await evalJs(`dispatchEvent(new StorageEvent("storage", { key: "raden.v1", newValue: ${JSON.stringify(JSON.stringify(cur))} }))`);
  await sleep(560);
  eq("state dikembalikan lewat sinkron", await J(`[S.plan.money, S.plan.items.length, document.querySelector("#plmoney").textContent, document.querySelector("#plbadge").textContent]`), [200000, 5, "Rp200.000", "5"]);

  // ============================================================
  sec("11. Bertahan setelah reload");
  await evalJs(`location.reload()`);
  await waitFor(`typeof S !== "undefined" && S.plan && S.plan.items && S.plan.items.length === 5`, 10000);
  await ready();
  eq("reload: plan & view default home", await J(`({ view: document.querySelector("#app").dataset.view, money: S.plan.money, names: S.plan.items.map(x => x.name), badge: document.querySelector("#plbadge").textContent, aria: document.querySelector('nav .t[data-v="plan"]').getAttribute("aria-label"), cardKind: (document.querySelector("#app .plcard") || { dataset: {} }).dataset.kind })`), { view: "home", money: 200000, names: ["Shampoo", "Cukuran kumis", "Senar gitar", "Kenari", "Headset"], badge: "5", aria: "Rencana, 5 barang aktif", cardKind: "partial" });
  await navPlan();
  const rl = await J(`({ rows: document.querySelectorAll(".plr:not(.done)").length, money: document.querySelector("#plmoney").textContent, caps: [...document.querySelectorAll(".plr:not(.done) .plst")].map(x => x.textContent), advice: document.querySelector("#pladvice").textContent })`);
  eq("reload: daftar & saran utuh", [rl.rows, rl.money, rl.caps], [5, "Rp200.000", ["Beli sekarang", "Beli sekarang", "Beli sekarang", "Beli sekarang", "Skip dulu"]]);
  ok("reload: narasi contoh PRD utuh", ["Rp200.000", "Rp155.000", "Rp45.000", "Rp75.000", "Rp30.000/bulan"].every(k => rl.advice.includes(k)), rl.advice);

  // ============================================================
  sec("12. Desktop & mode gelap (tanpa scroll horizontal)");
  await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 860, deviceScaleFactor: 1, mobile: false });
  await sleep(150);
  const dk = await J(`(() => { const r = document.querySelector("#app").getBoundingClientRect(); return { w: Math.round(r.width), hscroll: document.documentElement.scrollWidth > innerWidth + 1 }; })()`);
  ok("desktop: konten Rencana maksimal 560px & tanpa scroll horizontal", dk.w <= 560 && !dk.hscroll, dk);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] });
  await sleep(120);
  const dark = await J(`(() => { const c = getComputedStyle(document.querySelector(".plst.ok")).color; return { color: c, hscroll: document.documentElement.scrollWidth > innerWidth + 1 }; })()`);
  ok("mode gelap: warna status terang & tanpa scroll horizontal", dark.color !== "" && !dark.hscroll, dark);
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });

  // ============================================================
  sec("13. Kartu ringkas Rencana di Beranda (semua state + sembunyikan angka)");
  await navHome(150);
  const cards = await J(`(() => {
    const saved = JSON.stringify(S), out = {};
    const g = () => {
      const c = document.querySelector("#app .plcard");
      if (!c) return null;
      const pi = c.querySelector(".plcprog i");
      return { kind: c.dataset.kind, title: c.querySelector(".plcttl").textContent, sub: c.querySelector(".plcsub").textContent, prog: pi ? pi.dataset.w : null, hasIcon: !!c.querySelector(".plci svg"), hasChev: !!c.querySelector(".plcar svg") };
    };
    const mk = (o) => ({ id: 1, name: "A", price: 60000, prio: "wajib", monthly: false, auto: false, cat: "Belanja", done: false, txId: null, ...o });
    try {
      S.plan = { money: null, items: [] }; render(); out.empty = g();
      S.plan = { money: null, items: [mk({})] }; render(); out.need = g();
      S.plan = { money: 50000, items: [mk({})] }; render(); out.partial0 = g();
      S.plan = JSON.parse(saved).plan; render(); out.partial = g();
      S.plan = JSON.parse(saved).plan; S.plan.money = 500000; render(); out.safe = g();
      S.plan = JSON.parse(saved).plan; S.plan.money = 500000; S.plan.items.forEach(x => { x.done = true; }); render(); out.done = g();
      S.plan = JSON.parse(saved).plan; S.hide = true; render(); out.hide = g();
    } finally { S = JSON.parse(saved); norm(); render(); }
    return out;
  })()`);
  eq("kartu state kosong", cards.empty, { kind: "empty", title: "Rencana beli", sub: "Mau beli apa bulan ini? Aku bantu hitung.", prog: null, hasIcon: true, hasChev: true });
  eq("kartu state uang belum diisi", [cards.need.kind, cards.need.sub, cards.need.prog], ["need", "Isi uang tersedia · 1 barang siap dihitung", null]);
  eq("kartu state belum ada yang kebeli", [cards.partial0.kind, cards.partial0.sub, cards.partial0.prog], ["partial", "Belum ada yang kebeli · sisa Rp50.000", "0"]);
  eq("kartu state sebagian", [cards.partial.kind, cards.partial.sub, cards.partial.prog], ["partial", "4 dari 5 barang kebeli · sisa Rp45.000", "80"]);
  eq("kartu state aman (semua kebeli)", [cards.safe.kind, cards.safe.sub, cards.safe.prog], ["safe", "Aman! Semua 5 barang kebeli · sisa Rp225.000", "100"]);
  eq("kartu state semua sudah dibeli", [cards.done.kind, cards.done.sub, cards.done.prog], ["done", "Semua 5 barang sudah dibeli · tambah barang baru kalau ada", "100"]);
  eq("kartu sembunyikan angka pakai Rp ••••", [cards.hide.kind, cards.hide.sub], ["partial", "4 dari 5 barang kebeli · sisa Rp ••••"]);
  await click("#app .plcard", 560);
  eq("klik kartu ringkas membuka tab Rencana", await J(`[document.querySelector("#app").dataset.view, [...document.querySelectorAll("nav .t.on")].map(x => x.dataset.v).join()]`), ["plan", "plan"]);
  eq("dari Beranda: uang tersedia tetap Rp200.000 & badge 5", await J(`[document.querySelector("#plmoney").textContent, document.querySelector("#plbadge").textContent, !!S.hide]`), ["Rp200.000", "5", false]);

  // ============================================================
  sec("14. Motion: stagger masuk, count-up, FLIP centang, perayaan");
  await click('nav .t[data-v="plan"]', 70); // sudah di plan: go('plan') memutar ulang stagger tanpa reset uang
  const stag = await J(`(() => {
    const d = (sel) => parseFloat(getComputedStyle(document.querySelector(sel)).animationDelay) * 1000;
    const nm = (sel) => getComputedStyle(document.querySelector(sel)).animationName;
    const rows = [...document.querySelectorAll(".plr")];
    const dr = rows.map(r => parseFloat(getComputedStyle(r).animationDelay) * 1000);
    return {
      swap: document.querySelector("#app").classList.contains("swap"),
      mv: document.querySelector("#ind").classList.contains("mv"),
      names: [nm(".plhd"), nm(".plm"), nm(".plchat"), nm(".pladd"), nm(".plr")],
      delays: [d(".plhd"), d(".plm"), d(".plchat"), d(".pladd"), dr[0], dr[1], dr[4]],
      money: document.querySelector("#plmoney").textContent,
    };
  })()`);
  ok("masuk Rencana: .swap aktif, pulse indikator jalan, uang tidak hitung ulang", stag.swap && stag.mv && stag.money === "Rp200.000", stag);
  ok("stagger .rin: header 0, uang 30, obrolan 60, tambah 90, baris 110/144/…/246ms", stag.names.every(x => x === "rin") && Math.abs(stag.delays[0]) < 1 && [30, 60, 90, 110, 144, 246].every((v, i) => Math.abs(stag.delays[i + 1] - v) <= 2), stag.delays);
  await sleep(850);
  ok("setelah 760ms .swap dilepas", await evalJs(`!document.querySelector("#app").classList.contains("swap")`));

  const flip0 = await J(`(() => {
    toggleBought(${ids["Shampoo"]}, true);
    const pm = document.querySelector("#plmoney"), just = document.querySelector(".plg.pldone .plr.just");
    const rows = [...document.querySelectorAll("#app .plr")];
    return {
      shownNow: pm.textContent, money: S.plan.money, tx: S.tx.length,
      justId: just ? +just.dataset.id : null, justChecked: just ? just.querySelector(".plcb").checked : false,
      doneNames: [...document.querySelectorAll(".plg.pldone .pln")].map(x => x.textContent),
      badge: document.querySelector("#plbadge").textContent, aria: document.querySelector('nav .t[data-v="plan"]').getAttribute("aria-label"),
      bp: document.querySelector("#plbadge").classList.contains("bp"),
      inlineFlip: rows.filter(r => r.style.transform && r.style.transform !== "none").length,
    };
  })()`);
  ok("count-up mulai dari nilai lama (belum langsung final)", flip0.shownNow === "Rp200.000" && flip0.money === 160000 && flip0.tx === 3, flip0);
  ok("centang: baris pindah ke Sudah dibeli dengan .just & tercentang", flip0.justId === ids["Shampoo"] && flip0.justChecked && flip0.doneNames.join() === "Shampoo", flip0);
  ok("badge turun ke 4 & pop (bp) + aria-label ikut", flip0.badge === "4" && flip0.bp && flip0.aria === "Rencana, 4 barang aktif", flip0);
  ok("FLIP: baris lain punya transform awal pengganti posisi lama", flip0.inlineFlip >= 1, flip0.inlineFlip);
  await sleep(90);
  const flip1 = await J(`(() => {
    const just = document.querySelector(".plg.pldone .plr.just");
    const rows = [...document.querySelectorAll("#app .plr")];
    const shown = document.querySelector("#plmoney").textContent.replace(/\\D/g, "");
    return {
      anim: just ? getComputedStyle(just).animationName : null,
      transitions: rows.filter(r => (r.style.transition || "").includes("transform")).length,
      shown: +shown, mid: document.querySelector("#plmoney").textContent,
    };
  })()`);
  ok("koreografi centang: rowglow aktif & FLIP transition terpasang", flip1.anim === "rowglow" && flip1.transitions >= 1, flip1);
  ok("count-up berjalan di tengah (nilai di antara lama & baru)", flip1.shown > 160000 && flip1.shown < 200000, flip1.mid);
  await sleep(480);
  eq("count-up selesai di nilai baru", await J(`[document.querySelector("#plmoney").textContent, S.plan.money]`), ["Rp160.000", 160000]);

  const back1 = await J(`(() => {
    toggleBought(${ids["Shampoo"]}, false);
    const just = document.querySelector(".plr.just");
    return { justId: just ? +just.dataset.id : null, money: S.plan.money, tx: S.tx.length, shownNow: document.querySelector("#plmoney").textContent, badge: document.querySelector("#plbadge").textContent, doneGroup: !!document.querySelector(".plg.pldone") };
  })()`);
  ok("batal centang: baris kembali dengan .just, uang & transaksi dipulihkan", back1.justId === ids["Shampoo"] && back1.money === 200000 && back1.tx === 2 && back1.shownNow === "Rp160.000" && back1.badge === "5" && !back1.doneGroup, back1);
  await sleep(560);
  eq("setelah batal centang, uang tampil Rp200.000 lagi", await J(`document.querySelector("#plmoney").textContent`), "Rp200.000");

  const cheer = await J(`(() => {
    const saved = JSON.stringify({ plan: S.plan, tx: S.tx });
    const out = {};
    try {
      S.plan.items.filter(x => !x.done).map(x => x.id).forEach(id => toggleBought(id, true));
      const c = document.querySelector(".plchat"), m = document.querySelector(".plchat.cheer .mas3");
      out.allDone = S.plan.items.every(x => x.done);
      out.cheer = !!(c && c.classList.contains("cheer"));
      out.maskCheer = !!m;
      out.cheerAnim = c ? getComputedStyle(c).animationName : null;
      out.maskAnim = m ? getComputedStyle(m).animationName : null;
      out.rowsActive = document.querySelectorAll(".plr:not(.done)").length;
      out.badge = document.querySelector("#plbadge").textContent;
      out.aria = document.querySelector('nav .t[data-v="plan"]').getAttribute("aria-label");
      out.note = document.querySelector("#pladvice").textContent;
      render();
      out.cheerAfter = !!document.querySelector(".plchat.cheer");
    } finally { const s = JSON.parse(saved); S.plan = s.plan; S.tx = s.tx; render(); }
    return out;
  })()`);
  ok("semua barang dicentang -> perayaan .cheer (kartu + maskot), badge kosong", cheer.allDone && cheer.cheer && cheer.maskCheer && cheer.rowsActive === 0 && cheer.badge === "" && cheer.aria === "Rencana", cheer);
  ok("animasi perayaan aktif di kartu obrolan & maskot", cheer.cheerAnim === "cardcheer" && cheer.maskAnim.split(",")[0].trim() === "cheer", [cheer.cheerAnim, cheer.maskAnim]);
  ok("perayaan hanya sekali (render berikut tanpa .cheer) & narasi semua selesai", cheer.cheerAfter === false && cheer.note.includes("sudah kamu tandai dibeli"), cheer);
  await sleep(560);
  eq("state dipulihkan setelah tes perayaan", await J(`[S.plan.money, S.plan.items.filter(x => !x.done).length, S.tx.length, document.querySelector("#plbadge").textContent, document.querySelector("#plmoney").textContent]`), [200000, 5, 2, "5", "Rp200.000"]);

  // ============================================================
  sec("15. Reduced motion: tanpa animasi, nilai langsung final");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: "light" }] });
  await sleep(100);
  ok("prefers-reduced-motion terdeteksi RM()", await evalJs(`matchMedia("(prefers-reduced-motion: reduce)").matches && RM()`));
  const rm0 = await J(`(() => {
    go("home"); go("plan");
    const pm = document.querySelector("#plmoney"), hd = document.querySelector(".plhd.rin");
    return {
      swap: document.querySelector("#app").classList.contains("swap"),
      shown: pm.textContent, hdAnim: getComputedStyle(hd).animationName,
      indMv: document.querySelector("#ind").classList.contains("mv"),
      rm: RM(),
    };
  })()`);
  ok("reduced motion: .swap ada tapi animasi .rin mati", rm0.rm && rm0.swap && rm0.hdAnim === "none", rm0);
  ok("reduced motion: uang tersedia langsung final tanpa count-up", rm0.shown === "Rp200.000", rm0.shown);
  ok("reduced motion: pulse indikator dilewati", rm0.indMv === false);
  const rm1 = await J(`(() => {
    toggleBought(${ids["Shampoo"]}, true);
    const rows = [...document.querySelectorAll("#app .plr")];
    return {
      shown: document.querySelector("#plmoney").textContent, money: S.plan.money, tx: S.tx.length,
      just: !!document.querySelector(".plr.just"), inline: rows.some(r => r.style.transition || r.style.transform),
      rowAnim: getComputedStyle(document.querySelector(".plg.pldone .plr")).animationName,
    };
  })()`);
  ok("reduced motion: centang langsung final tanpa count-up/FLIP/.just", rm1.shown === "Rp160.000" && rm1.money === 160000 && rm1.tx === 3 && !rm1.just && !rm1.inline && rm1.rowAnim === "none", rm1);
  const rm2 = await J(`(() => { toggleBought(${ids["Shampoo"]}, false); return { money: S.plan.money, tx: S.tx.length, shown: document.querySelector("#plmoney").textContent, badge: document.querySelector("#plbadge").textContent }; })()`);
  eq("reduced motion: batal centang kembali normal & langsung final", rm2, { money: 200000, tx: 2, shown: "Rp200.000", badge: "5" });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
  await sleep(120);
  ok("media dikembalikan: RM() false lagi", await evalJs(`!RM()`));

  // ============================================================
  sec("16. Layar kecil 320px (tanpa scroll horizontal, navbar muat)");
  await send("Emulation.setDeviceMetricsOverride", { width: 320, height: 640, deviceScaleFactor: 2, mobile: true });
  await navHome(850);
  const sm0 = await J(`(() => {
    const nav = document.querySelector("nav .in2").getBoundingClientRect();
    const tabs = [...document.querySelectorAll("nav .t")];
    const nl = tabs.map(x => x.querySelector(".nl"));
    const fab = document.querySelector("nav .add").getBoundingClientRect();
    const card = document.querySelector("#app .plcard").getBoundingClientRect();
    const pt = tabs.find(x => x.dataset.v === "plan"), bb = document.querySelector("#plbadge").getBoundingClientRect(), pr = pt.getBoundingClientRect();
    return {
      hscroll: document.documentElement.scrollWidth > innerWidth + 1,
      navIn: nav.left >= -0.5 && nav.right <= innerWidth + 0.5,
      fabIn: fab.left >= 0 && fab.right <= innerWidth,
      badgeIn: bb.width > 0 && bb.left >= pr.left - 0.5 && bb.right <= pr.right + 0.5,
      labels: nl.map(x => x.getBoundingClientRect().width > 0 && x.textContent),
      labelIn: tabs.every(x => { const b = x.querySelector(".nl").getBoundingClientRect(), t = x.getBoundingClientRect(); return b.left >= t.left - 0.5 && b.right <= t.right + 0.5; }),
      labelFs: getComputedStyle(nl[0]).fontSize,
      tabOverflow: tabs.some(x => x.scrollWidth > x.clientWidth + 1),
      cardIn: card.left >= 0.5 && card.right <= innerWidth - 0.5,
    };
  })()`);
  ok("320px Beranda: tanpa scroll horizontal, pil navbar, badge & FAB muat", !sm0.hscroll && sm0.navIn && sm0.fabIn && sm0.badgeIn, sm0);
  ok("320px: 3 label tab tampil utuh di tabnya (10.5px)", sm0.labels.join() === "Beranda,Rencana,Riwayat" && sm0.labelIn && !sm0.tabOverflow && sm0.labelFs === "10.5px", sm0);
  ok("320px: kartu ringkas muat di dalam layar", sm0.cardIn, sm0);
  await navPlan();
  const sm1 = await J(`(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; };
    return {
      hscroll: document.documentElement.scrollWidth > innerWidth + 1,
      money: document.querySelector("#plmoney").textContent,
      moneyR: r(".plm"), chatR: r(".plchat"), hdR: r(".plhd"),
      in2R: r("nav .in2"), vw: innerWidth,
    };
  })()`);
  ok("320px Rencana: tanpa scroll horizontal, kartu & header di dalam layar", !sm1.hscroll && sm1.money === "Rp200.000" && [sm1.moneyR, sm1.chatR, sm1.hdR].every(x => x && x[0] >= 0 && x[1] <= sm1.vw) && sm1.in2R[0] >= 0 && sm1.in2R[1] <= sm1.vw, sm1);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await sleep(150);

  // ============================================================
  sec("17. Manifest, service worker & cache mone-v45");
  const man = await send("Page.getAppManifest");
  ok("manifest tanpa error", (man.errors || []).length === 0, man.errors);
  let parsed = {};
  try { parsed = JSON.parse(man.data || "{}"); } catch {}
  eq("manifest name & start_url", [parsed.name, parsed.start_url], ["MONE", "./"]);
  let instErr = [];
  try { const inst = await send("Page.getInstallabilityErrors"); instErr = inst.installabilityErrors || []; } catch {}
  eq("tanpa installability error", instErr, []);
  eq("cache hanya mone-v45", await evalJs(`caches.keys().then(ks => JSON.stringify(ks))`, true).then(JSON.parse), ["mone-v45"]);

  await evalJs(`caches.open("mone-v44").then(c => c.put("/old", new Response("lama"))).then(() => 1)`, true);
  await evalJs(`navigator.serviceWorker.getRegistration().then(r => r.unregister()).then(() => 1)`, true);
  await evalJs(`location.reload()`);
  await ready();
  const ctrlBack = await waitFor(`navigator.serviceWorker && navigator.serviceWorker.controller`, 10000);
  await sleep(500);
  ok("service worker baru aktif lagi setelah unregister", ctrlBack);
  eq("cache lama mone-v44 terhapus saat activate", await evalJs(`caches.keys().then(ks => JSON.stringify(ks))`, true).then(JSON.parse), ["mone-v45"]);

  // ============================================================
  sec("18. Offline reload & navigasi ?from=home-screen");
  await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await evalJs(`location.reload()`);
  await waitFor(`typeof S !== "undefined" && !!document.querySelector("#app") && document.readyState === "complete"`, 10000);
  await sleep(500);
  const off1 = await J(`({ title: document.title, view: document.querySelector("#app").dataset.view, online: navigator.onLine, ctrl: !!navigator.serviceWorker.controller, money: S.plan.money, badge: document.querySelector("#plbadge").textContent, aria: document.querySelector('nav .t[data-v="plan"]').getAttribute("aria-label"), cardKind: (document.querySelector("#app .plcard") || { dataset: {} }).dataset.kind })`);
  ok("offline reload: halaman tampil dengan data utuh", off1.title === "MONE" && off1.view === "home" && off1.online === false && off1.ctrl && off1.money === 200000 && off1.badge === "5" && off1.aria === "Rencana, 5 barang aktif" && off1.cardKind === "partial", off1);
  await navPlan();
  const off2 = await J(`({ view: document.querySelector("#app").dataset.view, rows: document.querySelectorAll(".plr:not(.done)").length, money: document.querySelector("#plmoney").textContent, advice: document.querySelector("#pladvice").textContent, hscroll: document.documentElement.scrollWidth > innerWidth + 1 })`);
  ok("offline: buka Rencana -> data & saran utuh", off2.view === "plan" && off2.rows === 5 && off2.money === "Rp200.000" && ["Rp200.000", "Rp155.000", "Rp45.000", "Rp75.000", "Rp30.000/bulan"].every(k => off2.advice.includes(k)) && !off2.hscroll, off2);
  await clickId("plc" + ids["Shampoo"], 120);
  const off3 = await J(`({ money: S.plan.money, tx: S.tx.length, stored: JSON.parse(localStorage.getItem("raden.v1")).plan.money })`);
  eq("offline: aksi centang tetap tersimpan", off3, { money: 160000, tx: 3, stored: 160000 });
  await clickId("plc" + ids["Shampoo"], 120);
  eq("offline: batal centang kembali normal", await J(`[S.plan.money, S.tx.length]`), [200000, 2]);

  await send("Page.navigate", { url: BASE + "index.html?from=home-screen" });
  await waitFor(`typeof S !== "undefined" && !!document.querySelector("#app") && document.readyState === "complete"`, 10000);
  await sleep(500);
  const off4 = await J(`({ href: location.href, title: document.title, online: navigator.onLine, money: S.plan.money, items: S.plan.items.length })`);
  ok("offline navigasi langsung ?from=home-screen", off4.href.includes("from=home-screen") && off4.title === "MONE" && off4.online === false && off4.money === 200000 && off4.items === 5, off4);
  await navPlan();
  eq("offline ?from=home-screen -> Rencana utuh", await J(`[document.querySelector("#app").dataset.view, document.querySelectorAll(".plr:not(.done)").length, document.querySelector("#plmoney").textContent]`), ["plan", 5, "Rp200.000"]);
  await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await sleep(300);

  // ============================================================
  sec("19. Tidak ada error console / exception");
  const errs = events.filter((e) =>
    e.method === "Runtime.exceptionThrown" ||
    (e.method === "Runtime.consoleAPICalled" && e.params.type === "error") ||
    (e.method === "Log.entryAdded" && e.params.entry.level === "error")
  ).map((e) => e.method === "Log.entryAdded" ? e.params.entry.text + " " + (e.params.entry.url || "") : e.method === "Runtime.exceptionThrown" ? (e.params.exceptionDetails.exception && e.params.exceptionDetails.exception.description) || e.params.exceptionDetails.text : (e.params.args || []).map((a) => a.value || a.description).join(" "));
  ok("tanpa error console / exception", errs.length === 0, errs.slice(0, 8));

  console.log("\n========================================");
  console.log(`LULUS ${pass} · GAGAL ${fail}`);
  if (fail) { console.log("Daftar gagal:"); fails.forEach((f) => console.log(" - " + f)); }
  process.exitCode = fail ? 1 : 0;
} catch (e) {
  console.error("\nTES BERHENTI KARENA ERROR:", e && e.stack || e);
  process.exitCode = 1;
} finally {
  cleanup();
}
