// MONE - Form limit pengeluaran

function openLimitSheet() {
  const p = currentPeriod();
  let amount = p.amt || 0;

  openSheet(`<h3>Limit pengeluaran</h3>
    <div class="ar">
      <input class="amt" id="la" enterkeyhint="done" style="color:var(--ink)" inputmode="numeric" placeholder="Rp0" value="${moneyInput(amount)}" aria-label="Limit">
      <button class="rst" id="lr">Reset</button>
    </div>
    <div class="chips" id="lc">${LIMIT_PRESETS.map((x) => `<button class="chip" data-v="${x}">${x / 1e6}jt</button>`).join("")}</div>
    <div class="chips" id="pc" style="margin-top:0"><button class="chip" data-p="w">Minggu ini</button><button class="chip" data-p="m">Bulan ini</button></div>
    <div class="f">
      <label>Dari<input id="ls" type="date" value="${p.start}"></label>
      <label>Sampai<input id="le" type="date" value="${p.end}"></label>
    </div>
    <p id="pl" style="color:var(--mute);font-size:13px;font-weight:600;margin:-4px 0 14px"></p>
    <button class="lnk" id="lb" style="margin-bottom:16px">Atur anggaran per kategori →</button>
    <button class="save" id="ls2">Simpan</button>`);

  const amountInput = $("#la");
  const setAmount = (n) => {
    amount = n;
    amountInput.value = moneyInput(n);
  };
  const updatePeriodLabel = () => {
    $("#pl").textContent = "Periode: " + formatDate($("#ls").value) + " – " + formatDate($("#le").value);
  };
  const clearPeriodChips = () => $$("#pc .chip").forEach((c) => c.classList.remove("on"));

  bindMoneyInput(amountInput, setAmount);
  updatePeriodLabel();

  $("#lr").onclick = () => {
    setAmount(0);
    amountInput.focus();
  };
  $("#lc").onclick = (e) => {
    if (!e.target.dataset.v) return;
    setAmount(+e.target.dataset.v);
    $$("#lc .chip").forEach((c) => c.classList.toggle("on", c === e.target));
  };
  $("#ls").onchange = $("#le").onchange = () => {
    clearPeriodChips();
    updatePeriodLabel();
  };

  // Pintasan periode: minggu ini (Senin-Minggu) / bulan ini
  $$("#pc .chip").forEach((btn) => {
    btn.onclick = () => {
      const n = new Date();
      let from, to;
      if (btn.dataset.p === "w") {
        from = new Date(n.getFullYear(), n.getMonth(), n.getDate() - ((n.getDay() + 6) % 7));
        to = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 6);
      } else {
        from = new Date(n.getFullYear(), n.getMonth(), 1);
        to = new Date(n.getFullYear(), n.getMonth() + 1, 0);
      }
      $("#ls").value = toYmd(from);
      $("#le").value = toYmd(to);
      $$("#pc .chip").forEach((c) => c.classList.toggle("on", c === btn));
      updatePeriodLabel();
    };
  });

  $("#lb").onclick = openBudgetSheet;
  $("#ls2").onclick = () => {
    const start = $("#ls").value, end = $("#le").value;
    if (!amount) return showToast("Isi jumlah limit");
    if (!start || !end || end < start) return showToast("Cek tanggalnya ya");
    S.limit = { amt: amount, start, end };
    save();
    closeSheet();
    render();
    showToast("Limit tersimpan");
  };

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) setTimeout(() => amountInput.focus(), 60);
}
