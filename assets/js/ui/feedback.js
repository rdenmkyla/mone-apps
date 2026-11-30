// MONE - Toast, urungkan (undo), dan pop-up notifikasi

let toastTimer, popTimer;
let undoSnapshot = null;

function showToast(message) {
  const el = $("#toast");
  clearTimeout(toastTimer);
  el.textContent = message;
  el.classList.add("on");
  toastTimer = setTimeout(() => el.classList.remove("on"), 1600);
}

// Simpan salinan data sebelum perubahan, supaya bisa diurungkan
const snapshot = () => {
  undoSnapshot = JSON.stringify(S);
};

function undoToast(message) {
  const el = $("#toast");
  clearTimeout(toastTimer);
  el.innerHTML = message + '<button id="ud">Urungkan</button>';
  el.classList.add("on");
  $("#ud").onclick = () => {
    S = JSON.parse(undoSnapshot);
    save();
    render();
    el.classList.remove("on");
    showToast("Dikembalikan");
  };
  toastTimer = setTimeout(() => el.classList.remove("on"), 6e3);
}

// Lencana bergelombang di pop-up: "ok" (hijau), "warn" (oranye), "bad" (merah)
function popBadge(kind) {
  let path = "";
  for (let i = 0; i <= 120; i++) {
    const angle = (i / 120) * Math.PI * 2, r = 26 + 3 * Math.sin(angle * 8);
    path += (i ? "L" : "M") + (32 + r * Math.cos(angle)).toFixed(1) + " " + (32 + r * Math.sin(angle)).toFixed(1);
  }
  const fill = kind === "ok" ? "#4CC76A" : kind === "warn" ? "#F4A24E" : "#E5484D";
  const mark =
    kind === "ok"
      ? '<path d="M21 33l8 8 15-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<path d="M32 19v17" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="44" r="3" fill="#fff"/>';
  return `<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true"><path d="${path}Z" fill="${fill}"/>${mark}</svg>`;
}

function showPop(kind, title, subtitle) {
  const el = $("#pop");
  clearTimeout(popTimer);
  el.innerHTML = popBadge(kind) + "<b>" + esc(title) + "</b><span>" + esc(subtitle) + "</span>";
  el.className = "pop on " + kind;
  el.onclick = () => {
    el.className = "pop";
  };
  popTimer = setTimeout(() => {
    el.className = "pop";
  }, kind === "ok" ? 1600 : 3200);
}
