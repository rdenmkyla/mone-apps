// MONE - Tutorial: kartu panduan bertahap, bisa dibuka ulang kapan saja

const TUTORIAL_STEPS = [
  {
    art: () => mascot(0, "tut-mas"),
    title: "Halo, aku MONE!",
    text: "Aku bantu kamu atur uang harian biar nggak bocor. Yuk kenalan sebentar, cuma 6 langkah.",
  },
  {
    art: () => '<span class="tut-emoji">🎯</span>',
    title: "Atur limit dulu",
    text: "Tekan <b>Atur limit</b> di kartu paling atas. Limit adalah jatah uangmu selama satu periode (misalnya sebulan). Kartu akan menampilkan <b>sisa limit</b>-mu.",
  },
  {
    art: () => '<span class="tut-emoji">➕</span>',
    title: "Catat transaksi",
    text: "Tekan tombol <b>+</b> setiap kali ada uang masuk atau keluar. Pilih jenisnya, isi nominal, kategori, dan tanggal, lalu simpan.",
  },
  {
    art: () => mascot(3, "tut-mas"),
    title: "Baca kartu sisa limit",
    text: "Warna kartu dan ekspresi maskot ikut berubah: <b>Aman → Hati-hati → Menipis → Hampir habis → Melebihi limit</b>. Ada juga perkiraan kapan uangmu habis. Ikon mata untuk menyembunyikan saldo.",
  },
  {
    art: () => '<span class="tut-emoji">📊</span>',
    title: "Pantau lewat tab",
    text: "Di bawah ringkasan ada 4 tab: <b>Terakhir</b>, <b>7 hari</b>, <b>Kategori</b>, dan <b>Anggaran</b>. Di tab Anggaran kamu bisa pasang batas per kategori. Bar berubah oranye saat hampir habis dan merah saat kelewat.",
  },
  {
    art: () => mascot(0, "tut-mas"),
    title: "Semua catatan ada di Riwayat",
    text: "Buka menu <b>Riwayat</b> untuk mencari, melihat detail, atau menghapus transaksi. Lupa caranya? Tekan tombol <b>?</b> kapan saja untuk membuka tutorial ini lagi.",
  },
];

let tutorialStep = 0;

function markTutorialSeen() {
  try {
    localStorage.setItem(TUTORIAL_KEY, "1");
  } catch (e) {
    // penyimpanan diblokir / penuh
  }
}

function tutorialHtml() {
  const last = TUTORIAL_STEPS.length - 1;
  const s = TUTORIAL_STEPS[tutorialStep];
  const dots = TUTORIAL_STEPS.map((_, i) => `<i class="${i === tutorialStep ? "on" : ""}"></i>`).join("");
  const isFirst = tutorialStep === 0;
  const isLast = tutorialStep === last;

  return `<div class="tut-body">
    <div class="tut-art">${s.art()}</div>
    <p class="tut-step">Langkah ${tutorialStep + 1} dari ${TUTORIAL_STEPS.length}</p>
    <h3>${s.title}</h3>
    <p class="tut-text">${s.text}</p>
    <div class="tut-dots" aria-hidden="true">${dots}</div>
    <div class="tut-acts ${isFirst ? "one" : ""}">
      ${isFirst ? "" : '<button class="bg2" id="tut-back">Kembali</button>'}
      <button class="bk" id="tut-next">${isLast ? "Mulai pakai MONE" : "Lanjut"}</button>
    </div>
    ${isLast ? "" : '<button class="lnk tut-skip" id="tut-skip">Lewati</button>'}
  </div>`;
}

function bindTutorial() {
  const last = TUTORIAL_STEPS.length - 1;
  const back = $("#tut-back");
  const skip = $("#tut-skip");
  if (back) back.onclick = () => showTutorialStep(tutorialStep - 1);
  if (skip) skip.onclick = closeSheet;
  $("#tut-next").onclick = () => (tutorialStep >= last ? closeSheet() : showTutorialStep(tutorialStep + 1));
}

function showTutorialStep(i) {
  tutorialStep = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, i));
  $("#sh").innerHTML = tutorialHtml();
  $("#sh").scrollTop = 0;
  bindTutorial();
}

// Dipanggil dari tombol "?" (bisa juga dari tempat lain: onclick="openTutorial()")
function openTutorial() {
  tutorialStep = 0;
  openSheet(tutorialHtml());
  bindTutorial();
  markTutorialSeen();
}

// Otomatis tampil sekali untuk pengguna baru (di browser ini)
function maybeStartTutorial() {
  try {
    if (localStorage.getItem(TUTORIAL_KEY)) return;
  } catch (e) {
    return;
  }
  setTimeout(() => {
    if (!$("#sh").classList.contains("on")) openTutorial(); // jangan menimpa modal lain
  }, 3000); // tunggu splash selesai (2,6 detik)
}
