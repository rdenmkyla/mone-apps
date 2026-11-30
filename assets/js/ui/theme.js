// MONE - Tema gelap / terang

const ICON_MOON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const ICON_SUN =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

const systemPrefersDark = () => typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;
const isDark = () => S.theme === "dark" || (S.theme !== "light" && systemPrefersDark());

function applyTheme() {
  const root = document.documentElement, dark = isDark();
  if (S.theme === "dark" || S.theme === "light") root.setAttribute("data-theme", S.theme);
  else root.removeAttribute("data-theme");

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#2B2A1E" : "#F2EB9E");

  const btn = $("#th");
  btn.innerHTML = dark ? ICON_SUN : ICON_MOON;
  btn.setAttribute("aria-label", dark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
  btn.title = dark ? "Mode terang" : "Mode gelap";
}

function initTheme() {
  $("#th").onclick = () => {
    S.theme = isDark() ? "light" : "dark";
    savePrefs();
    applyTheme();
  };
  // Ikuti perubahan tema sistem selama pengguna belum memilih manual
  if (typeof matchMedia === "function") {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (!S.theme) applyTheme();
    };
    mq.addEventListener ? mq.addEventListener("change", onChange) : mq.addListener && mq.addListener(onChange);
  }
  applyTheme();
}
