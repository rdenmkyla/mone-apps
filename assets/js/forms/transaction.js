// MONE - Form catat / ubah transaksi

// State form yang sedang terbuka
let formType = "out";       // "out" | "in"
let formCategory = CK.out[0];
let formAmount = 0;

// Buka form. x = transaksi yang diubah (kosong kalau baru), preset = "in" untuk langsung ke Masuk
function openAddSheet(x, preset) {
  openSheet(`<h3>${x ? "Ubah transaksi" : "Catat transaksi"}</h3>
    <div class="seg"><button class="o on" id="bo">Keluar</button><button class="i" id="bi">Masuk</button></div>
    <div class="ar">
      <input class="amt" id="am" enterkeyhint="done" inputmode="numeric" placeholder="Rp0" autocomplete="off" aria-label="Jumlah">
      <button class="rst" id="rs">Reset</button>
    </div>
    <div class="chips" id="qa" aria-label="Tambah cepat">${QUICK_AMOUNTS.map((v) => `<button class="chip" data-v="${v}">+${v / 1e3}rb</button>`).join("")}</div>
    <p class="fl">Nama transaksi</p>
    <input class="tf" id="nt" enterkeyhint="done" maxlength="60" autocomplete="off" placeholder="Contoh: makan siang (opsional)">
    <p class="fl">Kategori</p>
    <div class="chips" id="cc"></div>
    <p class="fl">Tanggal</p>
    <input class="tf" id="dd" type="date" value="${today()}" style="margin-bottom:20px">
    <button class="save" id="sv">Simpan</button>`);

  formType = x ? x.t : "out";
  formCategory = x ? x.c : CK.out[0];
  formAmount = 0;
  renderCategoryChips();

  const amountInput = $("#am");
  const setAmount = (v) => {
    formAmount = v;
    amountInput.value = moneyInput(v);
  };
  bindMoneyInput(amountInput, setAmount);

  if (x) {
    $("#bo").className = "o" + (formType === "out" ? " on" : "");
    $("#bi").className = "i" + (formType === "in" ? " on" : "");
    amountInput.style.color = formType === "out" ? "var(--out)" : "var(--in)";
    setAmount(x.a);
    $("#nt").value = x.n || "";
    $("#dd").value = x.d;
    $("#sv").textContent = "Simpan perubahan";
  }

  $("#qa").onclick = (e) => {
    if (e.target.dataset.v) setAmount(Math.min(MAX_AMOUNT, formAmount + +e.target.dataset.v));
  };
  $("#rs").onclick = () => setAmount(0);
  $("#bo").onclick = () => switchFormType("out");
  $("#bi").onclick = () => switchFormType("in");
  $("#cc").onclick = (e) => {
    const btn = e.target.closest("[data-c]");
    if (btn) {
      formCategory = btn.dataset.c;
      renderCategoryChips();
    }
  };
  $("#sv").onclick = () => saveTransaction(x, amountInput);

  if (preset === "in" && !x) switchFormType("in");
  // Desktop: langsung bisa mengetik jumlah (di HP tidak, supaya keyboard tidak menutupi form)
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) setTimeout(() => amountInput.focus(), 60);
}

function saveTransaction(existing, amountInput) {
  if (!formAmount) {
    amountInput.focus();
    return showToast("Isi jumlahnya dulu ya");
  }
  const date = $("#dd").value;
  if (!date) {
    $("#dd").focus();
    return showToast("Pilih tanggalnya dulu ya");
  }
  const record = { t: formType, a: formAmount, c: formCategory, n: $("#nt").value.trim(), d: date };

  // Mengubah transaksi yang ada
  if (existing) {
    snapshot();
    Object.assign(existing, record);
    save();
    closeSheet();
    render();
    return undoToast("Perubahan disimpan");
  }

  // Transaksi baru
  const levelBefore = currentLevel();
  ui.newId = Date.now();
  S.tx.push({ id: ui.newId, ...record });
  save();
  closeSheet();
  render();

  const levelAfter = currentLevel();
  const warning = categoryWarning(formType, formCategory);
  const subtitle = formatRp(record.a) + " · " + record.c;
  if (formType === "out" && levelAfter > levelBefore && levelAfter >= 2) {
    const title = levelAfter >= 4 ? "Limit terlampaui" : levelAfter === 3 ? "Limit hampir habis" : "Limit mulai menipis";
    showPop(levelAfter >= 4 ? "bad" : "warn", title, subtitle);
  } else if (warning) {
    showPop("warn", warning, subtitle);
  } else {
    showPop("ok", formType === "in" ? "Pemasukan tercatat" : "Pengeluaran tercatat", subtitle);
  }
}

// Ganti antara Keluar <-> Masuk
function switchFormType(type) {
  formType = type;
  formCategory = CK[type][0];
  $("#bo").className = "o" + (type === "out" ? " on" : "");
  $("#bi").className = "i" + (type === "in" ? " on" : "");
  $("#am").style.color = type === "out" ? "var(--out)" : "var(--in)";
  renderCategoryChips();
}

function renderCategoryChips() {
  $("#cc").innerHTML = CK[formType]
    .map((c) => {
      const color = catColor(formType, c);
      const selected = c === formCategory ? `background:${color};border-color:${color};color:#15151d` : "";
      return `<button class="chip" data-c="${c}" style="${selected}">${icon(formType, c)} ${c}</button>`;
    })
    .join("");
}
