// MONE - Fungsi bantu umum: DOM, format uang & tanggal

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Escape teks dari pengguna sebelum dimasukkan ke HTML
const esc = (v) =>
  String(v || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ----- Uang -----
const formatRp = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");
const sumAmt = (list) => list.reduce((total, x) => total + x.a, 0);
const parseMoney = (text) => Math.min(MAX_AMOUNT, parseInt(text.replace(/\D/g, "").slice(0, 12), 10) || 0);
const moneyInput = (n) => (n ? "Rp" + n.toLocaleString("id-ID") : "");

// Pasang format "Rp1.000.000" pada kolom input, panggil setter dengan angkanya
function bindMoneyInput(input, setter) {
  input.oninput = () => setter(parseMoney(input.value));
}

// Kelas ukuran huruf untuk angka besar: makin panjang teks -> makin kecil (lihat .big di assets/css/pages/home.css)
const bigSizeClass = (text) => (text.length > 16 ? "s3" : text.length > 13 ? "s2" : text.length > 10 ? "s1" : "");

// ----- Tanggal (format "YYYY-MM-DD") -----
const toYmd = (d) =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const today = () => toYmd(new Date());
const parseDate = (s) => new Date(s + "T00:00:00");
const formatDate = (s) => parseDate(s).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
const daysAgo = (n) => toYmd(new Date(Date.now() - n * DAY_MS));

function greeting() {
  const h = new Date().getHours();
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";
}

// ----- Kategori: ikon & warna -----
const icon = (type, category) => (IC[type] || {})[category] || "•";
const catColor = (type, category) => (CC[type] || {})[category] || FALLBACK_COLOR;
const iconBubble = (type, category, size) =>
  `<div class="ic ${size || ""}" style="background:${catColor(type, category)}2e">${icon(type, category)}</div>`;
