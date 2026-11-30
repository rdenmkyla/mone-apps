// MONE - Modal (jendela dialog di tengah layar)

function openSheet(html) {
  const sheet = $("#sh");
  sheet.innerHTML = html;
  sheet.scrollTop = 0;
  sheet.classList.add("on");
  $("#ov").classList.add("on");
  document.documentElement.style.overflow = "hidden"; // kunci scroll halaman
}

function closeSheet() {
  const active = document.activeElement;
  if (active && active.closest && active.closest("#sh")) active.blur();
  $("#sh").classList.remove("on");
  $("#ov").classList.remove("on");
  document.documentElement.style.overflow = "";
}

function initModal() {
  $("#ov").onclick = closeSheet;

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSheet();

    const isTextInput = e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "date";
    if (!isTextInput) return;
    const inSheet = e.target.closest("#sh");
    if (inSheet) {
      // Enter di dalam modal = klik tombol Simpan (kalau ada)
      const saveBtn = inSheet.querySelector(".save");
      if (saveBtn) {
        e.preventDefault();
        saveBtn.click();
      }
    } else if (e.target.closest("#sq")) {
      e.preventDefault();
      e.target.blur();
    }
  });
}
