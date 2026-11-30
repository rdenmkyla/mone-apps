// MONE - Form anggaran per kategori

function openBudgetSheet() {
  const budgets = S.budgets || {};
  const rows = CK.out
    .map(
      (c) =>
        `<div class="bi"><span>${icon("out", c)} ${c}</span><input data-c="${c}" inputmode="numeric" placeholder="Tanpa batas" value="${moneyInput(budgets[c])}"></div>`
    )
    .join("");
  openSheet(`<h3>Anggaran per kategori</h3>
    <p style="color:var(--mute);font-size:13px;margin:-8px 0 18px;line-height:1.45">Berlaku untuk periode limit yang aktif. Kosongkan kalau tanpa batas.</p>
    ${rows}
    <button class="save" id="bs" style="margin-top:6px">Simpan</button>`);

  $$("#sh .bi input").forEach((input) => {
    input.oninput = () => {
      input.value = moneyInput(parseMoney(input.value));
    };
  });

  $("#bs").onclick = () => {
    const result = {};
    $$("#sh .bi input").forEach((input) => {
      const v = parseMoney(input.value);
      if (v) result[input.dataset.c] = v;
    });
    S.budgets = result;
    save();
    closeSheet();
    render();
    showToast("Anggaran tersimpan");
  };
}
